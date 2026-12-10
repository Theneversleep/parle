import { conversationEvent, historyItem, rememberable, type Message, type RealtimeEvent } from './conversation'
import { voiceTranscript, type CodexVoiceFrame } from './live-voice'
import { readNdjson } from './ndjson'
import type { Level } from './catalog'

export type Signal = 'idle' | 'connecting' | 'ready' | 'hearing' | 'thinking' | 'speaking' | 'disconnected'
export type SessionState = { signal: Signal; mode: 'text' | 'voice'; error: string | null }
type Callbacks = { update: (messages: Message[]) => void; state: (state: SessionState) => void }

export const initialSession: SessionState = { signal: 'idle', mode: 'text', error: null }

export async function responseError(response: Response, fallback: string) {
  const payload = await response.json().catch(() => null)
  return typeof payload?.error === 'string' ? payload.error : fallback
}

function channelOpen(channel: RTCDataChannel) {
  return new Promise<void>((resolve, reject) => {
    const timeout = window.setTimeout(() => reject(new Error('La connexion a pris trop de temps.')), 12_000)
    channel.addEventListener('open', () => { window.clearTimeout(timeout); resolve() }, { once: true })
    channel.addEventListener('close', () => { window.clearTimeout(timeout); reject(new Error('La connexion a été interrompue.')) }, { once: true })
  })
}

export class RealtimeSession {
  private connection: RTCPeerConnection | null = null
  private channel: RTCDataChannel | null = null
  private sender: RTCRtpSender | null = null
  private stream: MediaStream | null = null
  private request: AbortController | null = null
  private latestResponse: string | null = null
  private latestAudioResponse: string | null = null
  private playing = false
  private skipLiveReply = false
  private generation = 0
  private modeChange = 0
  private status = initialSession
  private messages: Message[]

  constructor(
    private readonly audio: HTMLAudioElement | null,
    private readonly callbacks: Callbacks,
    history: Message[] = [],
    private readonly codex = false,
  ) {
    this.messages = history
  }

  private state(patch: Partial<SessionState>) {
    this.status = { ...this.status, ...patch }
    this.callbacks.state(this.status)
  }

  private publish(messages: Message[]) {
    this.messages = messages
    this.callbacks.update(messages)
  }

  private send(event: object) {
    if (this.channel?.readyState === 'open') this.channel.send(JSON.stringify(event))
  }

  private event(event: RealtimeEvent) {
    const previous = this.messages
    let next = conversationEvent(previous, event)
    if (event.type === 'response.created') {
      this.latestResponse = event.response?.id ?? null
      this.state({ signal: 'thinking' })
    }
    if (event.type === 'input_audio_buffer.speech_started') {
      this.state({ signal: 'hearing' })
    }
    if (event.type === 'input_audio_buffer.speech_stopped') {
      this.state({ signal: 'thinking' })
    }
    if (event.type === 'output_audio_buffer.started') {
      this.playing = true
      this.latestAudioResponse = event.response_id ?? this.latestResponse
      this.state({ signal: 'speaking' })
    }
    if (event.type === 'output_audio_buffer.stopped' || event.type === 'output_audio_buffer.cleared') {
      this.playing = false
      if (event.type === 'output_audio_buffer.cleared' && this.latestAudioResponse) {
        next = next.map(message => message.responseId === this.latestAudioResponse
          ? { ...message, status: 'interrupted' } : message)
      }
      this.latestAudioResponse = null
      if (this.status.signal === 'speaking') this.state({ signal: 'ready' })
    }
    if (event.type === 'response.done') {
      this.latestResponse = null
      if (!this.playing && this.status.signal !== 'hearing') this.state({ signal: 'ready' })
    }
    if (event.type === 'conversation.item.input_audio_transcription.completed' && this.status.signal === 'thinking'
      && !this.latestResponse) this.state({ signal: 'ready' })
    if (event.type === 'error' && !['response_cancel_not_active', 'input_audio_buffer_commit_empty'].includes(event.error?.code ?? '')) {
      this.state({ error: 'Le coach a rencontré un problème. Tu peux reprendre la séance.', signal: 'ready' })
    }
    if (previous !== next) this.publish(next)
  }

