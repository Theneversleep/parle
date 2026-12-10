import { activities } from '../../../lib/catalog.ts'
import { isLevel, sessionConfig } from '../../../lib/contracts.ts'
import { acceptsOrigin, callProvider, fail, jsonBody, openAIKey, providerFailure } from '../../../lib/provider.ts'

function isSdp(value: unknown): value is string {
  return typeof value === 'string' && value.length < 65_536 && /^v=0\r?\n/.test(value)
}

export async function POST(request: Request) {
  if (!acceptsOrigin(request)) return fail('Origine non autorisée.', 403)
  const data = await jsonBody(request)
  if (!data || !isLevel(data.level) || typeof data.activity !== 'string'
    || (data.activity !== 'placement' && !activities.some(item => item.id === data.activity))
    || !isSdp(data.sdp) || (data.opening !== undefined && typeof data.opening !== 'boolean')) {
    return fail('Les paramètres de la séance sont invalides.', 400)
  }
  const key = openAIKey()
  if (!key) return fail('La clé OpenAI est nécessaire pour une séance en direct.', 503)
  try {
    const form = new FormData()
    form.set('sdp', data.sdp)
    form.set('session', JSON.stringify(sessionConfig(data.activity, data.level, data.opening !== false)))
    const upstream = await callProvider('https://api.openai.com/v1/realtime/calls', request, 20_000, {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}` },
      body: form,
    })
    const answer = await upstream.text()
    if (!isSdp(answer)) return fail('Le coach a renvoyé une réponse de connexion invalide.', 502)
    return new Response(answer, { headers: { 'Content-Type': 'application/sdp', 'Cache-Control': 'no-store' } })
  } catch (error) {
    return providerFailure(error, 'OpenAI', 'Impossible de joindre le coach. Réessaie dans un instant.')
  }
}
