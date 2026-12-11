import { mkdtempSync } from 'node:fs'
import { rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createInterface } from 'node:readline'
import { CodexError, launchCodexAppServer } from './codex.ts'
import { asRecord } from './provider.ts'

type CoachTurn = { role: 'learner' | 'coach'; text: string }
type TurnInput = { history: CoachTurn[]; latest: string }
export type CoachEffort = 'low' | 'medium'

const unavailable = 'La réponse de Codex est indisponible. Réessaie dans un instant.'
const interrupted = 'Codex répond déjà dans cette séance.'
const threads = new Map<string, CoachThread>()
const preferredModel = 'gpt-6-luna'

class CoachThread {
  private readonly directory = mkdtempSync(join(tmpdir(), 'parle-coach-'))
  private readonly child = launchCodexAppServer(this.directory)
  private readonly reader = createInterface({ input: this.child.stdout })
  private readonly lines = this.reader[Symbol.asyncIterator]()
  private idleTimer?: ReturnType<typeof setTimeout>
  private threadId: string | null = null
  private requestId = 0
  private lastTurn: { learner: string; coach: string } | null = null
  private closed = false
  readonly sessionId: string
  readonly instructions: string
  readonly effort: CoachEffort
  busy = false

  constructor(sessionId: string, instructions: string, effort: CoachEffort) {
    this.sessionId = sessionId
    this.instructions = instructions
    this.effort = effort
    this.child.on('error', () => this.close())
    this.child.stdin.on('error', () => this.close())
    this.child.once('close', () => {
      this.close()
      void rm(this.directory, { recursive: true, force: true }).catch(() => {})
    })
  }

  close() {
    if (this.closed) return
    this.closed = true
    clearTimeout(this.idleTimer)
    if (threads.get(this.sessionId) === this) threads.delete(this.sessionId)
    this.reader.close()
    this.child.stdin.end()
    this.child.kill('SIGTERM')
  }

  private send(method: string, params: object, id?: number) {
    if (!this.closed) this.child.stdin.write(JSON.stringify({ method, params, id }) + '\n')
  }

  private async event() {
    const line = await this.lines.next()
    if (line.done) throw new CodexError(502, unavailable)
    const message = asRecord(JSON.parse(line.value))
    if (!message) throw new CodexError(502, unavailable)
    return message
  }

  private error(value: unknown) {
    const upstream = asRecord(value)?.message
    if (typeof upstream === 'string' && /usage limit|rate limit|\b429\b/i.test(upstream)) {
      return new CodexError(429, 'La limite d’utilisation de Codex est atteinte.')
    }
    return new CodexError(502, unavailable)
  }

  private async rpc(method: string, params: object) {
    const id = ++this.requestId
    this.send(method, params, id)
    for (;;) {
      const event = await this.event()
      if (event.id !== id) continue
      if (event.error) throw this.error(event.error)
      return asRecord(event.result)
    }
  }

  private async start() {
    await this.rpc('initialize', { clientInfo: { name: 'parle', version: '0.1.0' }, capabilities: {
      experimentalApi: true, requestAttestation: false,
    } })
    this.send('initialized', {})
    const result = await this.rpc('thread/start', {
      cwd: this.directory, model: preferredModel, allowProviderModelFallback: true,
      baseInstructions: this.instructions, ephemeral: true, approvalPolicy: 'never', sandbox: 'read-only',
      environments: [], selectedCapabilityRoots: [], dynamicTools: [],
    })
    const id = asRecord(result?.thread)?.id
    if (typeof id !== 'string') throw new CodexError(502, unavailable)
    this.threadId = id
  }

  historyAfterLastTurn(history: CoachTurn[]) {
    if (!this.lastTurn) return history
    for (let index = history.length - 1; index > 0; index--) {
      const learner = history[index - 1]
      const coach = history[index]
      if (coach.role === 'coach' && coach.text === this.lastTurn.coach.slice(0, 1600)
        && learner.role === 'learner' && learner.text === this.lastTurn.learner.slice(0, 1600)) return history.slice(index + 1)
    }
    return null
  }

  async respond(input: TurnInput, outputSchema: object, signal: AbortSignal, onDelta: (delta: string) => void) {
    if (this.busy) throw new CodexError(429, interrupted)
    signal.throwIfAborted()
    this.busy = true
    clearTimeout(this.idleTimer)
    let timedOut = false
    const timeout = setTimeout(() => { timedOut = true; this.close() }, this.effort === 'medium' ? 45_000 : 25_000)
    const abort = () => this.close()
    signal.addEventListener('abort', abort, { once: true })
    try {
      if (!this.threadId) await this.start()
      const turnId = ++this.requestId
      this.send('turn/start', {
        threadId: this.threadId, effort: this.effort, serviceTierForTurn: 'default', environments: [], outputSchema,
        input: [{ type: 'text', text: JSON.stringify(input), text_elements: [] }],
      }, turnId)
      let output: string | undefined
      for (;;) {
        const event = await this.event()
        if (event.id === turnId && event.error) throw this.error(event.error)
        const params = asRecord(event.params)
        if (params?.threadId !== this.threadId) continue
        if (event.method === 'item/agentMessage/delta' && typeof params?.delta === 'string') {
          onDelta(params.delta)
        } else if (event.method === 'item/completed') {
          const item = asRecord(params?.item)
          if (item?.type === 'agentMessage' && typeof item.text === 'string') output = item.text
        } else if (event.method === 'turn/completed') {
          const turn = asRecord(params?.turn)
          if (turn?.status !== 'completed' || !output) throw this.error(turn?.error)
          const result = asRecord(JSON.parse(output))
          if (typeof result?.text !== 'string' || !result.text.trim() || result.text.length > 2800) throw this.error(null)
          this.lastTurn = { learner: input.latest, coach: result.text.trim() }
          return result
        }
      }
    } catch (error) {
      this.close()
      if (timedOut) throw new CodexError(504, 'Codex met trop de temps à répondre. Réessaie dans un instant.')
      throw error
    } finally {
      clearTimeout(timeout)
      signal.removeEventListener('abort', abort)
      this.busy = false
      if (!this.closed) {
        this.idleTimer = setTimeout(() => this.close(), 75_000)
        this.idleTimer.unref()
      }
    }
  }
}

export function runCoachTurn(sessionId: string, instructions: string, input: TurnInput, schema: object, signal: AbortSignal, onDelta: (delta: string) => void, effort: CoachEffort = 'low') {
  signal.throwIfAborted()
  let thread = threads.get(sessionId)
  if (thread?.busy) throw new CodexError(429, interrupted)
  const recent = thread?.instructions === instructions && thread.effort === effort ? thread.historyAfterLastTurn(input.history) : null
  if (thread && recent === null) {
    thread.close()
    thread = undefined
  }
  if (!thread) {
    if (threads.size >= 4) {
      const idle = [...threads.values()].find(session => !session.busy)
      if (!idle) throw new CodexError(429, 'Codex répond déjà dans plusieurs séances.')
      idle.close()
    }
    thread = new CoachThread(sessionId, instructions, effort)
    threads.set(sessionId, thread)
  }
  return thread.respond({ ...input, history: recent ?? input.history }, schema, signal, onDelta)
}
