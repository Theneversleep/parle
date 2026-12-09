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
  const { goalMinutes, lessonSeconds, oralSeconds, setGoalMinutes } = dailyPractice
  const total = lessonSeconds + oralSeconds
  const target = goalMinutes * 60
  const reached = total >= target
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
      <div className={`h-full rounded-full ${reached ? 'bg-light-tertiary' : 'bg-primary'}`} style={{ width: `${Math.min(100, total / target * 100)}%` }} />
    </div>
    {reached && <p className="flex items-center gap-xs text-label-sm text-light-tertiary"><Icon name="check_circle" /> Objectif atteint</p>}
    <dl className="grid gap-xs text-label-sm text-light-on-surface-variant">
      <div className="flex items-center justify-between gap-sm"><dt>Leçons et révisions</dt><dd className="tabular-nums">{practiceDuration(lessonSeconds)}</dd></div>
      <div className="flex items-center justify-between gap-sm"><dt>Atelier oral</dt><dd className="tabular-nums">{practiceDuration(oralSeconds)}</dd></div>
    </dl>
  </section>
}
