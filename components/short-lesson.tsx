'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { browserSpeechAvailable, listenOnce, speakPhrase } from '../lib/browser-speech'
import { checkLessonAnswer, continueLesson, lessonQuestion, startLesson, type CourseLesson } from '../lib/course'
import { Icon, Listen, primary, secondary, sheet } from './ui'

export function ShortLesson({ lesson, backHref, onComplete, onContinue, onActivity }: {
  lesson: CourseLesson; backHref: string; onComplete: (score: number) => void; onContinue: () => void; onActivity: (active: boolean) => void
}) {
  const [attempt, setAttempt] = useState(startLesson)
  const [answer, setAnswer] = useState('')
  const [selectedWords, setSelectedWords] = useState<number[]>([])
  const [audioUnavailable, setAudioUnavailable] = useState(false)
  const [voiceAvailable, setVoiceAvailable] = useState(false)
  const [listening, setListening] = useState(false)
  const [keyboard, setKeyboard] = useState(false)
  const [voiceError, setVoiceError] = useState('')
  const cancelVoice = useRef<(() => void) | null>(null)
  const focusHeading = useRef<HTMLHeadingElement>(null)
  const focusFeedback = useRef<HTMLParagraphElement>(null)
  const question = lessonQuestion(lesson, attempt)
  const total = lesson.questions.length
  const retry = attempt.index >= total
  const answered = Math.min(total, attempt.index + Number(Boolean(attempt.feedback)))
  const feedback = attempt.feedback
  const active = Boolean(question)
  const response = question?.kind === 'order' ? selectedWords.map(index => question.words[index]).join(' ') : answer
  const canVerify = question?.kind === 'order' ? selectedWords.length === question.words.length : !listening && Boolean(response.trim())

  useEffect(() => {
    setVoiceAvailable(browserSpeechAvailable())
    return () => { cancelVoice.current?.(); window.speechSynthesis?.cancel() }
  }, [])

  useEffect(() => {
    if (feedback) focusFeedback.current?.focus()
    else focusHeading.current?.focus()
  }, [attempt.index, feedback])
  useEffect(() => {
    onActivity(active)
    return () => onActivity(false)
  }, [active, onActivity])

  function advance() {
    const stepped = continueLesson(attempt)
    if (stepped === attempt) return
    cancelVoice.current?.()
    window.speechSynthesis?.cancel()
    setAnswer('')
    setSelectedWords([])
    setAudioUnavailable(false)
    setKeyboard(false)
    setVoiceError('')
    setAttempt(stepped)
    if (!lessonQuestion(lesson, stepped)) onComplete(stepped.score)
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    if (feedback) advance()
    else if (canVerify) setAttempt(previous => checkLessonAnswer(lesson, previous, response))
  }

  function startMicrophone() {
    if (cancelVoice.current) return
    window.speechSynthesis?.cancel()
    setListening(true)
    setVoiceError('')
    try {
      cancelVoice.current = listenOnce({
        recognized: phrase => {
          cancelVoice.current = null
          setListening(false)
          setAnswer(phrase)
        },
        error: message => {
          cancelVoice.current = null
          setListening(false)
          setVoiceError(message)
        },
      }, lesson.sourceUrl ? 'en-GB' : 'en-US')
    } catch (issue) {
      setListening(false)
      setVoiceError(issue instanceof Error ? issue.message : 'Le micro est indisponible.')
    }
  }

  function switchToKeyboard() {
    cancelVoice.current?.()
    cancelVoice.current = null
    setListening(false)
    setKeyboard(true)
  }

  return <div className="flex min-h-full flex-col">
    <header className="border-b border-line bg-light-surface">
      <div className="mx-auto flex max-w-3xl items-center gap-md px-md py-sm sm:px-lg">
        <Link aria-label="Retour à l’apprentissage" href={backHref} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-light-on-surface-variant hover:bg-soft-blue">
          <Icon name="close" size={24} />
        </Link>
        <div className="flex min-w-0 flex-1 flex-col gap-xs">
          <div className="flex flex-wrap justify-between gap-xs text-label-sm text-light-on-surface-variant">
            <span>{lesson.title}</span>
            <span>{!question ? 'Terminée' : retry ? `Correction ${attempt.index - total + 1} / ${attempt.mistakes.length}` : `${attempt.index + 1} / ${total}`}</span>
          </div>
          <div role="progressbar" aria-label="Progression de la leçon" aria-valuenow={answered} aria-valuemax={total} className="flex gap-xs">
            {lesson.questions.map((_, index) => <span key={index} className={`h-2 flex-1 rounded-full ${index < answered ? 'bg-primary' : 'bg-line'}`} />)}
          </div>
        </div>
      </div>
    </header>

    {question ? <form onSubmit={submit} className="flex flex-1 flex-col">
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-md px-md py-lg sm:px-lg sm:py-xl">
        <h1 ref={focusHeading} tabIndex={-1} className="w-fit rounded-sm font-headline text-headline-md lg:text-display-lg-mobile">
          {question.kind === 'speaking' ? 'Répète la phrase' : question.kind === 'order' ? 'Remets les mots dans l’ordre' : question.kind === 'writing' ? 'Écris en anglais' : question.stimulus?.mode === 'listen' ? 'Écoute et réponds' : question.stimulus ? 'Lis et réponds' : 'Choisis la bonne réponse'}
        </h1>
        <section className={`${sheet} flex flex-col items-start gap-md`} aria-label="Exercice">
          {question.stimulus?.mode === 'listen' && <button className={secondary} type="button" onClick={() => setAudioUnavailable(!speakPhrase(question.stimulus?.text ?? '', 0.9, lesson.sourceUrl ? 'en-GB' : 'en-US'))}>
            <Icon name="volume_up" /> Écouter l’extrait
          </button>}
          {question.stimulus && (question.stimulus.mode === 'read' || audioUnavailable) &&
            <blockquote className="rounded-md bg-light-surface-container-low px-md py-sm text-body-lg" lang="en">{question.stimulus.text}</blockquote>}
          <h2 id="lesson-prompt" className="text-pretty font-utterance text-utterance-lg-mobile lg:text-utterance-lg" lang={question.promptLanguage ?? (question.kind === 'order' ? 'fr' : 'en')}>{question.prompt}</h2>
          {question.kind === 'speaking' && <><Listen text={question.prompt} label="Écouter le modèle" title="Écouter le modèle" language={lesson.sourceUrl ? 'en-GB' : 'en-US'} />
            <p className="text-label-sm text-light-on-surface-variant">La dictée vérifie les mots entendus, pas l’accent. Corrige sa transcription si besoin.</p></>}
          {question.kind === 'choice' ? <fieldset aria-labelledby="lesson-prompt" disabled={Boolean(feedback)} className="grid w-full gap-sm">
            {question.options.map(option => <label key={option} lang="en" className={`flex min-h-[50px] cursor-pointer items-center gap-sm rounded-md border px-md py-sm text-body-lg ${answer === option ? 'border-primary bg-soft-blue text-primary' : 'border-line bg-light-surface-container-low hover:border-primary'}`}>
              <input type="radio" name="answer" className="shrink-0 border-line text-primary" checked={option === answer} onChange={() => setAnswer(option)} /> {option}
            </label>)}
          </fieldset> : question.kind === 'order' ? <div className="flex w-full flex-col gap-md">
            <div role="group" aria-label="Ta phrase" className="flex min-h-[65px] flex-wrap items-center gap-xs rounded-md border border-dashed border-line bg-light-surface-container-low p-sm">
              {selectedWords.length ? selectedWords.map(index => <button key={index} type="button" className={secondary} lang="en" disabled={Boolean(feedback)}
                onClick={() => setSelectedWords(previous => previous.filter(word => word !== index))}>{question.words[index]}</button>)
                : <p className="px-sm text-body-md text-light-on-surface-variant">Sélectionne les mots dans l’ordre.</p>}
            </div>
            <div role="group" aria-label="Mots à placer" className="flex flex-wrap gap-xs">
              {question.words.map((word, index) => <button key={index} type="button" className={secondary} lang="en" disabled={Boolean(feedback) || selectedWords.includes(index)}
                onClick={() => setSelectedWords(previous => [...previous, index])}>{word}</button>)}
            </div>
          </div> : question.kind === 'writing' || keyboard || !voiceAvailable ? <textarea lang="en" aria-label="Ta réponse en anglais" aria-describedby="lesson-prompt" value={answer} onChange={event => setAnswer(event.target.value)} readOnly={Boolean(feedback)}
            rows={3} maxLength={400} spellCheck={false} autoComplete="off" className="w-full resize-y rounded-md border border-line bg-light-surface-container-low p-md text-body-lg focus:border-primary focus:ring-0" />
            : <>
              {answer && <p className="text-body-lg"><span className="text-label-sm text-light-on-surface-variant">Ta transcription </span><span lang="en">{answer}</span></p>}
              {!feedback && <div className="flex flex-wrap gap-sm">
                <button className={secondary} type="button" disabled={listening} onClick={startMicrophone}><Icon name="mic" /> {listening ? 'Je t’écoute…' : answer ? 'Réessayer au micro' : 'Parler'}</button>
                <button className={secondary} type="button" onClick={switchToKeyboard}>{answer ? 'Corriger la transcription' : 'Répondre au clavier'}</button>
              </div>}
            </>}
          {voiceError && !feedback && <p role="status" className="text-body-md text-light-error">{voiceError}</p>}
          {lesson.sourceUrl && <a className="text-label-sm text-primary underline underline-offset-4" href={lesson.sourceUrl} target="_blank" rel="noopener noreferrer">Phrase d’origine · book2 / Goethe Verlag</a>}
        </section>
      </div>

      <footer className={`sticky bottom-0 border-t border-line ${feedback === 'correct' ? 'bg-mint' : feedback === 'incorrect' ? 'bg-soft-butter' : 'bg-light-surface'}`}>
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-sm px-md py-sm sm:px-lg sm:py-md">
          {feedback ? <div className="min-w-0 flex-1">
            <p ref={focusFeedback} tabIndex={-1} className="w-fit rounded-sm font-headline text-headline-sm">
              {feedback === 'correct' ? 'Bonne réponse !' : feedback === 'skipped' ? 'Oral passé' : 'À revoir'}
            </p>
            {feedback === 'incorrect' && <p lang="en" className="text-body-md font-semibold">{question.answers[0]}</p>}
            {feedback !== 'skipped' && <p className="text-body-md">{question.explanation}</p>}
          </div> : question.kind === 'speaking' && <button type="button" className="inline-flex min-h-11 items-center gap-xs rounded px-sm text-label-sm text-light-on-surface-variant hover:bg-soft-blue"
            onClick={() => {
              cancelVoice.current?.()
              cancelVoice.current = null
              setListening(false)
              setAttempt(previous => checkLessonAnswer(lesson, previous, null))
            }}>Passer l’oral</button>}
          <button type="submit" className={`${primary} ml-auto`} disabled={!feedback && !canVerify}>
            {feedback ? 'Continuer' : 'Vérifier'} <Icon name={feedback ? 'arrow_forward' : 'check'} />
          </button>
        </div>
      </footer>
    </form> : <section className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-md px-md py-xl text-center">
      <span className="flex h-20 w-20 items-center justify-center rounded-full bg-mint text-light-on-tertiary-container"><Icon name="check" size={40} /></span>
      <h1 tabIndex={-1} ref={focusHeading} className="rounded-sm font-headline text-display-lg-mobile">Leçon terminée</h1>
      <p className="text-body-lg text-light-on-surface-variant">{attempt.score} / {total} bonnes réponses du premier coup</p>
      <button type="button" className={primary} onClick={onContinue}>Continuer <Icon name="arrow_forward" /></button>
      <Link className="inline-flex min-h-11 items-center text-label-lg text-primary hover:underline" href={backHref}>Retour au parcours</Link>
    </section>}
  </div>
}
