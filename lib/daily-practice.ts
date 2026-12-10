import { localDate } from './profile.ts'

export const dailyGoalOptions = [10, 15, 20, 30, 45, 60] as const
export const defaultDailyGoal = 30

export type PracticeActivity = 'lesson' | 'oral'
export type PracticeSpan = { start: number; end: number; activity: PracticeActivity }
export type PracticeResult = {
  id: string
  kind: 'exercise' | 'lesson' | 'oral'
  completedAt: number
  passed?: boolean
  score?: number
  total?: number
}
type PracticeClock = { wall: number; monotonic: number }
export type DailyPractice = { goalMinutes: number; days: Record<string, PracticeSpan[]>; results: Record<string, PracticeResult[]> }

export function emptyDailyPractice(): DailyPractice {
  return { goalMinutes: defaultDailyGoal, days: {}, results: {} }
}

function isDailyGoal(value: unknown): value is (typeof dailyGoalOptions)[number] {
  return dailyGoalOptions.some(option => option === value)
}

export function withDailyGoal(practice: DailyPractice, minutes: number): DailyPractice {
  return isDailyGoal(minutes) && practice.goalMinutes !== minutes ? { ...practice, goalMinutes: minutes } : practice
}

export function isPracticeSpan(value: unknown): value is PracticeSpan {
  if (!value || typeof value !== 'object') return false
  const { start, end, activity } = value as Partial<PracticeSpan>
  return (activity === 'lesson' || activity === 'oral') && typeof start === 'number' && typeof end === 'number'
    && Number.isFinite(start) && Number.isFinite(end) && end > start
}

export function isPracticeResult(value: unknown): value is PracticeResult {
  if (!value || typeof value !== 'object') return false
  const { id, kind, completedAt, passed, score, total } = value as Partial<PracticeResult>
  return typeof id === 'string' && id.length > 0 && id.length <= 120
    && (kind === 'exercise' || kind === 'lesson' || kind === 'oral')
    && typeof completedAt === 'number' && Number.isFinite(completedAt) && completedAt > 0
    && (passed === undefined || typeof passed === 'boolean')
    && (score === undefined && total === undefined || Number.isInteger(score) && Number.isInteger(total)
      && typeof score === 'number' && typeof total === 'number' && total > 0 && score >= 0 && score <= total)
}

// Previously recorded spans keep their category when a second tab reports overlapping time.
function insertSpan(previous: PracticeSpan[], span: PracticeSpan): PracticeSpan[] {
  const additions: PracticeSpan[] = []
  let start = span.start
  for (const existing of previous) {
    if (existing.end <= start) continue
    if (existing.start >= span.end) break
    if (existing.start > start) additions.push({ ...span, start, end: existing.start })
    start = existing.end
    if (start >= span.end) break
  }
  if (start < span.end) additions.push({ ...span, start })
  if (!additions.length) return previous

  const merged: PracticeSpan[] = []
  for (const item of [...previous, ...additions].sort((a, b) => a.start - b.start)) {
    const last = merged.at(-1)
    if (last?.activity === item.activity && last.end === item.start) last.end = item.end
    else merged.push({ ...item })
  }
  return merged
}

export function readDailyPractice(raw: string | null): DailyPractice {
  const practice = emptyDailyPractice()
  try {
    const stored = JSON.parse(raw ?? 'null')
    if (!stored || typeof stored !== 'object') return practice
    if (isDailyGoal(stored.goalMinutes)) practice.goalMinutes = stored.goalMinutes
    if (stored.days && typeof stored.days === 'object') {
      for (const [day, spans] of Object.entries(stored.days)) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !Array.isArray(spans)) continue
        practice.days[day] = spans.filter(isPracticeSpan).reduce(insertSpan, [])
      }
    }
    if (stored.results && typeof stored.results === 'object') {
      for (const [day, results] of Object.entries(stored.results)) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !Array.isArray(results)) continue
        for (const result of results) {
          if (isPracticeResult(result) && localDate(new Date(result.completedAt)) === day) {
            practice.results[day] = [...(practice.results[day] ?? []).filter(item => item.id !== result.id || item.kind !== result.kind), result]
          }
        }
      }
    }
  } catch { /* Treat unavailable or malformed data as empty. */ }
  return practice
}

export function addPracticeResult(practice: DailyPractice, result: PracticeResult): DailyPractice {
  if (!isPracticeResult(result)) return practice
  const day = localDate(new Date(result.completedAt))
  const previous = practice.results[day] ?? []
  const existing = previous.find(item => item.id === result.id && item.kind === result.kind)
  if (existing && (existing.passed || !result.passed) && (existing.score ?? 0) >= (result.score ?? 0)) return practice
  return { ...practice, results: { ...practice.results, [day]: [...previous.filter(item => item !== existing), result] } }
}

export function addPracticeSpan(practice: DailyPractice, span: PracticeSpan): DailyPractice {
  if (!isPracticeSpan(span)) return practice
  const days = { ...practice.days }
  let start = span.start
  let changed = false
  while (start < span.end) {
    const date = new Date(start)
    const day = localDate(date)
    const midnight = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1).getTime()
    const end = Math.min(span.end, midnight)
    if (!(end > start)) break
    const previous = days[day] ?? []
    const next = insertSpan(previous, { ...span, start, end })
    if (next !== previous) {
      days[day] = next
      changed = true
    }
    start = end
  }
  return changed ? { ...practice, days } : practice
}

export function dailyPracticeTotals(practice: DailyPractice, date: Date) {
  const totals = { lesson: 0, oral: 0 }
  for (const { start, end, activity } of practice.days[localDate(date)] ?? []) totals[activity] += end - start
  return { lessonSeconds: totals.lesson / 1000, oralSeconds: totals.oral / 1000 }
}

export function dailyPracticeSummary(practice: DailyPractice, date: Date) {
  const { lessonSeconds, oralSeconds } = dailyPracticeTotals(practice, date)
  const results = practice.results[localDate(date)] ?? []
  const lessonCount = results.filter(result => result.kind === 'lesson').length
  const exerciseCount = results.filter(result => result.kind === 'exercise' && result.passed).length
  const oralCount = results.filter(result => result.kind === 'oral').length
  const passedCount = results.filter(result => result.passed).length
  const timeReached = lessonSeconds + oralSeconds >= practice.goalMinutes * 60
  return { goalMinutes: practice.goalMinutes, lessonSeconds, oralSeconds, lessonCount, exerciseCount, oralCount, passedCount,
    timeReached, reached: timeReached && passedCount > 0 && oralCount > 0 }
}

export function practiceSpanBetween(from: PracticeClock, to: PracticeClock, activity: PracticeActivity, activeUntil = Infinity): PracticeSpan | null {
  const elapsed = to.wall - from.wall
  const monotonicElapsed = to.monotonic - from.monotonic
  // A missed heartbeat or a disagreement between clocks can mean the page or device was suspended.
  if (elapsed <= 0 || elapsed > 2_500 || monotonicElapsed <= 0 || Math.abs(elapsed - monotonicElapsed) > 250) return null
  const end = activeUntil >= to.monotonic ? to.wall : from.wall + Math.min(elapsed, activeUntil - from.monotonic)
  return end > from.wall ? { start: from.wall, end, activity } : null
}
