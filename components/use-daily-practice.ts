'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  addPracticeResult, addPracticeSpan, dailyPracticeSummary, emptyDailyPractice, practiceSpanBetween,
  readDailyPractice, withDailyGoal, type DailyPractice, type PracticeActivity, type PracticeResult,
} from '../lib/daily-practice'
import { changeLocalPractice, practiceKey, privateKey, queueLocalWrite } from '../lib/local-data-client'
import type { PracticeUpdate } from '../lib/local-store'

const lessonIdleMs = 60_000

function practiceClock() {
  return { wall: Date.now(), monotonic: performance.now() }
}

export function useDailyPractice({ enabled, persistent, activity, initialPractice, onStorageError }: {
  enabled: boolean
  persistent: boolean
  activity: PracticeActivity | null
  initialPractice: DailyPractice | null
  onStorageError: (failed: boolean) => void
}) {
  const practice = useRef(emptyDailyPractice())
  const storedRaw = useRef<string | null>(null)
  const sharedPersistence = useRef<boolean | null>(null)
  const wasPrivate = useRef(false)
  const clearedAt = useRef(0)
  const [summary, setSummary] = useState(() => dailyPracticeSummary(emptyDailyPractice(), new Date()))

  const publish = useCallback(() => {
    const next = dailyPracticeSummary(practice.current, new Date())
    setSummary(previous => Object.keys(next).every(key => previous[key as keyof typeof next] === next[key as keyof typeof next])
      ? previous : next)
  }, [])

  useEffect(() => {
    if (!initialPractice) return
    practice.current = initialPractice
    storedRaw.current = JSON.stringify(initialPractice)
    publish()
  }, [initialPractice, publish])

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
    } catch {
      // SQLite remains available even when the browser blocks localStorage.
      sharedPersistence.current = true
      return true
    }
  }, [enabled, persistent])

  const changePractice = useCallback((update: (previous: DailyPractice) => DailyPractice, change: PracticeUpdate) => {
    const saving = syncStorage()
    const previous = practice.current
    practice.current = update(previous)
    if (saving && previous !== practice.current) {
      try {
        const raw = JSON.stringify(practice.current)
        localStorage.setItem(practiceKey, raw)
        storedRaw.current = raw
      } catch { /* SQLite still receives the change. */ }
      void queueLocalWrite(() => changeLocalPractice(change)).catch(() => onStorageError(true))
    }
    publish()
  }, [onStorageError, publish, syncStorage])

  const setGoalMinutes = useCallback((minutes: number) => {
    changePractice(previous => withDailyGoal(previous, minutes), { type: 'goal', minutes })
  }, [changePractice])

  const recordResult = useCallback((result: PracticeResult) => {
    changePractice(previous => addPracticeResult(previous, result), { type: 'result', result })
  }, [changePractice])

  const resetPractice = useCallback((keepPrivate: boolean) => {
    practice.current = emptyDailyPractice()
    clearedAt.current = performance.now()
    try {
      localStorage.removeItem(practiceKey)
      if (!keepPrivate) localStorage.removeItem(privateKey)
      storedRaw.current = null
    } catch { /* The in-memory record can still be cleared. */ }
    void queueLocalWrite(() => changeLocalPractice({ type: 'reset' })).catch(() => onStorageError(true))
    publish()
  }, [onStorageError, publish])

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
      if (span) changePractice(practice => addPracticeSpan(practice, span), { type: 'span', span })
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

  return { ...summary, setGoalMinutes, recordResult, clearPractice }
}
