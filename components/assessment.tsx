'use client'

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import Link from 'next/link'
import { speakPhrase } from '../lib/browser-speech'
import { levelLabels } from '../lib/catalog'
import type { Assessment } from '../lib/curriculum'
import { assess, checkpointMinimum, estimateLevel, passesCheckpoint } from '../lib/learning'
import { Icon, Listen, Page, PageHeader, primary, secondary, sheet } from './ui'

type Result = ReturnType<typeof assess>

export function AssessmentScreen({ assessment, onSkip, onFinish, resultActions, back, onActivity }: {
  assessment: Assessment
  onSkip?: () => void
  onFinish?: (result: Result) => void
  resultActions: (result: Result) => ReactNode
  back?: { href: string; label: string }
  onActivity?: (active: boolean) => void
}) {
  const { questions } = assessment
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState(() => questions.map(() => ''))
  const [result, setResult] = useState<Result | null>(null)
  const [audioUnavailable, setAudioUnavailable] = useState(false)
  const focus = useRef<HTMLHeadingElement>(null)
  const question = questions[index]
  const placement = assessment.kind === 'placement'
  const checkpoint = assessment.kind === 'checkpoint'
  const pace = assessment.kind === 'placement' ? 0.9 : { A1: 0.8, A2: 0.85, B1: 0.9, B2: 0.95, C1: 1 }[assessment.level]
  const currentAnswer = answers[index]
  const last = index === questions.length - 1
  const estimated = result && placement ? estimateLevel(result) : null

  useEffect(() => { focus.current?.focus() }, [index, result])
  useEffect(() => () => window.speechSynthesis?.cancel(), [index, result])
  useEffect(() => {
    onActivity?.(!result)
    return () => onActivity?.(false)
  }, [onActivity, result])

  function updateAnswer(value: string) {
    setAnswers(previous => previous.map((answer, position) => position === index ? value : answer))
  }

  function goForward(nextAnswers = answers) {
    setAudioUnavailable(false)
    if (!last) { setIndex(index + 1); return }
    const score = assess(assessment, nextAnswers)
    setResult(score)
    onFinish?.(score)
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    if (currentAnswer.trim()) goForward()
  }

  function restart() {
    setAnswers(questions.map(() => ''))
    setIndex(0)
    setResult(null)
    setAudioUnavailable(false)
  }

  let outcome: string
  if (estimated) outcome = `${estimated} · ${levelLabels[estimated]}`
  else if (result && checkpoint) outcome = passesCheckpoint(assessment, result.correct) ? 'Questions validées' : 'Questions à retravailler'
  else outcome = 'Correction de l’exercice'

  return <Page narrow>
    <PageHeader overline={placement ? 'Test de départ' : `Parcours ${assessment.level}`} title={assessment.title}
      action={onSkip ? <button className={secondary} type="button" onClick={onSkip}>Passer le test</button>
        : back && <Link href={back.href} className={secondary}><Icon name="arrow_back" /> {back.label}</Link>} />

    {result ? <div className="flex flex-col gap-lg">
      <section className={`${sheet} flex flex-wrap items-end justify-between gap-md`} aria-label="Résultat">
        <div className="flex flex-col gap-xs">
          <span className="text-label-lg text-primary">{placement ? 'Niveau de départ estimé' : `${result.correct} / ${result.total} bonnes réponses`}</span>
          <h2 tabIndex={-1} ref={focus} className="rounded-sm font-headline text-headline-md">{outcome}</h2>
          {placement && <p className="text-body-md text-light-on-surface-variant">Parlé combine tes réponses de grammaire et tes phrases écrites pour te proposer un point de départ.</p>}
          {checkpoint && <p className="text-body-md text-light-on-surface-variant">Seuil de réussite du bilan · {checkpointMinimum} / {result.total}.</p>}
        </div>
        <div className="flex flex-wrap gap-sm">{resultActions(result)}
          {!placement && <button className={secondary} type="button" onClick={restart}><Icon name="refresh" /> Refaire</button>}
        </div>
      </section>
      <section aria-labelledby="assessment-review" className="flex flex-col gap-sm">
        <h2 id="assessment-review" className="font-headline text-headline-sm">Revoir tes réponses</h2>
        <ol className="grid gap-sm">
          {questions.map((item, position) => {
            const review = result.items[position]
            return <li key={item.prompt} className={`${sheet} flex flex-col gap-xs`}>
              <span className={`inline-flex items-center gap-xs text-label-sm ${review.correct ? 'text-light-on-tertiary-container' : 'text-light-error'}`}>
                <Icon size={16} name={review.correct ? 'check_circle' : 'info'} /> {item.topic} · {review.correct ? 'Juste' : review.answer ? 'À revoir' : 'Sans réponse'}
              </span>
              <p lang="en" className="text-title-sm">{item.prompt}</p>
              {item.stimulus && <p lang="en" className="text-body-md text-light-on-surface-variant">{item.stimulus.text}</p>}
              {!review.correct && <p className="break-words text-body-md">{review.answer && <>Ta réponse <span lang="en">« {review.answer} »</span>. </>}Réponse attendue <strong lang="en">« {item.answers[0]} »</strong>.</p>}
              <p className="text-body-md text-light-on-surface-variant">{item.explanation}</p>
            </li>
          })}
        </ol>
      </section>
    </div> : <form className="flex flex-col gap-md" onSubmit={submit}>
      <div className="flex flex-wrap items-center justify-between gap-sm">
        <span className="text-label-sm text-primary">Question {index + 1} sur {questions.length}</span>
        <div role="progressbar" aria-label="Progression des questions" aria-valuenow={index + 1} aria-valuemax={questions.length}
          className="flex w-full max-w-48 items-center gap-xs">
          {questions.map(({ prompt }, position) => <span key={prompt} className={`h-2 flex-1 rounded-full ${position <= index ? 'bg-primary' : 'bg-line'}`} />)}
        </div>
      </div>
      <section className={`${sheet} flex flex-col gap-md lg:p-xl`}>
        <div className="flex flex-wrap items-center justify-between gap-sm">
          <span className="rounded-full bg-soft-blue px-md py-xs text-label-sm text-primary">{question.kind === 'choice' ? 'Choisis une réponse' : 'Écris en anglais'}</span>
          {question.stimulus?.mode === 'listen'
            ? <button className={secondary} type="button" onClick={() => setAudioUnavailable(!speakPhrase(question.stimulus?.text ?? '', pace))}><Icon name="volume_up" /> Écouter l’extrait</button>
            : <Listen text={question.prompt} title="Écouter la question" label="Écouter la question" />}
        </div>
        {question.stimulus && (question.stimulus.mode === 'read' || audioUnavailable) && <div className="rounded-md bg-light-surface-container-low p-md">
          {audioUnavailable && <p role="status" className="mb-xs text-label-sm text-light-on-surface-variant">Audio indisponible · version écrite</p>}
          <p lang="en" className="text-body-lg">{question.stimulus.text}</p>
        </div>}
        <h2 id="current-question" ref={focus} tabIndex={-1} lang="en" className="rounded-sm font-utterance text-utterance-lg-mobile lg:text-utterance-lg">{question.prompt}</h2>
      </section>
      <section className={`${sheet} flex flex-col gap-md`}>
        {question.kind === 'choice'
          ? <div role="group" aria-labelledby="current-question" className="grid gap-sm">
            {question.options.map(option => <label key={option} lang="en" className={`flex min-h-[48px] cursor-pointer items-center gap-sm rounded-md border px-md py-sm text-body-lg ${currentAnswer === option ? 'border-primary bg-soft-blue text-primary' : 'border-line bg-light-surface-container-low hover:border-primary'}`}>
              <input name="answer" type="radio" value={option} checked={currentAnswer === option} onChange={() => updateAnswer(option)} className="shrink-0 border-line text-primary focus:ring-primary" />
              {option}
            </label>)}
          </div>
          : <textarea lang="en" aria-label="Ta réponse en anglais" aria-describedby="current-question" value={currentAnswer} onChange={event => updateAnswer(event.target.value)}
            rows={3} maxLength={300} spellCheck={false} autoComplete="off"
            className="w-full rounded-md border border-line bg-light-surface-container-low p-md text-body-lg focus:border-primary focus:ring-0" />}
      </section>
      <div className="flex flex-wrap items-center justify-between gap-sm">
        <div className="flex flex-wrap gap-sm">
          {index > 0 && <button type="button" className={secondary} onClick={() => { setAudioUnavailable(false); setIndex(index - 1) }}><Icon name="arrow_back" /> Précédente</button>}
          {placement && <button type="button" className={secondary} onClick={() => {
            const next = answers.map((answer, position) => index === position ? '' : answer)
            setAnswers(next)
            goForward(next)
          }}>Je ne sais pas</button>}
        </div>
        <button type="submit" className={primary} disabled={!currentAnswer.trim()}>{last ? 'Voir mon résultat' : 'Question suivante'} <Icon name="arrow_forward" /></button>
      </div>
      {checkpoint && <p className="text-body-md text-light-on-surface-variant">Objectif du bilan · {checkpointMinimum} bonnes réponses sur {questions.length}.</p>}
    </form>}
  </Page>
}
