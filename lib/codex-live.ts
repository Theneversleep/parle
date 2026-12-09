import { spawn } from 'node:child_process'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createInterface } from 'node:readline'
import { codexEnvironment, codexExecutable, codexToolRestrictions } from './codex.ts'
import { asRecord, fail } from './provider.ts'
import type { CodexVoiceFrame } from './live-voice.ts'

type InitialItem = { role: 'user' | 'assistant' | 'developer'; text: string }

const connectionError = 'Impossible d’ouvrir la voix en direct avec Codex.'
let activeCalls = 0

export async function codexLive(request: Request, sdp: string, instructions: string, initialItems: InitialItem[], opening?: string) {
  if (activeCalls >= 2) return fail('Deux séances vocales Codex sont déjà ouvertes.', 429)
  activeCalls++
  let directory: string
  try {
    directory = await mkdtemp(join(tmpdir(), 'parle-live-'))
  } catch {
    activeCalls--
    return fail(connectionError, 502)
  }
  if (request.signal.aborted) {
    activeCalls--
    await rm(directory, { recursive: true, force: true }).catch(() => {})
    return fail(connectionError, 408)
  }

  const child = spawn(codexExecutable(), ['app-server', '--stdio', ...codexToolRestrictions], {
    cwd: directory, env: codexEnvironment(), stdio: ['pipe', 'pipe', 'ignore'],
  })
  const lines = createInterface({ input: child.stdout })
  const encoder = new TextEncoder()
  let controller: ReadableStreamDefaultController<Uint8Array>
  let threadId: string | null = null
  let negotiated = false
  let ended = false
  let shutdown: ReturnType<typeof setTimeout> | undefined
  const startup = setTimeout(() => finish('Codex n’a pas ouvert le flux vocal à temps.'), 18_000)

  function send(method: string, params: object, id?: number) {
    if (child.stdin.writable) child.stdin.write(JSON.stringify({ method, params, id }) + '\n')
  }

  function publish(frame: CodexVoiceFrame) {
    if (!ended) controller.enqueue(encoder.encode(JSON.stringify(frame) + '\n'))
  }

  function finish(message?: string, cancelled = false) {
    if (ended) return
    clearTimeout(startup)
    if (!cancelled) {
      if (message) publish({ type: 'error', message })
      controller.close()
    }
    ended = true
    request.signal.removeEventListener('abort', abortRequest)
    lines.close()
    if (threadId) send('thread/realtime/stop', { threadId }, 4)
    child.stdin.end()
    shutdown = setTimeout(() => { child.kill('SIGKILL') }, 800)
    shutdown.unref()
  }

  function abortRequest() { finish() }

  child.once('close', () => {
    finish(negotiated ? 'La connexion vocale Codex a été fermée.' : connectionError)
    clearTimeout(shutdown)
    activeCalls--
    void rm(directory, { recursive: true, force: true }).catch(() => {})
  })
  child.once('error', () => finish(connectionError))
  child.stdin.on('error', () => finish(connectionError))

  const stream = new ReadableStream<Uint8Array>({
    start(output) {
      controller = output
      request.signal.addEventListener('abort', abortRequest, { once: true })
      lines.on('line', line => {
        let event: Record<string, unknown> | null
        try { event = asRecord(JSON.parse(line)) } catch { return }
        if (!event || ended) return
        const params = asRecord(event.params)
        const result = asRecord(event.result)
        if ((event.error && event.id !== 5) || event.method === 'thread/realtime/error') {
          finish(negotiated ? 'Le flux vocal Codex a été interrompu.' : connectionError)
        } else if (event.id === 1 && result) {
          send('initialized', {})
          send('thread/start', {
            cwd: directory, ephemeral: true, approvalPolicy: 'never', sandbox: 'read-only',
            environments: [], selectedCapabilityRoots: [], dynamicTools: [],
          }, 2)
        } else if (event.id === 2 && result) {
          const id = asRecord(result.thread)?.id
          if (typeof id !== 'string') { finish(connectionError); return }
          threadId = id
          send('thread/realtime/start', {
            threadId, outputModality: 'audio', model: 'gpt-live-1-codex', version: 'v3',
            includeStartupContext: false, clientManagedHandoffs: true, prompt: instructions, initialItems,
            transport: { type: 'webrtc', sdp },
          }, 3)
        } else if (params?.threadId === threadId && params && threadId) {
          if (event.method === 'thread/realtime/sdp' && typeof params.sdp === 'string' && !negotiated) {
            clearTimeout(startup)
            negotiated = true
            publish({ type: 'sdp', sdp: params.sdp })
            if (opening) send('thread/realtime/appendSpeech', { threadId, text: `Greet the learner now in English and then listen. Say: ${opening}` }, 5)
          } else if (event.method === 'thread/realtime/closed') {
            finish('La séance vocale Codex est terminée.')
          } else if (negotiated && (params.role === 'user' || params.role === 'assistant')) {
            const role = params.role === 'user' ? 'learner' : 'coach'
            if (event.method === 'thread/realtime/transcript/delta' && typeof params.delta === 'string') {
              publish({ type: 'delta', role, text: params.delta })
            } else if (event.method === 'thread/realtime/transcript/done' && typeof params.text === 'string') {
              publish({ type: 'done', role, text: params.text })
            }
          }
        }
      })
      send('initialize', { clientInfo: { name: 'parle', version: '0.1.0' }, capabilities: {
        experimentalApi: true, requestAttestation: false,
      } }, 1)
    },
    cancel() { finish(undefined, true) },
  })

  return new Response(stream, { headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store' } })
}
