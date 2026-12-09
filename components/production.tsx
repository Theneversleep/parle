'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { browserSpeechAvailable, recordSpeech } from '../lib/browser-speech'
import { productionCriteria, productionCriterionLabels, type ProductionReview, type ProductionTask } from '../lib/cefr'
import { productionMinimum } from '../lib/bilan'
import { responseError } from '../lib/realtime'
import { Icon, note, Page, PageHeader, primary, secondary, sheet } from './ui'

export function ProductionScreen({ task, onGrade, onActivity }: {
  task: ProductionTask; onGrade: (review: ProductionReview) => void; onActivity: (active: boolean) => void
}) {
  const spoken = task.mode === 'speaking'
  const [answer, setAnswer] = useState('')
  const [recording, setRecording] = useState<'idle' | 'starting' | 'recording' | 'stopping'>('idle')
  const [browserVoice, setBrowserVoice] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [review, setReview] = useState<ProductionReview | null>(null)
  const capture = useRef<ReturnType<typeof recordSpeech> | null>(null)
  const request = useRef<AbortController | null>(null)
  const resultHeading = useRef<HTMLHeadingElement>(null)
  const href = `/bilan/${task.level.toLowerCase()}`

  useEffect(() => {
    setBrowserVoice(browserSpeechAvailable())
    return () => { capture.current?.cancel(); request.current?.abort() }
  }, [])

  useEffect(() => { if (review) resultHeading.current?.focus() }, [review])
  useEffect(() => {
    onActivity(!review)
    return () => onActivity(false)
  }, [onActivity, review])

  function record() {
    setError(null)
    setRecording('starting')
    try {
      capture.current = recordSpeech({
        start: () => setRecording('recording'),
        recognized: phrase => {
          capture.current = null
          setRecording('idle')
          setAnswer(previous => [previous, phrase].filter(Boolean).join(' ').slice(0, 4200))
        },
        error: message => { capture.current = null; setRecording('idle'); setError(message) },
      })
    } catch (issue) {
      setRecording('idle')
      setError(issue instanceof Error ? issue.message : 'Le micro est indisponible.')
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (request.current || answer.trim().length < 5 || recording !== 'idle') return
    const controller = new AbortController()
    request.current = controller
    setPending(true)
    setError(null)
    try {
      const response = await fetch('/api/production', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ level: task.level, mode: task.mode, answer }), signal: controller.signal,
      })
      if (!response.ok) throw new Error(await responseError(response, 'La correction est indisponible.'))
      const evaluation: ProductionReview = await response.json()
      if (controller.signal.aborted) return
      setReview(evaluation)
      onGrade(evaluation)
    } catch (issue) {
      if (!controller.signal.aborted) setError(issue instanceof Error ? issue.message : 'La correction est indisponible.')
    } finally {
      if (!controller.signal.aborted) setPending(false)
      if (request.current === controller) request.current = null
    }
  }

  const total = review ? productionCriteria.filter(criterion => review[criterion].met).length : 0
  const passed = review?.task.met && total >= productionMinimum

  return <Page narrow>
    <PageHeader overline={`Bilan ${task.level} · ${spoken ? 'Production orale' : 'Production écrite'}`} title={task.title}
      action={<Link className={secondary} href={href}><Icon name="arrow_back" /> Retour au bilan</Link>} />
    <section className={`${sheet} flex flex-col gap-sm`}>
      <p className="text-label-lg text-primary">{task.descriptor.scale}</p>
      <p className="text-body-md">{task.descriptor.summary} <a className="text-primary underline underline-offset-4" href={task.descriptor.url}>Voir le descripteur CECRL</a></p>
      <h2 className="mt-sm font-headline text-headline-sm">Ta consigne</h2>
      <p lang="en" className="text-utterance-lg-mobile lg:text-utterance-lg">{task.prompt}</p>
      <p className="text-body-md text-light-on-surface-variant">{task.length}. {spoken ? 'La correction se base sur la transcription de ta réponse.' : 'Rédige ta propre réponse en anglais.'}</p>
    </section>
    {review ? <section className={`${sheet} flex flex-col gap-md`} aria-label="Retour du coach">
      <div>
        <p className="text-label-lg text-primary">{total} / {productionCriteria.length} critères atteints</p>
        <h2 ref={resultHeading} tabIndex={-1} className="font-headline text-headline-md">{passed ? 'Production validée pour le parcours' : 'Production à retravailler'}</h2>
      </div>
      <ul className="flex flex-col gap-sm">
        {productionCriteria.map(criterion => <li key={criterion} className="rounded border border-line p-sm">
          <h3 className="flex items-center gap-xs text-title-sm">
            <Icon name={review[criterion].met ? 'check_circle' : 'info'} className={review[criterion].met ? 'text-light-tertiary' : 'text-light-error'} />
            {productionCriterionLabels[criterion]} · {review[criterion].met ? 'Atteint' : 'À retravailler'}
          </h3>
          <p className="mt-xs text-body-md">{review[criterion].feedback}</p>
        </li>)}
      </ul>
      <div className="flex flex-wrap gap-sm">
        <Link href={href} className={primary}>Voir le bilan {task.level} <Icon name="arrow_forward" /></Link>
        <button type="button" className={secondary} onClick={() => { setReview(null); if (spoken) setAnswer('') }}>Refaire la production</button>
      </div>
    </section> : <form className={`${sheet} flex flex-col gap-md`} onSubmit={submit}>
      <details className="rounded border border-line p-sm">
        <summary className="cursor-pointer text-title-sm">Critères de correction</summary>
        <ul className="mt-sm flex flex-col gap-sm">
          {productionCriteria.map(criterion => <li className="text-body-md" key={criterion}><strong>{productionCriterionLabels[criterion]}</strong> {task.criteria[criterion]}</li>)}
        </ul>
        <p className="mt-sm text-body-md text-light-on-surface-variant">Pour valider cette partie, termine la tâche demandée et atteins au moins {productionMinimum} critères sur {productionCriteria.length}.</p>
      </details>
      {spoken && <div className="flex flex-wrap gap-sm">
        {recording === 'idle'
          ? <button type="button" className={secondary} disabled={!browserVoice || pending} onClick={record}><Icon name="mic" /> {answer ? 'Ajouter une prise' : 'Activer le micro'}</button>
          : <button type="button" className={primary} disabled={recording === 'starting' || recording === 'stopping'} onClick={() => {
            setRecording('stopping')
            capture.current?.stop()
          }}><Icon name="stop_circle" /> {recording === 'starting' ? 'Autorisation du micro…' : recording === 'stopping' ? 'Transcription…' : 'Terminer la prise'}</button>}
        {answer && <button type="button" className={secondary} disabled={recording !== 'idle' || pending} onClick={() => { setAnswer(''); setError(null) }}>Effacer la transcription</button>}
        {!browserVoice && <p className="text-body-md text-light-on-surface-variant">Ouvre cette production dans Chrome pour utiliser le micro.</p>}
      </div>}
      <label className="flex flex-col gap-xs text-title-sm">
        {spoken ? 'Ta transcription en anglais' : 'Ta réponse en anglais'}
        <textarea lang="en" className="resize-y rounded-md border border-line bg-light-surface-container-low p-md text-body-lg focus:border-primary focus:ring-0"
          rows={6} maxLength={4200} readOnly={spoken || pending} value={answer} onChange={event => setAnswer(event.target.value)} />
      </label>
      {error && <p role="status" className={note}>{error}</p>}
      <button type="submit" className={`${primary} self-start`} disabled={pending || recording !== 'idle' || answer.trim().length < 5}>{pending ? 'Correction en cours…' : 'Demander la correction'} <Icon name="arrow_forward" /></button>
    </form>}
  </Page>
}
