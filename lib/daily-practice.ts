import { localDate } from './profile.ts'

export const dailyGoalOptions = [10, 15, 20, 30, 45, 60] as const
export const defaultDailyGoal = 30

export type PracticeActivity = 'lesson' | 'oral'
export type PracticeSpan = { start: number; end: number; activity: PracticeActivity }
type PracticeClock = { wall: number; monotonic: number }
export type DailyPractice = { goalMinutes: number; days: Record<string, PracticeSpan[]> }

export function emptyDailyPractice(): DailyPractice {
  return { goalMinutes: defaultDailyGoal, days: {} }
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
    if (!stored.days || typeof stored.days !== 'object') return practice
    for (const [day, spans] of Object.entries(stored.days)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !Array.isArray(spans)) continue
      practice.days[day] = spans.filter(isPracticeSpan).reduce(insertSpan, [])
    }
  } catch { /* Treat unavailable or malformed data as empty. */ }
  return practice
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

export function practiceSpanBetween(from: PracticeClock, to: PracticeClock, activity: PracticeActivity, activeUntil = Infinity): PracticeSpan | null {
  const elapsed = to.wall - from.wall
  const monotonicElapsed = to.monotonic - from.monotonic
  // A missed heartbeat or a disagreement between clocks can mean the page or device was suspended.
  if (elapsed <= 0 || elapsed > 2_500 || monotonicElapsed <= 0 || Math.abs(elapsed - monotonicElapsed) > 250) return null
  const end = activeUntil >= to.monotonic ? to.wall : from.wall + Math.min(elapsed, activeUntil - from.monotonic)
  return end > from.wall ? { start: from.wall, end, activity } : null
}
