'use client'

import { dailyGoalOptions } from '../lib/daily-practice'
import { Icon, sheet } from './ui'
import { useWorkspace } from './workspace'

function practiceDuration(seconds: number) {
  const whole = Math.floor(seconds)
  const minutes = Math.floor(whole / 60)
  const remainder = whole % 60
  if (!whole) return '0 min'
  if (!minutes) return `${remainder} s`
  return remainder ? `${minutes} min ${remainder} s` : `${minutes} min`
}

export function DailyPracticeCard() {
  const { dailyPractice } = useWorkspace()
  const { goalMinutes, lessonSeconds, oralSeconds, lessonCount, exerciseCount, oralCount, passedCount, timeReached, reached, setGoalMinutes } = dailyPractice
  const total = lessonSeconds + oralSeconds
  const target = goalMinutes * 60
  const steps = Number(timeReached) + Number(passedCount > 0) + Number(oralCount > 0)
  return <section className={`${sheet} flex flex-col gap-sm`} aria-label="Objectif quotidien">
    <div className="flex flex-wrap items-center justify-between gap-xs">
      <h2 className="flex items-center gap-xs font-headline text-headline-sm"><Icon name="timer" className="text-primary" /> Aujourd’hui</h2>
      <select aria-label="Durée de l’objectif quotidien" value={goalMinutes} onChange={event => setGoalMinutes(Number(event.target.value))}
        className="min-h-11 rounded-full border-line bg-light-surface pl-sm pr-xl text-label-sm text-light-on-surface">
        {dailyGoalOptions.map(minutes => <option key={minutes} value={minutes}>{minutes} min</option>)}
      </select>
    </div>
    <p className="text-title-sm tabular-nums">{practiceDuration(total)} / {goalMinutes} min</p>
    <div role="progressbar" aria-label="Temps d’apprentissage aujourd’hui"
      aria-valuenow={Math.min(total, target)} aria-valuemax={target} aria-valuetext={`${practiceDuration(total)} sur ${goalMinutes} minutes`}
      className="h-2 overflow-hidden rounded-full bg-line">
      <div className={`h-full rounded-full ${timeReached ? 'bg-light-tertiary' : 'bg-primary'}`} style={{ width: `${Math.min(100, total / target * 100)}%` }} />
    </div>
    <p className={`text-label-sm ${reached ? 'text-light-tertiary' : 'text-light-on-surface-variant'}`} role="status">
      {reached ? 'Objectif atteint : du temps et de vrais résultats' : `${steps} étape${steps > 1 ? 's' : ''} sur 3 pour atteindre l’objectif`}
    </p>
    <ul className="flex flex-col gap-xs text-body-md">
      <li className="flex items-start gap-xs"><Icon name={timeReached ? 'check_circle' : 'radio_button_unchecked'} className={timeReached ? 'text-light-tertiary' : 'text-primary'} /> {goalMinutes} min de pratique active</li>
      <li className="flex items-start gap-xs"><Icon name={passedCount ? 'check_circle' : 'radio_button_unchecked'} className={passedCount ? 'text-light-tertiary' : 'text-primary'} /> Une leçon ou un exercice réussi</li>
      <li className="flex items-start gap-xs"><Icon name={oralCount ? 'check_circle' : 'radio_button_unchecked'} className={oralCount ? 'text-light-tertiary' : 'text-primary'} /> Un échange oral de 3 réponses avec le coach</li>
    </ul>
    <dl className="grid gap-xs text-label-sm text-light-on-surface-variant">
      <div className="flex items-center justify-between gap-sm"><dt>Leçons et révisions</dt><dd className="tabular-nums">{practiceDuration(lessonSeconds)}</dd></div>
      <div className="flex items-center justify-between gap-sm"><dt>Atelier oral</dt><dd className="tabular-nums">{practiceDuration(oralSeconds)}</dd></div>
      <div className="flex items-center justify-between gap-sm"><dt>Leçons terminées</dt><dd className="tabular-nums">{lessonCount}</dd></div>
      <div className="flex items-center justify-between gap-sm"><dt>Exercices réussis</dt><dd className="tabular-nums">{exerciseCount}</dd></div>
      <div className="flex items-center justify-between gap-sm"><dt>Échanges oraux</dt><dd className="tabular-nums">{oralCount}</dd></div>
    </dl>
  </section>
}
