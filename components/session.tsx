'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import type { Activity, Level } from '../lib/catalog'
import type { CoachFrame, CoachReply } from '../lib/coach-reply'
import { rememberable, type Message } from '../lib/conversation'
import { readNdjson } from '../lib/ndjson'
import type { Correction, SessionRecord } from '../lib/profile'
import { initialSession, RealtimeSession, responseError, type Signal } from '../lib/realtime'
import { AtelierPanel } from './atelier-panel'
import { field, Icon, Listen, note, primary, secondary } from './ui'

const labels: Record<Signal, string> = {
  idle: 'Prêt à commencer', connecting: 'Connexion…', ready: 'À toi', hearing: 'Je t’écoute',
  thinking: 'Le coach réfléchit', speaking: 'Le coach parle', disconnected: 'Connexion interrompue',
}

type Props = {
  activity: Activity
  level: Level
  coach: 'codex' | 'realtime' | 'unavailable' | 'loading'
  onCheckCoach: () => void
  saveCorrections: boolean
  saveHistory: boolean
  onCorrection: (correction: Correction) => void
  onRecord: (record: SessionRecord) => void
  onComplete: (lesson: string) => void
  onPractice: () => void
  onOralComplete: (sessionId: string) => void
  onVoiceActivity: (active: boolean) => void
  paused: boolean
  onContinue: () => void
  continueLabel: string
}

const restaurantSteps = ['Choisir le plat principal', 'Commander une boisson', 'Demander l’addition']
const phraseCaptions: Record<string, string[]> = {
  restaurant: ['Commander poliment', 'Eau plate ou gazeuse', 'Demander l’addition'],
  questions: ['J’aimerais…', 'Pourrais-je avoir… ?', 'Cela vous ennuierait-il de… ?'],
}

function ActivityContext({ activity, turns, onInsert }: {
  activity: Activity; turns: number; onInsert: (phrase: string) => void
}) {
  const steps = activity.roleplay?.steps ?? (activity.id === 'restaurant' ? restaurantSteps : activity.prompts)
  const captions = activity.roleplay?.phraseCaptions ?? phraseCaptions[activity.id]
  return <>
    <section className="flex flex-col gap-sm border-b border-line pb-lg">
      <span className="text-label-sm uppercase tracking-wider text-primary">Objectif</span>
      <h2 className="font-headline text-headline-sm">{activity.objective}</h2>
      {steps && <ul className="flex flex-col gap-xs pt-xs">{steps.map((step, index) => <li key={step}
        className={`flex items-center gap-sm text-body-md ${!activity.roleplay && turns > index ? 'text-light-tertiary' : 'text-light-on-surface-variant'}`}>
        <Icon name={activity.roleplay ? 'chevron_right' : turns > index ? 'check_circle' : 'radio_button_unchecked'} className={activity.roleplay || turns === index ? 'text-primary' : ''} />
        <span lang={activity.prompts ? 'en' : 'fr'}>{step}</span>
      </li>)}</ul>}
    </section>
    <section className="flex flex-col gap-md">
      <h2 className="text-label-sm uppercase tracking-wider text-light-on-surface-variant">Formulations utiles</h2>
      <div className="flex flex-col gap-sm">
        {activity.phrases.map((phrase, index) => <button key={phrase} type="button" className="flex flex-col gap-xs rounded-md border border-line bg-light-surface-container-low p-md text-left hover:border-primary"
          onClick={() => onInsert(phrase)}><span lang="en" className="text-title-sm">{phrase}</span>{captions?.[index] && <span className="text-label-sm text-light-on-surface-variant">{captions[index]}</span>}</button>)}
      </div>
    </section>
  </>
}

