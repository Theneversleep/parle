type Schema = Record<string, unknown>
const maxRequestBytes = 80_000

export function json(data: unknown, init?: ResponseInit) {
  const headers = new Headers(init?.headers)
  headers.set('Cache-Control', 'no-store')
  return Response.json(data, { ...init, headers })
}

export function fail(error: string, status: number, headers?: HeadersInit) {
  return json({ error }, { status, headers })
}

export function acceptsOrigin(request: Request) {
  if (request.headers.get('sec-fetch-site') === 'cross-site') return false
  const origin = request.headers.get('origin')
  if (!origin) return true

  const internal = new URL(request.url)
  const authority = request.headers.get('host')
  if (!authority) return origin === internal.origin
  // Next can normalize a loopback route URL to localhost while the browser visits 127.0.0.1.
  if (!/^(?:[a-z0-9.-]+|\[[a-f0-9:.]+\])(?::\d{1,5})?$/i.test(authority)) return false
  try {
    return origin === new URL(`${internal.protocol}//${authority}`).origin
  } catch {
    return false
  }
}

export function openAIKey() {
  return process.env.OPENAI_API_KEY?.trim() || null
}

export function speechConfig() {
  const key = process.env.AZURE_SPEECH_KEY?.trim()
  const region = process.env.AZURE_SPEECH_REGION?.trim().toLowerCase()
  if (!key || !region || !/^[a-z0-9]{2,40}$/.test(region)) return null
  return { key, region }
}

export function providerStatus() {
  return { openAI: Boolean(openAIKey()), pronunciation: Boolean(speechConfig()) }
}

export function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown> : null
}

export async function jsonBody(request: Request, maxBytes = maxRequestBytes) {
  const contentType = request.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase()
  if (contentType !== 'application/json' || !request.body) return null
  if (Number(request.headers.get('content-length')) > maxBytes) {
    await request.body.cancel().catch(() => {})
    return null
  }

  const reader = request.body.getReader()
  const decoder = new TextDecoder('utf-8', { fatal: true })
  let size = 0
  let text = ''
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) return asRecord(JSON.parse(text + decoder.decode()))
      size += value.byteLength
      if (size > maxBytes) {
        await reader.cancel().catch(() => {})
        return null
      }
      text += decoder.decode(value, { stream: true })
    }
  } catch {
    await reader.cancel().catch(() => {})
    return null
  } finally {
    reader.releaseLock()
  }
}

class ProviderError extends Error {
  readonly status: number
  readonly retryAfter: string | null

  constructor(response: Response) {
    super('Provider request failed')
    this.status = response.status
    this.retryAfter = response.headers.get('retry-after')
  }
}

export async function callProvider(url: string, request: Request, timeout: number, init: RequestInit) {
  const response = await fetch(url, {
    ...init,
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.any([request.signal, AbortSignal.timeout(timeout)]),
  })
  if (!response.ok) {
    void response.body?.cancel().catch(() => {})
    throw new ProviderError(response)
  }
  return response
}

export function providerFailure(error: unknown, provider: 'OpenAI' | 'Azure Speech', fallback: string) {
  if (error instanceof ProviderError) {
    if (error.status === 401 || error.status === 403) {
      return fail(`${provider} a refusé la clé ou l’accès au service. Vérifie la configuration.`, 502)
    }
    if (error.status === 429) {
      const retryAfter = error.retryAfter
      return fail(`${provider} limite les requêtes. Réessaie dans un instant.`, 429,
        retryAfter && (/^\d{1,8}$/.test(retryAfter) || Number.isFinite(Date.parse(retryAfter)))
          ? { 'Retry-After': retryAfter } : undefined)
    }
  }
  if (error instanceof Error && error.name === 'TimeoutError') {
    return fail(`${provider} a mis trop de temps à répondre. Réessaie dans un instant.`, 504)
  }
  return fail(fallback, 502)
}

export async function structured(request: Request, key: string, name: string, instructions: string, input: unknown, schema: Schema) {
  const response = await callProvider('https://api.openai.com/v1/responses', request, 25_000, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'gpt-6.2-sol',
      store: false,
      instructions,
      input: JSON.stringify(input),
      text: { format: { type: 'json_schema', name, schema, strict: true } },
      max_output_tokens: 1200,
    }),
  })
  const payload = await response.json() as { status?: string; output?: { type: string; role?: string; content?: { type: string; text?: string }[] }[] }
  if (payload.status !== 'completed') throw new Error('OpenAI response incomplete')
  const output = payload.output?.filter(item => item.type === 'message' && item.role === 'assistant')
    .flatMap(item => item.content ?? [])
    .filter(part => part.type === 'output_text').map(part => part.text ?? '').join('')
  if (!output) throw new Error('OpenAI output unavailable')
  const result = asRecord(JSON.parse(output))
  if (!result) throw new Error('Invalid structured result')
  return result
}
