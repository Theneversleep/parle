'use client'

import { useEffect, useRef, useState } from 'react'
import { listenOnce, speakPhrase } from '../lib/browser-speech'
import { lessonsForLevel, type Level } from '../lib/catalog'
import { responseError } from '../lib/realtime'
import { LevelPicker } from './level-picker'
import { field, Icon, Listen, note, Page, PageHeader, primary, secondary, sheet } from './ui'

type Word = { Word: string; PronunciationAssessment?: { AccuracyScore: number; ErrorType?: string } }
type Scores = { accuracy: number; fluency: number; words: Word[] }

function recognizedWords(phrase: string, transcript: string) {
  const words = (value: string): string[] => value.toLowerCase().replace(/’/g, "'").match(/[a-z]+(?:'[a-z]+)*/g) ?? []
  const heard = words(transcript)
  let position = 0
  return words(phrase).map(word => {
    const match = heard.indexOf(word, position)
    if (match >= 0) position = match + 1
    return { word, recognized: match >= 0 }
  })
}

export function Pronunciation({ enabled, browserVoice, first, level, onLevelChange }: {
  enabled: boolean
  browserVoice: boolean
  first: string | null
  level: Level
  onLevelChange: (level: Level) => void
}) {
  const lessons = lessonsForLevel(level)
  const [selected, setSelected] = useState(() => lessons.find(lesson => lesson.id === first)?.id ?? lessons[0].id)
  const [stage, setStage] = useState<'idle' | 'loading' | 'listening'>('idle')
  const [error, setError] = useState<string | null>(null)
  const [scores, setScores] = useState<Scores | null>(null)
  const [transcript, setTranscript] = useState('')
  const cleanup = useRef<(() => void) | null>(null)
  const alive = useRef(true)
  const attempt = useRef(0)
  const phrase = (lessons.find(lesson => lesson.id === selected) ?? lessons[0]).pronunciation
  useEffect(() => {
    alive.current = true
    const release = () => { cleanup.current?.(); window.speechSynthesis?.cancel() }
    window.addEventListener('pagehide', release)
    return () => { alive.current = false; release(); window.removeEventListener('pagehide', release) }
  }, [])

  async function assess() {
    if ((!enabled && !browserVoice) || stage !== 'idle') return
    setError(null)
    setScores(null)
    setTranscript('')
    setStage('loading')
    if (browserVoice) {
      const failed = (message: string) => {
        cleanup.current = null
        setStage('idle')
        setError(message)
      }
      try {
        window.speechSynthesis?.cancel()
        cleanup.current = listenOnce({
          start: () => setStage('listening'),
          recognized: text => {
            cleanup.current = null
            setTranscript(text)
            setStage('idle')
          },
          error: failed,
        })
      } catch (issue) { failed(issue instanceof Error ? issue.message : 'Impossible d’activer le micro.') }
      return
    }
    const run = ++attempt.current
    const request = new AbortController()
    let stream: MediaStream | null = null
    let closeRecognizer: (() => void) | undefined
    let timer: number | undefined
    cleanup.current = () => {
      request.abort()
      stream?.getTracks().forEach(track => track.stop())
      closeRecognizer?.()
      window.clearTimeout(timer)
    }
    const current = () => alive.current && run === attempt.current && !request.signal.aborted
    const finish = (result: Scores | null, message?: string) => {
      if (!current()) return
      cleanup.current?.()
      cleanup.current = null
      setStage('idle')
      setScores(result)
      if (message) setError(message)
    }
    try {
      window.speechSynthesis?.cancel()
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('Ce navigateur ne permet pas l’accès au micro.')
      const mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true } })
      if (!current()) { mic.getTracks().forEach(track => track.stop()); return }
      stream = mic
      const [sdk, response] = await Promise.all([
        import('microsoft-cognitiveservices-speech-sdk'),
        fetch('/api/pronunciation-token', { method: 'POST', signal: request.signal }),
      ])
      if (!response.ok) throw new Error(await responseError(response, 'Azure Speech est indisponible.'))
      const { token, region } = await response.json()
      if (!current()) return
      const config = sdk.SpeechConfig.fromAuthorizationToken(token, region)
      config.speechRecognitionLanguage = 'en-US'
      const audioConfig = sdk.AudioConfig.fromStreamInput(mic)
      const recognizer = new sdk.SpeechRecognizer(config, audioConfig)
      closeRecognizer = () => { recognizer.close(); audioConfig.close() }
      new sdk.PronunciationAssessmentConfig(
        phrase, sdk.PronunciationAssessmentGradingSystem.HundredMark,
        sdk.PronunciationAssessmentGranularity.Word, true,
      ).applyTo(recognizer)
      setStage('listening')
      timer = window.setTimeout(() => finish(null, 'Je n’ai pas entendu la phrase. Tu peux réessayer.'), 15_000)
      recognizer.recognizeOnceAsync(result => {
        if (!current()) return
        if (result.reason !== sdk.ResultReason.RecognizedSpeech) {
          finish(null, result.reason === sdk.ResultReason.Canceled
            ? 'L’évaluation est indisponible pour le moment. Réessaie dans un instant.'
            : 'Je n’ai pas entendu la phrase. Tu peux réessayer.')
          return
        }
        try {
          const grade = sdk.PronunciationAssessmentResult.fromResult(result)
          const data = JSON.parse(result.properties.getProperty(sdk.PropertyId.SpeechServiceResponse_JsonResult))
          if (!Number.isFinite(grade.accuracyScore) || !Array.isArray(data.NBest?.[0]?.Words)) {
            finish(null, 'Le résultat est incomplet. Tu peux réessayer.')
            return
          }
          finish({ accuracy: Math.round(grade.accuracyScore), fluency: Math.round(grade.fluencyScore), words: data.NBest[0].Words })
        } catch { finish(null, 'Le résultat est incomplet. Tu peux réessayer.') }
      }, () => finish(null, 'L’évaluation a échoué. Tu peux réessayer.'))
    } catch (issue) {
      finish(null, issue instanceof DOMException && issue.name === 'NotAllowedError'
        ? 'L’accès au micro a été refusé. Tu peux toujours écouter la phrase.'
        : issue instanceof Error ? issue.message : 'Impossible d’évaluer la prononciation.')
    }
  }

  const currentIndex = lessons.findIndex(lesson => lesson.id === selected)
  const matches = transcript ? recognizedWords(phrase, transcript) : []
  return <Page narrow>
    <PageHeader overline={`Prononciation · Niveau ${level} · ${currentIndex + 1}/${lessons.length}`} title="Écouter et répéter"
      action={<span className="inline-flex items-center gap-xs rounded-full bg-mint px-md py-xs text-label-sm text-light-on-tertiary-container"><Icon name="mic" size={16} /> À toi</span>} />
    <div className="flex flex-col gap-md">
      <LevelPicker value={level} onChange={onLevelChange} disabled={stage !== 'idle'} />
      <label className="inline-flex flex-wrap items-center gap-sm text-label-sm text-light-on-surface-variant">
        Phrase de la leçon <select value={selected} className={`${field} text-body-md`} disabled={stage !== 'idle'} onChange={event => { setSelected(event.target.value); setScores(null); setTranscript(''); setError(null) }}>
          {lessons.map(lesson => <option key={lesson.id} value={lesson.id}>{lesson.title}</option>)}
        </select>
      </label>
    </div>
    <section aria-label="Phrase modèle" className={`${sheet} flex flex-col gap-md lg:p-xl`}>
      <div className="flex flex-wrap items-center justify-between gap-sm">
        <span className="rounded-full bg-soft-blue px-md py-xs text-label-sm text-primary">Modèle du coach</span>
        <Listen text={phrase} title="Écouter au rythme normal" label="Écouter (normal)" />
      </div>
      <p className="font-headline text-display-lg-mobile lg:text-display-lg" lang="en">{phrase}</p>
      <div className="flex flex-wrap items-center gap-sm">
        <button className={primary} disabled={(!enabled && !browserVoice) || stage !== 'idle'} onClick={() => void assess()}>
          <Icon name={scores || transcript ? 'replay' : 'mic'} /> {stage === 'loading' ? 'Connexion…' : stage === 'listening' ? 'Parle maintenant' : scores || transcript ? 'Réessayer' : 'Répéter à voix haute'}
        </button>
        <button className={secondary} disabled={stage !== 'idle'} onClick={() => {
          if (!speakPhrase(phrase, 0.7)) setError('La lecture audio n’est pas disponible sur ce navigateur.')
        }}>Écouter lentement</button>
      </div>
    </section>
    {!enabled && !browserVoice && <p className={note}><Icon name="graphic_eq" /> Ouvre l’atelier dans Chrome pour obtenir un retour sur les mots reconnus.</p>}
    {error && <p className={note} role="status">{error}</p>}
    {scores && <section aria-label="Retour détaillé" className={`${sheet} flex flex-col gap-lg`} aria-live="polite">
      <div className="flex items-center justify-between gap-sm border-b border-line pb-md">
        <div className="flex flex-col gap-xs"><span className="text-label-sm text-light-on-surface-variant">Retour sur la phrase</span><h2 className="font-headline text-headline-sm text-primary">Précision et fluidité</h2></div>
        <span className="rounded-full bg-mint px-md py-xs text-title-md text-light-on-tertiary-container">{scores.accuracy} %</span>
      </div>
      <ul className="flex flex-wrap gap-sm" aria-label="Analyse mot par mot">{scores.words.map((word, index) => {
        const grade = word.PronunciationAssessment
        const review = grade && (grade.AccuracyScore < 75 || grade.ErrorType && grade.ErrorType !== 'None')
        return <li key={index} className={`flex flex-col gap-xs rounded-md px-md py-sm ${review ? 'bg-soft-butter text-light-on-warning-container' : 'bg-mint text-light-on-tertiary-container'}`}><span lang="en" className="text-title-md">{word.Word}</span><small className="text-label-sm">{review ? 'À retravailler' : 'Net'}</small></li>
      })}</ul>
      <p className="text-body-md text-light-on-surface-variant">{Number.isFinite(scores.fluency) && <>Fluidité : {scores.fluency}/100. </>}Réécoute la phrase, puis répète les mots à retravailler.</p>
    </section>}
    {transcript && <section aria-label="Mots reconnus" className={`${sheet} flex flex-col gap-lg`} aria-live="polite">
      <div className="flex items-center justify-between gap-sm border-b border-line pb-md">
        <div className="flex flex-col gap-xs"><span className="text-label-sm text-light-on-surface-variant">Retour sur la phrase</span><h2 className="font-headline text-headline-sm text-primary">Mots reconnus</h2></div>
        <span className="rounded-full bg-mint px-md py-xs text-title-md text-light-on-tertiary-container">{matches.filter(match => match.recognized).length}/{matches.length}</span>
      </div>
      <ul className="flex flex-wrap gap-sm">{matches.map(({ word, recognized }, index) =>
        <li key={index} className={`flex flex-col gap-xs rounded-md px-md py-sm ${recognized ? 'bg-mint text-light-on-tertiary-container' : 'bg-soft-butter text-light-on-warning-container'}`}><span lang="en" className="text-title-md">{word}</span><small className="text-label-sm">{recognized ? 'Entendu' : 'À répéter'}</small></li>
      )}</ul>
      <p className="text-body-md text-light-on-surface-variant">La dictée a entendu « <span lang="en">{transcript}</span> ».</p>
    </section>}
  </Page>
}
