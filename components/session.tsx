'use client'

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import type { Activity, Level } from '../lib/catalog'
import type { CoachFrame, CoachReply } from '../lib/coach-reply'
import { rememberable, type Message } from '../lib/conversation'
import { readNdjson } from '../lib/ndjson'
import type { Correction, SessionRecord } from '../lib/profile'
import { initialSession, RealtimeSession, responseError, type Signal } from '../lib/realtime'
import { field, Icon, Listen, note, primary, secondary, Wave } from './ui'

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
  onRestaurant: () => void
  lessonOptions?: { all: Activity[]; select: (activity: Activity) => void }
  onExit: () => void
  onPronunciation: (activity: Activity) => void
}

const restaurantSteps = ['Choisir le plat principal', 'Commander une boisson', 'Demander l’addition']
const phraseCaptions: Record<string, string[]> = {
  restaurant: ['Commander poliment', 'Eau plate ou gazeuse', 'Demander l’addition'],
  questions: ['J’aimerais…', 'Pourrais-je avoir… ?', 'Cela vous ennuierait-il de… ?'],
}

function ActivityContext({ activity, turns, onPronunciation, onInsert, lessonOptions }: {
  activity: Activity; turns: number; onPronunciation: () => void; onInsert: (phrase: string) => void
  lessonOptions?: Props['lessonOptions']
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
    {lessonOptions && <section className="flex flex-col gap-sm">
      <label htmlFor="active-lesson" className="text-label-sm uppercase tracking-wider text-light-on-surface-variant">Choisir une leçon</label>
      <select id="active-lesson" className={field} value={activity.id} onChange={event => {
        const selected = lessonOptions.all.find(item => item.id === event.target.value)
        if (selected) lessonOptions.select(selected)
      }}>{lessonOptions.all.map(item => <option value={item.id} key={item.id}>{item.title}</option>)}</select>
      <button className={secondary} onClick={onPronunciation}><Icon name="record_voice_over" /> Prononciation</button>
    </section>}
  </>
}

export function PracticeSession(props: Props) {
  const { activity, level, coach, onCheckCoach, saveCorrections, saveHistory, onCorrection, onRecord, onComplete, onExit, onPronunciation, onPractice, onRestaurant, lessonOptions } = props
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
  const [mobileContext, setMobileContext] = useState(false)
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
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.repeat || ended) return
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

  const context = activity.kind !== 'free'
  const lesson = activity.kind === 'lesson'
  const title = lesson ? `Leçon guidée · ${level}` : activity.kind === 'scenario' ? `Jeu de rôle · ${activity.title}` : activity.title
  const voiceLabel = ended ? 'Séance terminée' : coach === 'loading' ? 'Vérification du coach…'
    : coach === 'unavailable' ? 'Coach indisponible'
    : connection.mode === 'voice' ? `${labels[connection.signal]} · Micro actif` : connection.signal === 'idle' || connection.signal === 'ready' ? 'Micro coupé' : labels[connection.signal]
  const insert = (phrase: string) => {
    setDraft(phrase)
    if (codex) chooseMode('text')
    else void rtc.current?.switchMode(false)
    setMobileContext(false)
    requestAnimationFrame(() => input.current?.focus())
  }
  const contextProps = { activity, turns, onInsert: insert, onPronunciation: () => onPronunciation(activity), lessonOptions }
  const time = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' }).format(new Date(startedAt))
  const statusIcon = connection.mode === 'voice' ? 'mic' : 'mic_off'
  return <section className={`live-grid grid ${context ? '' : 'single'}`} onKeyDown={handleShortcut}>
    <audio ref={audio} autoPlay onPause={() => setLastPlayerResponse(false)} onPlaying={() => { setLastPlayerResponse(true); setAudioBlocked(false) }} />
    <div className="flex min-h-0 min-w-0 flex-col bg-light-background lg:gap-md lg:px-lg lg:pb-md lg:pt-lg">
      <header className="flex items-center justify-between gap-sm border-b border-line bg-light-surface px-md py-sm lg:hidden">
        <div className="flex min-w-0 items-center gap-sm">
          <button type="button" className={`${secondary} h-[44px] w-[44px] shrink-0 !p-0`} aria-label="Retour à l’atelier" onClick={onExit}><Icon name="arrow_back" size={20} /></button>
          <div className="flex min-w-0 flex-col"><span className="text-label-sm text-light-on-surface-variant">{lesson ? 'Leçon guidée' : context ? 'Jeu de rôle' : 'Session en direct'}</span><h1 className="font-headline text-headline-sm">{activity.title}</h1></div>
        </div>
        {context && <button type="button" aria-expanded={mobileContext} aria-controls="mobile-phrases"
          className="inline-flex min-h-[44px] shrink-0 items-center gap-xs rounded-full bg-soft-blue px-md text-label-sm text-primary" onClick={() => setMobileContext(!mobileContext)}><Icon name="menu_book" size={16} /> Phrases</button>}
      </header>

      <div className="mx-auto w-full max-w-3xl px-md pt-sm lg:px-0 lg:pt-0">
        <header className="flex flex-wrap items-center justify-between gap-sm rounded-md bg-primary px-md py-sm text-light-on-primary lg:gap-md lg:px-lg lg:py-md">
          <div className="flex items-center gap-sm lg:gap-md">
            {!lesson && <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-pressed lg:h-10 lg:w-10"><Wave size={20} /></span>}
            <div className="flex flex-col">
              <span className="hidden text-label-sm text-soft-blue lg:block">{title}</span>
              <div className="flex items-center gap-sm">
                {!lesson && <Icon name={statusIcon} className="hidden lg:block" />}
              <span role={lesson ? undefined : 'status'} className={lesson ? 'hidden font-headline text-headline-md lg:block' : 'text-label-lg lg:font-headline lg:text-headline-sm'}>{lesson ? activity.title : voiceLabel}</span>
              </div>
            </div>
          </div>
          {lesson ? <span className="inline-flex items-center gap-xs rounded-full bg-pressed px-md py-xs text-label-sm"><Icon name={statusIcon} size={16} /> {voiceLabel}</span>
            : <Icon name={statusIcon} className="lg:hidden" />}
          {!lesson && <button type="button" onClick={onExit} className="hidden min-h-[40px] items-center gap-xs rounded-full bg-pressed px-md py-xs text-label-sm hover:bg-charcoal focus-visible:outline-white lg:inline-flex">{context ? 'Changer de scène' : 'Retour à l’atelier'}</button>}
        </header>
      </div>

      {(coach === 'unavailable' || connection.error || notice || connection.signal === 'connecting') && <div className="mx-auto mt-sm w-full max-w-3xl px-md lg:mt-0 lg:px-0">
        <div className={note} role="status">
          <span className="flex items-center gap-sm"><Icon name={connection.signal === 'connecting' ? 'sync' : 'mic_off'} /> {coach === 'unavailable' ? 'Connecte Codex à ChatGPT sur cet ordinateur pour lancer la conversation.' : connection.error ?? notice ?? 'Connexion au coach en cours…'}</span>
          {coach === 'unavailable' && <button type="button" className={secondary} onClick={onCheckCoach}>Vérifier la connexion</button>}
          {liveAvailable && connection.signal === 'disconnected' && !ended && <button className={secondary} onClick={() => activate(codex)}>Reconnecter</button>}
        </div>
      </div>}

      {mobileContext && <div id="mobile-phrases" className="mx-md mt-sm flex max-h-[34vh] flex-col gap-md overflow-auto rounded-md border border-line bg-light-surface p-md lg:hidden">
        <ActivityContext {...contextProps} />
      </div>}

      <div ref={log} onScroll={event => {
        const node = event.currentTarget
        const bottom = node.scrollHeight - node.clientHeight - node.scrollTop < 65
        follow.current = bottom
        setAtEnd(bottom)
      }} className="relative mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col overflow-y-auto p-md lg:rounded-xl lg:border lg:border-line lg:bg-light-surface lg:p-0">
        <div className="flex flex-col gap-md rounded-xl border border-line bg-light-surface p-md lg:min-h-full lg:rounded-none lg:border-0 lg:p-xl">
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
                  {!coach && message.mode === 'voice' && <span className="text-label-sm text-light-on-surface-variant">Voix transcrite</span>}
                  {message.status === 'interrupted' && <span className="text-label-sm text-light-on-surface-variant">Interrompu</span>}
                  {message.text && coach && message.status !== 'pending' && (!lesson || service) && <span className={current ? '' : 'hidden lg:inline-flex'}><Listen text={message.text} title="Réécouter la réponse" label={current ? 'Réécouter' : 'Écouter'} variant="turn" /></span>}
                </div>
                <p lang="en" className="whitespace-pre-wrap break-words text-pretty text-utterance-lg-mobile lg:text-utterance-lg">{message.text || (message.status === 'failed' ? 'La transcription n’a pas abouti.' : '…')}</p>
              </article>
            })}
            {!messages.length && liveAvailable && service === 'live' && !codex && connection.signal !== 'disconnected' && <p className="text-body-md text-light-on-surface-variant">Le coach prépare la première question.</p>}
          </div>
        </div>
      </div>
      {!atEnd && <button className={`${secondary} mx-auto`} onClick={() => { if (log.current) log.current.scrollTop = log.current.scrollHeight }}><Icon name="arrow_downward" /> Dernier message</button>}
      <footer className="sticky bottom-[53px] z-20 mx-auto w-full max-w-3xl border-t border-line bg-light-surface p-sm lg:bottom-0 lg:rounded-xl lg:border lg:p-md">
        {ended ? <div className="flex flex-wrap items-center justify-between gap-sm">
          <div><strong>{lesson && turns >= 3 ? 'Leçon terminée' : 'Séance terminée'}</strong><p className="text-body-md text-light-on-surface-variant">Tu as répondu {turns} fois.</p></div>
          <button className={primary} onClick={onExit}>Revenir à l’atelier</button>
        </div> : <form onSubmit={submit} className="flex flex-col gap-sm">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-sm lg:flex lg:flex-wrap">
            <div role="group" aria-label="Mode de saisie" className="inline-flex w-fit items-center gap-xs rounded-full border border-line bg-light-background p-xs">
              <button type="button" className={`inline-flex min-h-[44px] items-center gap-xs rounded-full px-md text-label-sm lg:min-h-[40px] lg:text-label-lg ${connection.mode === 'voice' ? 'bg-primary text-light-on-primary' : 'bg-light-surface hover:bg-soft-blue'}`}
                aria-pressed={connection.mode === 'voice'} title={liveAvailable ? 'Micro (M)' : 'Micro disponible après connexion à Codex'} disabled={!liveAvailable || connection.signal === 'connecting' || (!codex && connection.signal === 'disconnected') || (codex && connection.mode === 'text' && connection.signal === 'thinking')} onClick={() => chooseMode('voice')}><Icon name="mic" size={16} /> Micro</button>
              <button type="button" className={`inline-flex min-h-[44px] items-center gap-xs rounded-full px-md text-label-sm lg:min-h-[40px] lg:text-label-lg ${connection.mode === 'text' ? 'bg-primary text-light-on-primary' : 'bg-light-surface hover:bg-soft-blue'}`}
                aria-pressed={connection.mode === 'text'} title="Clavier (C)" onClick={() => chooseMode('text')}><Icon name="keyboard" size={16} /> Clavier</button>
            </div>
            <>
              <input ref={input} aria-label="Écrire une réponse en anglais" placeholder={lesson ? 'Could I have a glass of tap water, please?' : 'Écris en anglais…'} lang="en" maxLength={2800}
                className={`${field} col-span-2 row-start-2 min-h-[44px] w-full lg:min-w-[200px] lg:flex-1 lg:text-body-lg`} value={draft} onChange={event => setDraft(event.target.value)} />
              <button type="submit" className="col-start-2 row-start-1 inline-flex h-[44px] w-[44px] items-center justify-center gap-xs rounded-full bg-primary text-label-lg text-light-on-primary hover:bg-pressed lg:w-auto lg:px-lg"
                aria-label="Envoyer" disabled={busy || !liveAvailable || !draft.trim() || (!codex && connection.signal === 'disconnected')}><span className="hidden lg:inline">Envoyer</span><Icon name="arrow_upward" size={20} /></button>
            </>
            {connection.mode === 'voice' && (connection.signal === 'speaking' || (!codex && lastPlayerResponse)) && <div className="col-span-2 flex flex-wrap items-center gap-sm text-label-sm text-primary">
              <button type="button" className="underline" onClick={() => rtc.current?.interrupt()}>Interrompre</button>
              {!lastPlayerResponse && connection.signal === 'speaking' && <button type="button" className="underline" onClick={listenToAudio}>{audioBlocked ? 'Réactiver le son' : 'Activer le son'}</button>}
            </div>}
          </div>
          {lesson && turns >= 3 && <div className="flex justify-end gap-sm text-label-sm text-light-on-surface-variant">
            <button className="hover:underline" type="button" onClick={finish}>Valider la leçon</button>
          </div>}
        </form>}
      </footer>
    </div>
    {context && <aside aria-label={lesson ? 'Programme de la leçon' : 'Bibliothèque contextuelle'} className="hidden min-h-0 flex-col justify-between overflow-y-auto border-l border-line bg-light-surface px-lg py-lg lg:flex">
      <div className="flex flex-col gap-xl"><ActivityContext {...contextProps} /></div>
      {lesson && <button className="mt-lg inline-flex min-h-[44px] items-center justify-center rounded-full bg-soft-blue px-md py-sm text-label-lg text-primary hover:bg-primary hover:text-white" onClick={onRestaurant}>Pratiquer au restaurant</button>}
    </aside>}
  </section>
}