  private async followCodex(frames: AsyncGenerator<CodexVoiceFrame>, run: number) {
    try {
      for await (const frame of frames) {
        if (run !== this.generation) return
        if (frame.type === 'error') { this.disconnect(frame.message); return }
        if (frame.type === 'sdp') continue
        if (this.skipLiveReply && frame.role === 'coach') {
          if (frame.type === 'done') {
            this.skipLiveReply = false
            if (this.audio) this.audio.muted = false
          }
          continue
        }
        const messages = voiceTranscript(this.messages, frame, () => crypto.randomUUID())
        if (messages !== this.messages) this.publish(messages)
        const active = messages.filter(message => message.status === 'pending')
        this.state({ signal: active.some(message => message.role === 'coach') ? 'speaking' : active.length ? 'hearing' : 'ready' })
      }
      if (run === this.generation) this.disconnect()
    } catch {
      if (run === this.generation) this.disconnect()
    }
  }

  async connect(activity: string, level: Level, voice: boolean, opening: boolean) {
    this.close()
    const run = this.generation
    const history = rememberable(this.messages).slice(-12)
    this.state({ signal: 'connecting', error: null })
    try {
      const connection = new RTCPeerConnection()
      this.connection = connection
      this.sender = connection.addTransceiver('audio', { direction: 'sendrecv' }).sender
      if (voice) await this.enableMicrophone()
      if (run !== this.generation) return
      if (this.codex && !this.stream) throw new Error(this.status.error ?? 'Accès au micro indisponible.')

      connection.ontrack = event => {
        if (run !== this.generation || !this.audio) return
        this.audio.srcObject = event.streams[0] ?? new MediaStream([event.track])
        void this.audio.play().catch(() => {})
      }
      connection.onconnectionstatechange = () => {
        if (run === this.generation && ['failed', 'disconnected', 'closed'].includes(connection.connectionState)) {
          this.disconnect()
        }
      }
      const channel = connection.createDataChannel('oai-events')
      this.channel = channel
      channel.onmessage = ({ data }) => {
        if (run !== this.generation) return
        if (this.codex) return // Codex exposes normalized transcripts on the app-server stream.
        try { this.event(JSON.parse(data)) } catch { /* Ignore a malformed event. */ }
      }
      channel.addEventListener('close', () => {
        if (run === this.generation && this.status.signal !== 'connecting') this.disconnect()
      })
      const offer = await connection.createOffer()
      await connection.setLocalDescription(offer)
      const request = new AbortController()
      this.request = request
      const recent = history.slice(-10).map(({ role, text }) => ({ role, text: text.slice(0, 1600) }))
      const result = await fetch(this.codex ? '/api/codex-live' : '/api/realtime', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(this.codex ? { activity, level, sdp: offer.sdp, history: recent } : { activity, level, sdp: offer.sdp, opening: opening && !history.length }),
        signal: request.signal,
      })
      if (!result.ok) throw new Error(await responseError(result, 'La connexion au coach a échoué.'))
      if (run !== this.generation) return
      const frames = this.codex && result.body ? readNdjson<CodexVoiceFrame>(result.body) : null
      let answer: string
      if (frames) {
        const first = await frames.next()
        if (first.done) throw new Error('Codex n’a pas ouvert le flux vocal.')
        if (first.value.type === 'error') throw new Error(first.value.message)
        if (first.value.type !== 'sdp') throw new Error('La connexion vocale Codex est invalide.')
        answer = first.value.sdp
      } else {
        answer = await result.text()
      }
      const opened = channelOpen(channel)
      await Promise.all([connection.setRemoteDescription({ type: 'answer', sdp: answer }), opened])
      if (run !== this.generation) return
      this.state({ signal: 'ready' })
      if (frames) {
        void this.followCodex(frames, run)
      } else {
        history.forEach(message => this.send({ type: 'conversation.item.create', item: historyItem(message) }))
        if (opening && !history.length) this.respond()
      }
    } catch (error) {
      if (run !== this.generation) return
      const message = error instanceof Error ? error.message : 'La connexion a échoué.'
      this.close()
      this.state({ signal: 'disconnected', error: message })
    }
  }

  private async enableMicrophone() {
    const run = this.generation
    const operation = ++this.modeChange
    let stream: MediaStream | null = null
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('Micro indisponible')
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })
      if (!this.sender || run !== this.generation || operation !== this.modeChange) {
        stream.getTracks().forEach(track => track.stop())
        return
      }
      await this.sender.replaceTrack(stream.getAudioTracks()[0])
      if (run !== this.generation || operation !== this.modeChange) {
        stream.getTracks().forEach(track => track.stop())
        return
      }
      this.stream?.getTracks().forEach(track => track.stop())
      this.stream = stream
      this.state({ mode: 'voice', error: null })
    } catch {
      stream?.getTracks().forEach(track => track.stop())
      if (run === this.generation && operation === this.modeChange) {
        this.state({ mode: 'text', error: 'Accès au micro indisponible. Tu peux continuer au clavier.' })
      }
    }
  }

  async switchMode(voice: boolean) {
    if (!this.channel || this.channel.readyState !== 'open') return
    if (voice && !this.stream) await this.enableMicrophone()
    if (!voice) {
      ++this.modeChange
      this.stream?.getTracks().forEach(track => track.stop())
      this.stream = null
      void this.sender?.replaceTrack(null).catch(() => {})
      this.send({ type: 'input_audio_buffer.clear' })
      this.interrupt()
      this.state({ mode: 'text' })
    }
  }

  private respond() {
    this.state({ signal: 'thinking' })
    this.send({ type: 'response.create', response: {
      output_modalities: [this.status.mode === 'voice' ? 'audio' : 'text'],
    } })
  }

  sendText(text: string) {
    if (this.channel?.readyState !== 'open' || !text.trim()
      || ['thinking', 'hearing', 'speaking'].includes(this.status.signal)) return false
    const id = 'p_' + crypto.randomUUID().replaceAll('-', '')
    const message: Message = { id, role: 'learner', mode: 'text', text: text.trim(), status: 'done' }
    this.publish([...this.messages, message])
    this.send({ type: 'conversation.item.create', item: { ...historyItem(message), id } })
    this.respond()
    return true
  }

  interrupt() {
    if (this.codex) {
      const reply = this.messages.find(message => message.role === 'coach' && message.status === 'pending')
      if (!reply || !this.audio) return
      this.skipLiveReply = true
      this.audio.muted = true
      this.publish(this.messages.map(message => message === reply ? { ...message, status: 'interrupted' } : message))
      this.state({ signal: 'ready' })
      return
    }
    if (this.latestResponse) this.send({ type: 'response.cancel', response_id: this.latestResponse })
    if (this.playing) this.send({ type: 'output_audio_buffer.clear' })
  }

  private disconnect(error = 'Connexion interrompue. Tu peux reprendre la séance.') {
    const partial = this.messages.map(message => message.status === 'pending'
      ? { ...message, status: message.role === 'coach' ? 'interrupted' as const : 'failed' as const } : message)
    this.publish(partial)
    this.close()
    this.state({ signal: 'disconnected', error })
  }

  close() {
    ++this.generation
    ++this.modeChange
    this.request?.abort()
    this.request = null
    this.stream?.getTracks().forEach(track => track.stop())
    this.stream = null
    this.channel?.close()
    this.channel = null
    if (this.connection) this.connection.onconnectionstatechange = null
    this.connection?.close()
    this.connection = null
    this.sender = null
    this.latestResponse = null
    this.latestAudioResponse = null
    this.playing = false
    this.skipLiveReply = false
    if (this.audio) {
      this.audio.srcObject = null
      this.audio.muted = false
    }
    this.status = initialSession
  }
}
