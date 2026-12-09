'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { listenOnce } from '../lib/browser-speech'
import { levelLabels, levels, questions, type Level } from '../lib/catalog'
import { initialSession, RealtimeSession, responseError } from '../lib/realtime'
import { Icon, Listen, note, Page, PageHeader, primary, secondary, sheet } from './ui'

type Result = { level: Level | null; explanation: string }

export function Placement({ live, browserVoice, onLevel, onReturn, onLessons }: {
  live: boolean; browserVoice: boolean; onLevel: (level: Level) => void; onReturn: () => void; onLessons: () => void
}) {
  const [answers, setAnswers] = useState(['', '', '', ''])
  const [index, setIndex] = useState(0)
  const [state, setState] = useState(initialSession)
  const [manual, setManual] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<Result | null>(null)
  const [choice, setChoice] = useState<Level>('A1')
  const voice = useRef<RealtimeSession | null>(null)
  const dictation = useRef<(() => void) | null>(null)
  const active = useRef(0)
  const heard = useRef(new Set<string>())
  const request = useRef<AbortController | null>(null)
  const field = useRef<HTMLTextAreaElement>(null)
  const resultCard = useRef<HTMLElement>(null)
  useEffect(() => {
    const cleanup = () => { voice.current?.close(); dictation.current?.(); request.current?.abort() }
    window.addEventListener('pagehide', cleanup)
    return () => { cleanup(); window.removeEventListener('pagehide', cleanup) }
  }, [])
  useEffect(() => {
    if (result) resultCard.current?.scrollIntoView({ block: 'nearest' })
  }, [result])

  function record() {
    if (!live || state.signal === 'connecting' || pending) return
    setError(null)
    if (browserVoice) {
      if (dictation.current) { stopDictation(); return }
      const position = index
      const failed = (message: string) => {
        stopDictation()
        setError(message)
      }
      try {
        window.speechSynthesis?.cancel()
        setState({ mode: 'voice', signal: 'connecting', error: null })
        dictation.current = listenOnce({
          start: () => setState({ mode: 'voice', signal: 'hearing', error: null }),
          recognized: text => {
            stopDictation()
            setAnswers(previous => previous.map((answer, idx) => idx === position ? [answer, text].filter(Boolean).join(' ').slice(0, 2800) : answer))
          },
          error: failed,
        })
      } catch (issue) { failed(issue instanceof Error ? issue.message : 'Impossible d’activer le micro.') }
      return
    }
    if (!voice.current) voice.current = new RealtimeSession(null, {
      state: setState,
      update: messages => {
        for (const message of messages) {
          if (message.role !== 'learner' || heard.current.has(message.id) || message.status === 'pending') continue
          heard.current.add(message.id)
          if (message.status === 'done') {
            const position = active.current
            setAnswers(previous => previous.map((answer, idx) => idx === position ? [answer, message.text].filter(Boolean).join(' ').slice(0, 2800) : answer))
          } else {
            setError('Je n’ai pas pu transcrire ta réponse. Essaie de parler à nouveau ou écris-la.')
          }
          void voice.current?.switchMode(false)
        }
      },
    })
    if (state.signal === 'idle' || state.signal === 'disconnected') {
      void voice.current.connect('placement', 'A2', true, false)
    } else {
      void voice.current.switchMode(true)
    }
  }

  function stopDictation() {
    dictation.current?.()
    dictation.current = null
    setState(initialSession)
  }

  function go(position: number) {
    stopDictation()
    active.current = position
    setIndex(position)
    setError(null)
    setResult(null)
    voice.current?.close()
    voice.current = null
    heard.current.clear()
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!answers[index].trim() || pending) return
    if (index < questions.length - 1) { go(index + 1); return }
    if (!live) { setManual(true); return }
    setPending(true)
    setResult(null)
    setError(null)
    voice.current?.close()
    voice.current = null
    stopDictation()
    const controller = new AbortController()
    request.current = controller
    try {
      const response = await fetch('/api/placement', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers }), signal: controller.signal,
      })
      if (!response.ok) throw new Error(await responseError(response, 'Le diagnostic est indisponible.'))
      const data: Result = await response.json()
      setResult(data)
      if (data.level) setChoice(data.level)
    } catch (issue) {
      if (!controller.signal.aborted) setError(issue instanceof Error ? issue.message : 'Le diagnostic est indisponible.')
    } finally {
      if (!controller.signal.aborted) setPending(false)
    }
  }

  const showChoice = manual || result
  const mode = 'inline-flex min-h-[40px] items-center gap-xs rounded-full px-md text-label-sm'
  return <Page narrow>
    <PageHeader overline={`Diagnostic · Question ${index + 1} sur 4`} title="Évaluation de niveau"
      action={<div className="flex items-center gap-xs" role="progressbar" aria-label="Progression du diagnostic" aria-valuenow={index + 1} aria-valuemax={4}>
        {questions.map((question, position) => <span key={question} className={`h-2 w-8 rounded-full ${position <= index ? 'bg-primary' : 'bg-line'}`} />)}</div>} />
    {!manual && <>
      <section aria-label="Question en cours" className={`${sheet} flex flex-col gap-md lg:p-xl`}>
        <div className="flex flex-wrap items-center justify-between gap-sm">
          <span className="rounded-full bg-soft-blue px-md py-xs text-label-sm text-primary">Le coach demande</span>
          <Listen text={questions[index]} title="Écouter la question" label="Écouter la question" />
        </div>
        <p lang="en" className="text-utterance-lg">{questions[index]}</p>
        <p className="text-body-md text-light-on-surface-variant">Réponds librement en deux ou trois phrases, à l’oral ou par écrit.</p>
      </section>
      <form aria-label="Ta réponse" className={`${sheet} flex flex-col gap-md`} onSubmit={submit}>
        <div className="flex flex-wrap items-center justify-between gap-sm">
          <span className="text-title-sm">Mode de réponse</span>
          <div className="inline-flex items-center gap-xs rounded-full border border-line bg-light-background p-xs">
            <button type="button" className={`${mode} ${state.mode === 'voice' ? 'bg-primary text-light-on-primary' : 'bg-light-surface'}`} disabled={!live || pending || state.signal === 'connecting'} onClick={record}>
              <Icon name="mic" size={16} /> {state.mode === 'voice' ? 'Micro actif' : state.signal === 'connecting' ? 'Connexion…' : 'À l’oral'}
            </button>
            <button type="button" className={`${mode} ${state.mode === 'text' ? 'bg-primary text-light-on-primary' : 'bg-light-surface'}`} onClick={() => {
              if (browserVoice) stopDictation()
              else void voice.current?.switchMode(false)
              field.current?.focus()
            }}><Icon name="keyboard" size={16} /> Écrire</button>
          </div>
        </div>
        <textarea aria-label="Réponse écrite en anglais" ref={field} rows={3} lang="en" value={answers[index]} maxLength={2800}
          className="w-full rounded-md border border-line bg-light-surface-container-low p-md text-body-lg placeholder:text-text-secondary focus:border-primary focus:ring-0" placeholder="Write your answer here…" onChange={event => {
            const value = event.target.value
            setAnswers(previous => previous.map((answer, position) => position === index ? value : answer))
          }} />
        {(error || state.error) && <p className={note} role="status">{error ?? state.error}</p>}
        <div className="flex flex-wrap items-center justify-between gap-sm">
          <span className="text-label-sm text-light-on-surface-variant">Question {index + 1}/4 · Temps libre</span>
          <div className="flex flex-wrap gap-sm">
            {index > 0 && <button className={secondary} type="button" disabled={pending} onClick={() => go(index - 1)}><Icon name="arrow_back" size={16} /> Précédente</button>}
            <button className={primary} type="submit" disabled={!answers[index].trim() || pending}>
              {pending ? 'Évaluation…' : index < 3 ? 'Question suivante' : 'Voir l’estimation'}
            </button>
          </div>
        </div>
      </form>
      {!live && <div className={note}>Connecte-toi à Codex avec ChatGPT pour le diagnostic automatique.<button className={secondary} onClick={() => setManual(true)}>Choisir mon niveau</button></div>}
    </>}
    {showChoice && <section ref={resultCard} aria-label="Estimation CECRL" className={`${sheet} flex flex-col gap-md`}>
      <div className="flex flex-wrap items-center justify-between gap-sm border-b border-line pb-md">
        <div className="flex flex-col gap-xs"><span className="text-label-sm text-light-on-surface-variant">{result?.level ? 'Estimation provisoire' : 'Choix du niveau'}</span>
          <h2 className="font-headline text-headline-md text-primary">{result?.level ? `${result.level} · ${levelLabels[result.level]}` : 'Quel niveau veux-tu pratiquer ?'}</h2></div>
        <button className="inline-flex min-h-[44px] items-center rounded-full bg-soft-lilac px-md py-sm text-label-lg text-light-on-secondary-container" onClick={() => { onLevel(choice); if (manual) onReturn(); else onLessons() }}>{manual ? `Utiliser le niveau ${choice}` : `Voir les leçons ${choice}`}</button>
      </div>
      <div className="grid grid-cols-5 gap-xs text-center" role="group" aria-label="Choisir le niveau">
        {levels.map(level => <button key={level} type="button" aria-pressed={choice === level} onClick={() => setChoice(level)}
          className={`rounded border py-sm text-label-sm ${choice === level ? 'border-primary bg-primary text-light-on-primary' : 'border-line bg-light-surface-container-low text-light-on-surface-variant'}`}>{level}</button>)}
      </div>
      {result?.explanation && <p className="text-body-md text-light-on-surface-variant">{result.explanation}</p>}
      {manual && <button className={`${secondary} self-start`} onClick={() => { setManual(false); setResult(null) }}><Icon name="arrow_back" /> Revenir aux questions</button>}
    </section>}
  </Page>
}
