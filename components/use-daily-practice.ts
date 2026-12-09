'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  addPracticeSpan, dailyPracticeTotals, defaultDailyGoal, emptyDailyPractice, practiceSpanBetween,
  readDailyPractice, withDailyGoal, type DailyPractice, type PracticeActivity,
} from '../lib/daily-practice'

const practiceKey = 'parle-daily-practice-v1'
const privateKey = 'parle-daily-practice-private-v1'
const lessonIdleMs = 60_000

function practiceClock() {
  return { wall: Date.now(), monotonic: performance.now() }
}

export function useDailyPractice({ enabled, persistent, activity }: {
  enabled: boolean
  persistent: boolean
  activity: PracticeActivity | null
}) {
  const practice = useRef(emptyDailyPractice())
  const storedRaw = useRef<string | null>(null)
  const sharedPersistence = useRef<boolean | null>(null)
  const wasPrivate = useRef(false)
  const clearedAt = useRef(0)
  const [summary, setSummary] = useState({ goalMinutes: defaultDailyGoal, lessonSeconds: 0, oralSeconds: 0 })

  const publish = useCallback(() => {
    const { goalMinutes } = practice.current
    const { lessonSeconds, oralSeconds } = dailyPracticeTotals(practice.current, new Date())
    setSummary(previous => previous.goalMinutes === goalMinutes && previous.lessonSeconds === lessonSeconds && previous.oralSeconds === oralSeconds
      ? previous : { goalMinutes, lessonSeconds, oralSeconds })
  }, [])

  const syncStorage = useCallback(() => {
    if (!enabled || !persistent) return false
    try {
      const saving = localStorage.getItem(privateKey) === null
      const raw = saving ? localStorage.getItem(practiceKey) : null
      const changedRetention = sharedPersistence.current !== null && saving !== sharedPersistence.current
      if (changedRetention || raw !== storedRaw.current) practice.current = readDailyPractice(raw)
      sharedPersistence.current = saving
      storedRaw.current = raw
      return saving
    } catch { return false }
  }, [enabled, persistent])

  const changePractice = useCallback((update: (previous: DailyPractice) => DailyPractice) => {
    const saving = syncStorage()
    const previous = practice.current
    practice.current = update(previous)
    if (saving && previous !== practice.current) {
      try {
        const raw = JSON.stringify(practice.current)
        localStorage.setItem(practiceKey, raw)
        storedRaw.current = raw
      } catch { /* Continue tracking in memory if storage is unavailable or full. */ }
    }
    publish()
  }, [publish, syncStorage])

  const setGoalMinutes = useCallback((minutes: number) => {
    changePractice(previous => withDailyGoal(previous, minutes))
  }, [changePractice])

  const resetPractice = useCallback((keepPrivate: boolean) => {
    practice.current = emptyDailyPractice()
    clearedAt.current = performance.now()
    try {
      localStorage.removeItem(practiceKey)
      if (!keepPrivate) localStorage.removeItem(privateKey)
      storedRaw.current = null
    } catch { /* The in-memory record can still be cleared. */ }
    publish()
  }, [publish])

  const clearPractice = useCallback(() => resetPractice(false), [resetPractice])

  useEffect(() => {
    if (!enabled) return
    if (!persistent) {
      // The marker contains no practice data. Open tabs consult it before writing progress.
      try { localStorage.setItem(privateKey, '1') } catch { /* Keep this tab private in memory. */ }
      resetPractice(true)
      sharedPersistence.current = false
      wasPrivate.current = true
    } else if (wasPrivate.current) {
      try { localStorage.removeItem(privateKey) } catch { /* Keep tracking in memory. */ }
      wasPrivate.current = false
    }
    syncStorage()
    publish()

    function onStorage(event: StorageEvent) {
      if (event.key !== null && event.key !== practiceKey && event.key !== privateKey) return
      if (event.key === privateKey || event.newValue === null) clearedAt.current = performance.now()
      syncStorage()
      publish()
    }

    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [enabled, persistent, publish, resetPractice, syncStorage])

  useEffect(() => {
    if (!enabled) return
    let suspended = false
    let lessonActiveUntil = performance.now() + lessonIdleMs
    let sampleStart: ReturnType<typeof practiceClock> | null = null

    const foreground = () => !suspended && document.visibilityState === 'visible' && document.hasFocus()

    function sample(now = practiceClock()) {
      const previous = sampleStart
      const active = Boolean(activity) && foreground()
      sampleStart = active ? now : null
      const span = previous && previous.monotonic >= clearedAt.current && activity && active
        ? practiceSpanBetween(previous, now, activity, activity === 'lesson' ? lessonActiveUntil : Infinity)
        : null
      if (span) changePractice(practice => addPracticeSpan(practice, span))
      else publish()
    }

    function pause() { sampleStart = null }

    function resume() {
      if (!sampleStart && activity && foreground()) sampleStart = practiceClock()
      publish()
    }

    function onVisibilityChange() {
      if (document.visibilityState === 'visible') resume()
      else pause()
    }

    function onSuspend() {
      suspended = true
      pause()
    }

    function onResume() {
      suspended = false
      resume()
    }

    function engage(event: Event) {
      if (!event.isTrusted || !foreground()) return
      const now = practiceClock()
      if (now.monotonic > lessonActiveUntil || !sampleStart) sample(now)
      lessonActiveUntil = now.monotonic + lessonIdleMs
    }

    resume()
    const timer = window.setInterval(() => sample(), 1_000)
    const engagementEvents = ['pointerdown', 'keydown', 'input', 'scroll']
    if (activity === 'lesson') {
      for (const event of engagementEvents) document.addEventListener(event, engage, { capture: true, passive: true })
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    document.addEventListener('freeze', onSuspend)
    document.addEventListener('resume', onResume)
    window.addEventListener('blur', pause)
    window.addEventListener('focus', resume)
    window.addEventListener('pagehide', onSuspend)
    window.addEventListener('pageshow', onResume)

    return () => {
      window.clearInterval(timer)
      if (activity) sample()
      for (const event of engagementEvents) document.removeEventListener(event, engage, true)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      document.removeEventListener('freeze', onSuspend)
      document.removeEventListener('resume', onResume)
      window.removeEventListener('blur', pause)
      window.removeEventListener('focus', resume)
      window.removeEventListener('pagehide', onSuspend)
      window.removeEventListener('pageshow', onResume)
    }
  }, [enabled, activity, changePractice, publish])

  return { ...summary, setGoalMinutes, clearPractice }
}