export function PracticeSession(props: Props) {
  const { activity, level, coach, onCheckCoach, saveCorrections, saveHistory, onCorrection, onRecord, onComplete, paused, onContinue, continueLabel, onPractice, onOralComplete, onVoiceActivity } = props
  const codex = coach === 'codex'
  const liveAvailable = codex || coach === 'realtime'
  const [service, setService] = useState<'live' | 'codex' | null>(null)
  const [connection, setConnection] = useState(initialSession)
  const [messages, setMessages] = useState<Message[]>([])
  const [draft, setDraft] = useState('')
  const [sessionId] = useState(() => crypto.randomUUID())
  const [startedAt] = useState(() => new Date().toISOString())
  const [atEnd, setAtEnd] = useState(true)
  const [ended, setEnded] = useState(false)
  const [showContext, setShowContext] = useState(false)
  const voicePaused = paused || showContext
  const [audioBlocked, setAudioBlocked] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const rtc = useRef<RealtimeSession | null>(null)
  const codexRequest = useRef<AbortController | null>(null)
  const audio = useRef<HTMLAudioElement>(null)
  const log = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const reviewed = useRef(new Set<string>())
  const pendingRequests = useRef(new Set<AbortController>())
  const follow = useRef(true)
  const [lastPlayerResponse, setLastPlayerResponse] = useState(false)
  const turns = messages.filter(message => message.role === 'learner' && message.status === 'done').length
  useEffect(() => { if (turns) onPractice() }, [turns, onPractice])
  const busy = ['connecting', 'thinking', 'hearing', 'speaking'].includes(connection.signal)
  const voiceConnected = !voicePaused && !ended && connection.mode === 'voice' &&
    connection.signal !== 'idle' && connection.signal !== 'connecting' && connection.signal !== 'disconnected'
  const exchangingAudio = connection.signal === 'hearing' || (connection.signal === 'speaking' && !audioBlocked)
  const voiceTurns = messages.filter(message => message.mode === 'voice' && message.status === 'done').length
  const spokenAnswers = messages.filter(message => message.mode === 'voice' && message.role === 'learner' && message.status === 'done').length
  const coachReplies = messages.filter(message => message.mode === 'voice' && message.role === 'coach' && message.status === 'done').length
  useEffect(() => {
    if (spokenAnswers >= 3 && coachReplies >= 3) onOralComplete(sessionId)
  }, [coachReplies, onOralComplete, sessionId, spokenAnswers])
  useEffect(() => {
    if (!voiceConnected) return
    onVoiceActivity(true)
    const idle = exchangingAudio ? undefined : window.setTimeout(() => onVoiceActivity(false), 60_000)
    return () => {
      window.clearTimeout(idle)
      onVoiceActivity(false)
    }
  }, [exchangingAudio, onVoiceActivity, voiceConnected, voiceTurns])

  useEffect(() => {
    const requests = pendingRequests.current
    function release() {
      rtc.current?.close()
      codexRequest.current?.abort()
      codexRequest.current = null
    }
    window.addEventListener('pagehide', release)
    return () => {
      release()
      requests.forEach(request => request.abort())
      window.removeEventListener('pagehide', release)
    }
  }, [])

  useEffect(() => {
    if (!voicePaused || !rtc.current) return
    rtc.current.close()
    rtc.current = null
    setService(null)
    setConnection(initialSession)
    setMessages(previous => previous.map(message => message.status === 'pending'
      ? { ...message, status: message.role === 'coach' ? 'interrupted' : 'failed' }
      : message))
  }, [voicePaused])

  useEffect(() => {
    if (follow.current && log.current) log.current.scrollTop = log.current.scrollHeight
  }, [messages])

  useEffect(() => {
    if (!saveHistory || !service || messages.length < 2) return
    const complete = messages.filter(message => message.text && message.status !== 'pending')
    if (complete.length < 2) return
    onRecord({ id: sessionId, date: startedAt, title: activity.title, messages: complete })
  }, [activity.title, messages, onRecord, saveHistory, service, sessionId, startedAt])

  useEffect(() => {
    if (service !== 'live' || !saveCorrections) return
    let learner: Message | undefined
    for (const message of messages) {
      if (message.role === 'learner') {
        learner = message
        continue
      }
      if (!learner?.text || learner.status !== 'done' || message.status !== 'done'
        || reviewed.current.has(message.id) || !message.text) continue
      if (message.mode === 'voice' && (connection.signal === 'speaking' || connection.signal === 'thinking')) continue
      reviewed.current.add(message.id)
      const request = new AbortController()
      pendingRequests.current.add(request)
      void fetch('/api/revision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ learner: learner.text, coach: message.text }),
        signal: request.signal,
      }).then(async response => {
        if (!response.ok) throw new Error('revision')
        const { correction } = await response.json()
        if (correction) onCorrection({ ...correction, id: message.id, date: new Date().toISOString(), activity: activity.title })
      }).catch(() => {
        if (!request.signal.aborted) setNotice('Une correction n’a pas pu être ajoutée à ton carnet.')
      }).finally(() => pendingRequests.current.delete(request))
    }
  }, [activity.title, connection.signal, messages, service, saveCorrections, onCorrection])

  function activate(voice: boolean, firstText?: string) {
    if (!liveAvailable || (codex && !voice)) return
    setService('live')
    setEnded(false)
    if (!rtc.current) rtc.current = new RealtimeSession(audio.current, { update: setMessages, state: setConnection }, messages, codex)
    const call = rtc.current
    void call.connect(activity.id, level, voice, !firstText && !rememberable(messages).length).then(() => {
      if (firstText && call.sendText(firstText)) setDraft(value => value.trim() === firstText ? '' : value)
    })
  }

  async function sendCodex(text: string) {
    if (codexRequest.current) return
    const request = new AbortController()
    codexRequest.current = request
    const history = rememberable(messages)
    const learner: Message = { id: crypto.randomUUID(), role: 'learner', mode: 'text', status: 'pending', text }
    const replyId = crypto.randomUUID()
    setService('codex')
    setConnection({ mode: 'text', signal: 'thinking', error: null })
    setDraft('')
    setMessages(previous => [...previous, learner])
    try {
      const response = await fetch('/api/coach', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/x-ndjson' }, signal: request.signal,
        body: JSON.stringify({
          activity: activity.id, level, text, sessionId, saveCorrection: saveCorrections,
          history: history.slice(-10).map(({ role, text }) => ({ role, text: text.slice(0, 1600) })),
        }),
      })
      if (!response.ok) throw new Error(await responseError(response, 'Codex n’a pas pu répondre.'))
      if (!response.body) throw new Error('Codex n’a pas ouvert le flux de réponse.')
      let reply: CoachReply | undefined
      let visible = ''
      for await (const frame of readNdjson<CoachFrame>(response.body)) {
        if (request.signal.aborted) return
        if (frame.type === 'error') throw new Error(frame.message)
        if (frame.type === 'done') {
          reply = frame
          continue
        }
        visible += frame.text
        const partial: Message = { id: replyId, role: 'coach', mode: 'text', status: 'pending', text: visible }
        setMessages(previous => previous.some(message => message.id === replyId)
          ? previous.map(message => message.id === replyId ? partial : message)
          : [...previous, partial])
      }
      if (request.signal.aborted) return
      if (!reply) throw new Error('La réponse de Codex a été interrompue.')
      const { text: replyText, correction } = reply
      reviewed.current.add(replyId)
      setMessages(previous => {
        const complete = previous.filter(message => message.id !== replyId)
          .map(message => message.id === learner.id ? { ...message, status: 'done' as const } : message)
        return [...complete, { id: replyId, role: 'coach', mode: 'text', text: replyText, status: 'done' }]
      })
      if (correction && saveCorrections) onCorrection({ ...correction, id: replyId, date: new Date().toISOString(), activity: activity.title })
      setConnection({ mode: 'text', signal: 'ready', error: null })
    } catch (error) {
      if (request.signal.aborted) return
      setMessages(previous => previous.filter(message => message.id !== learner.id && message.id !== replyId))
      setDraft(previous => previous || text)
      setConnection({ mode: 'text', signal: 'ready', error: error instanceof Error ? error.message : 'Codex n’a pas pu répondre.' })
    } finally {
      if (codexRequest.current === request) codexRequest.current = null
    }
  }

  function closeLiveVoice() {
    rtc.current?.close()
    rtc.current = null
    setMessages(previous => previous.map(message => message.status === 'pending'
      ? { ...message, status: message.role === 'coach' ? 'interrupted' : 'failed' }
      : message))
  }

  function chooseMode(mode: 'voice' | 'text') {
    if (mode === 'text') input.current?.focus()
    if (codex) {
      if (codexRequest.current) return
      if (mode === 'text' || (connection.mode === 'voice' && connection.signal !== 'disconnected')) {
        closeLiveVoice()
        setConnection(initialSession)
      } else {
        follow.current = true
        activate(true)
      }
      return
    }
    if (connection.signal === 'connecting') return
    if (service !== 'live') {
      if (mode === 'voice') activate(true)
      return
    }
    if (connection.signal !== 'disconnected') void rtc.current?.switchMode(mode === 'voice')
  }

  function handleShortcut(event: KeyboardEvent<HTMLElement>) {
    if (voicePaused || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.repeat || ended) return
    const target = event.target
    if (target instanceof HTMLElement && (target.isContentEditable || target.closest('input,textarea,select'))) return
    if (event.key === 'm' && liveAvailable) { event.preventDefault(); chooseMode('voice') }
    if (event.key === 'c') { event.preventDefault(); chooseMode('text') }
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    const text = draft.trim()
    if (!text || ended || busy || !liveAvailable || (!codex && connection.signal === 'disconnected')) return
    follow.current = true
    if (codex) {
      closeLiveVoice()
      void sendCodex(text)
      return
    }
    if (!service) { activate(false, text); return }
    if (connection.mode === 'voice') void rtc.current?.switchMode(false)
    if (rtc.current?.sendText(text)) setDraft('')
  }

  function finish() {
    if (activity.kind === 'lesson' && turns >= 3) onComplete(activity.id)
    closeLiveVoice()
    codexRequest.current?.abort()
    setConnection(initialSession)
    setEnded(true)
  }

  function listenToAudio() {
    void audio.current?.play().then(() => setAudioBlocked(false)).catch(() => setAudioBlocked(true))
  }

  const lesson = activity.kind === 'lesson'
  const backHref = lesson ? `/parcours/${level.toLowerCase()}` : '/atelier'
  const sessionType = lesson ? 'Leçon guidée' : activity.kind === 'scenario' ? 'Jeu de rôle' : 'Conversation'
  const voiceLabel = ended ? 'Séance terminée' : coach === 'loading' ? 'Vérification du coach…'
    : coach === 'unavailable' ? 'Coach indisponible'
    : connection.mode === 'voice' ? `${labels[connection.signal]} · Micro actif` : connection.signal === 'idle' || connection.signal === 'ready' ? 'Micro coupé' : labels[connection.signal]
  const insert = (phrase: string) => {
    setDraft(phrase)
    if (codex) chooseMode('text')
    else void rtc.current?.switchMode(false)
    setShowContext(false)
    requestAnimationFrame(() => input.current?.focus())
  }
  const time = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' }).format(new Date(startedAt))
  const statusIcon = connection.mode === 'voice' ? 'mic' : 'mic_off'
  const waitingForMicrophone = codex && connection.signal === 'connecting' && connection.mode !== 'voice'
  const animatedVoice = connection.signal === 'hearing' || connection.signal === 'speaking'
  return <section className="flex min-h-0 min-w-0 flex-1 flex-col" onKeyDown={handleShortcut} aria-label="Séance d’anglais">
    <audio className="hidden" ref={audio} autoPlay onPause={() => setLastPlayerResponse(false)} onPlaying={() => { setLastPlayerResponse(true); setAudioBlocked(false) }} />
    <header className="shrink-0 border-b border-line bg-light-surface">
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-sm px-md py-sm sm:px-lg sm:py-md">
        <div className="flex min-w-0 flex-col items-start gap-xs">
          <Link className="inline-flex items-center gap-xs text-label-sm text-primary hover:underline" href={backHref}>
            <Icon name="arrow_back" size={14} /> {lesson ? 'Parcours' : 'Atelier'}
          </Link>
          <span className="text-label-sm text-light-on-surface-variant">{sessionType} · {level}</span>
          <h1 className="font-headline text-headline-sm text-light-on-surface sm:text-headline-md">{activity.title}</h1>
        </div>
        <div className="flex shrink-0 items-center gap-sm">
          <span role="status" className={`hidden items-center gap-xs rounded-full px-sm py-xs text-label-sm sm:inline-flex ${connection.mode === 'voice' ? 'bg-primary text-light-on-primary' : 'bg-soft-blue text-primary'}`}>
            <Icon name={animatedVoice ? 'graphic_eq' : statusIcon} size={16} className={animatedVoice ? 'voice-wave' : undefined} /> {voiceLabel}
          </span>
          <button type="button" aria-haspopup="dialog" className={`${secondary} px-sm sm:px-md`}
            onClick={() => setShowContext(true)}><Icon name="menu_book" size={16} /> Phrases</button>
        </div>
      </div>
      <div className="px-md pb-sm sm:hidden">
        <span role="status" className={`inline-flex items-center gap-xs rounded-full px-sm py-xs text-label-sm ${connection.mode === 'voice' ? 'bg-primary text-light-on-primary' : 'bg-soft-blue text-primary'}`}>
          <Icon name={animatedVoice ? 'graphic_eq' : statusIcon} size={16} className={animatedVoice ? 'voice-wave' : undefined} /> {voiceLabel}
        </span>
      </div>
    </header>

    {(coach === 'unavailable' || connection.error || notice || connection.signal === 'connecting') && <div className="mx-auto mt-sm w-full max-w-3xl shrink-0 px-md sm:px-lg">
      <div className={note} role="status">
        <span className="flex items-center gap-sm"><Icon name={connection.signal === 'connecting' ? 'sync' : 'mic_off'} /> {coach === 'unavailable' ? 'Connecte Codex à ChatGPT sur cet ordinateur pour lancer la conversation.' : connection.error ?? notice ?? (waitingForMicrophone ? 'Autorise le micro si ton navigateur le demande.' : 'Connexion au coach en cours…')}</span>
        {coach === 'unavailable' && <button type="button" className={secondary} onClick={onCheckCoach}>Vérifier la connexion</button>}
        {liveAvailable && connection.signal === 'disconnected' && !ended && <button className={secondary} onClick={() => activate(codex)}>Reconnecter</button>}
      </div>
    </div>}

    <div className="relative min-h-0 flex-1">
      <div ref={log} onScroll={event => {
        const node = event.currentTarget
        const bottom = node.scrollHeight - node.clientHeight - node.scrollTop < 65
        follow.current = bottom
        setAtEnd(bottom)
      }} className="absolute inset-0 overflow-y-auto overscroll-contain">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-md px-md py-md sm:px-lg sm:py-lg">
          {lesson && <article className="flex flex-col gap-xs rounded-md bg-soft-lilac p-md">
            <span className="text-label-sm uppercase tracking-wider text-light-on-secondary-container">Point de repère</span>
            <p className="text-body-lg">{activity.id === 'questions' ? 'En anglais courant, on évite « I want » face à un interlocuteur. On privilégie « I’d like » ou « Could I have ».' : activity.detail}</p>
          </article>}
          {!messages.length && (service !== 'live' || codex) && <article className="flex flex-col gap-sm rounded border border-primary bg-soft-blue p-md lg:rounded-md lg:p-lg">
            <div className="flex flex-wrap items-center justify-between gap-sm">
              <span className="inline-flex items-center gap-xs rounded-full bg-primary px-sm py-xs text-label-sm text-light-on-primary"><Icon name="graphic_eq" size={14} /> Question de départ</span>
              <Listen text={activity.opening} title="Écouter la question de départ" variant="turn" />
            </div>
            <p lang="en" className="text-pretty text-utterance-lg-mobile lg:text-utterance-lg">{activity.opening}</p>
            {activity.kind === 'free' && <p className="text-body-md text-light-on-primary-container">Tu peux chercher tes mots en français : le coach t’aide à les dire en anglais, puis reprend la discussion.</p>}
          </article>}
          <div className="flex flex-col gap-md" role="log" aria-label="Transcription en direct" aria-live="polite">
            {messages.map((message, index) => {
              const coach = message.role === 'coach'
              const current = coach && index === messages.length - 1
              return <article key={message.id} className={`flex flex-col ${current ? 'gap-sm rounded border border-primary bg-soft-blue p-md lg:rounded-md lg:p-lg' : coach ? 'gap-xs rounded bg-light-surface-container-low p-sm lg:rounded-md lg:p-md' : 'gap-xs rounded border border-line bg-light-surface p-sm lg:rounded-md lg:p-md'}`}>
                <div className="flex flex-wrap items-center justify-between gap-sm">
                  <div className="flex items-center gap-sm">
                    {current ? <span className="inline-flex items-center gap-xs rounded-full bg-primary px-sm py-xs text-label-sm text-light-on-primary"><Icon name="graphic_eq" size={14} /> {lesson ? `Le coach · Exercice ${Math.min(turns + 1, 3)}` : <><span className="lg:hidden">Le coach</span><span className="hidden lg:inline">Tour actuel du coach</span></>}</span>
                      : <span className={`text-label-sm ${coach ? 'text-light-on-surface-variant' : 'text-primary'}`}>{coach ? 'Le coach' : 'Toi'}{service ? ` · ${time}` : ''}</span>}
                    {current && service && <span className="hidden text-label-sm tabular-nums text-light-on-surface-variant lg:inline">{time}</span>}
                  </div>
                  {!coach && message.mode === 'voice' && <span className="flex items-center gap-xs text-label-sm text-light-on-surface-variant">Voix transcrite
                    {message.status === 'done' && !ended && <button type="button" className="text-primary underline underline-offset-2" title="Corriger la phrase puis l’envoyer au coach" onClick={() => {
                      setDraft(`I meant: ${message.text}`)
                      chooseMode('text')
                      requestAnimationFrame(() => input.current?.focus())
                    }}>Rectifier</button>}
                  </span>}
                  {message.status === 'interrupted' && <span className="text-label-sm text-light-on-surface-variant">Interrompu</span>}
                  {message.text && coach && message.status !== 'pending' && (!lesson || service) && <span className={current ? '' : 'hidden lg:inline-flex'}><Listen text={message.text} title="Réécouter la réponse" label={current ? 'Réécouter' : 'Écouter'} variant="turn" /></span>}
                </div>
                <p lang={activity.kind === 'free' ? undefined : 'en'} className="whitespace-pre-wrap break-words text-pretty text-utterance-lg-mobile lg:text-utterance-lg">{message.text || (message.status === 'failed' ? 'La transcription n’a pas abouti.' : '…')}</p>
              </article>
            })}
            {!messages.length && liveAvailable && service === 'live' && !codex && connection.signal !== 'disconnected' && <p className="text-body-md text-light-on-surface-variant">Le coach prépare la première question.</p>}
          </div>
        </div>
      </div>
      {!atEnd && <div className="pointer-events-none absolute inset-x-0 bottom-sm flex justify-center">
        <button type="button" className={`${secondary} pointer-events-auto`} onClick={() => { if (log.current) log.current.scrollTop = log.current.scrollHeight }}><Icon name="arrow_downward" /> Dernier message</button>
      </div>}
    </div>
    <footer className="shrink-0 border-t border-line bg-light-surface">
      <div className="mx-auto w-full max-w-3xl px-sm py-sm sm:px-lg sm:py-md">
        {ended ? <div className="flex flex-wrap items-center justify-between gap-sm">
          <div><strong>{lesson && turns >= 3 ? 'Leçon terminée' : 'Séance terminée'}</strong><p className="text-body-md text-light-on-surface-variant">Tu as répondu {turns} fois.</p></div>
          <button className={primary} onClick={onContinue}>{continueLabel} <Icon name="arrow_forward" /></button>
        </div> : <form onSubmit={submit} className="flex flex-col gap-sm">
          <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-xs sm:gap-sm">
            <div role="group" aria-label="Mode de saisie" className="inline-flex items-center gap-xs rounded-full border border-line bg-light-background p-xs">
              <button type="button" className={`inline-flex h-[44px] w-[44px] items-center justify-center gap-xs rounded-full text-label-sm sm:w-auto sm:px-md ${connection.mode === 'voice' ? 'bg-primary text-light-on-primary' : 'bg-light-surface hover:bg-soft-blue'}`}
                aria-label="Micro" aria-pressed={connection.mode === 'voice'} title={liveAvailable ? 'Micro (M)' : 'Micro disponible après connexion à Codex'} disabled={!liveAvailable || connection.signal === 'connecting' || (!codex && connection.signal === 'disconnected') || (codex && connection.mode === 'text' && connection.signal === 'thinking')} onClick={() => chooseMode('voice')}><Icon name="mic" size={18} /> <span className="hidden sm:inline">Micro</span></button>
              <button type="button" className={`inline-flex h-[44px] w-[44px] items-center justify-center gap-xs rounded-full text-label-sm sm:w-auto sm:px-md ${connection.mode === 'text' ? 'bg-primary text-light-on-primary' : 'bg-light-surface hover:bg-soft-blue'}`}
                aria-label="Clavier" aria-pressed={connection.mode === 'text'} title="Clavier (C)" onClick={() => chooseMode('text')}><Icon name="keyboard" size={18} /> <span className="hidden sm:inline">Clavier</span></button>
            </div>
            <>
              <input ref={input} aria-label={activity.kind === 'free' ? 'Répondre en anglais ou demander de l’aide en français' : 'Écrire une réponse en anglais'}
                placeholder={activity.kind === 'free' ? 'Anglais / français…' : 'Écris en anglais…'} lang={activity.kind === 'free' ? undefined : 'en'} maxLength={2800}
                className={`${field} min-h-[44px] min-w-0 w-full text-body-lg`} value={draft} onChange={event => setDraft(event.target.value)} />
              <button type="submit" className="inline-flex h-[44px] w-[44px] items-center justify-center gap-xs rounded-full bg-primary text-label-lg text-light-on-primary hover:bg-pressed lg:w-auto lg:px-lg"
                aria-label="Envoyer" disabled={busy || !liveAvailable || !draft.trim() || (!codex && connection.signal === 'disconnected')}><span className="hidden lg:inline">Envoyer</span><Icon name="arrow_upward" size={20} /></button>
            </>
            {connection.mode === 'voice' && (connection.signal === 'speaking' || (!codex && lastPlayerResponse)) && <div className="col-span-full flex flex-wrap items-center gap-sm text-label-sm text-primary">
              <button type="button" className="underline" onClick={() => rtc.current?.interrupt()}>Interrompre</button>
              {!lastPlayerResponse && connection.signal === 'speaking' && <button type="button" className="underline" onClick={listenToAudio}>{audioBlocked ? 'Réactiver le son' : 'Activer le son'}</button>}
            </div>}
          </div>
          {lesson && turns >= 3 && <div className="flex justify-end gap-sm text-label-sm text-light-on-surface-variant">
            <button className="hover:underline" type="button" onClick={finish}>Valider la leçon</button>
          </div>}
        </form>}
      </div>
    </footer>
    <AtelierPanel compact label="Phrases utiles" open={showContext} onClose={() => setShowContext(false)}>
      <div className="flex flex-col gap-lg p-lg">
        <h2 className="font-headline text-headline-md">Phrases utiles</h2>
        <ActivityContext activity={activity} turns={turns} onInsert={insert} />
      </div>
    </AtelierPanel>
  </section>
}
