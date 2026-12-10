import assert from 'node:assert/strict'
import test from 'node:test'
import {
  addPracticeResult, addPracticeSpan, dailyGoalOptions, dailyPracticeSummary, dailyPracticeTotals, emptyDailyPractice,
  practiceSpanBetween, readDailyPractice, withDailyGoal,
} from '../lib/daily-practice.ts'

test('practice crossing local midnight contributes to both days', () => {
  const midnight = new Date(2026, 11, 9)
  const boundary = midnight.getTime()
  let practice = addPracticeSpan(emptyDailyPractice(), { start: boundary - 2_500, end: boundary + 1_500, activity: 'lesson' })
  practice = addPracticeSpan(practice, { start: boundary + 1_500, end: boundary + 5_000, activity: 'oral' })
  assert.deepEqual(dailyPracticeTotals(practice, new Date(boundary - 1)), { lessonSeconds: 2.5, oralSeconds: 0 })
  assert.deepEqual(dailyPracticeTotals(practice, midnight), { lessonSeconds: 1.5, oralSeconds: 3.5 })
})

test('overlapping tabs contribute each moment once and preserve uncovered time', () => {
  const noon = new Date(2026, 11, 9, 12)
  const base = noon.getTime()
  let practice = addPracticeSpan(emptyDailyPractice(), { start: base + 2_000, end: base + 4_000, activity: 'lesson' })
  practice = addPracticeSpan(practice, { start: base, end: base + 6_000, activity: 'oral' })
  practice = addPracticeSpan(practice, { start: base + 5_000, end: base + 7_000, activity: 'oral' })
  const restored = readDailyPractice(JSON.stringify(practice))
  assert.deepEqual(dailyPracticeTotals(restored, noon), { lessonSeconds: 2, oralSeconds: 5 })
})

test('the 30-minute default accepts supported goals and survives storage reload', () => {
  assert.equal(emptyDailyPractice().goalMinutes, 30)
  for (const goal of dailyGoalOptions) {
    const practice = withDailyGoal(emptyDailyPractice(), goal)
    assert.equal(readDailyPractice(JSON.stringify(practice)).goalMinutes, goal)
    assert.equal(withDailyGoal(practice, 23).goalMinutes, goal)
  }
  assert.equal(readDailyPractice('{"goalMinutes":-5}').goalMinutes, 30)
  assert.equal(readDailyPractice('[').goalMinutes, 30)
})

test('a short sample uses elapsed time up to the lesson inactivity limit', () => {
  assert.deepEqual(
    practiceSpanBetween({ wall: 10_000, monotonic: 59_900 }, { wall: 11_000, monotonic: 60_900 }, 'lesson', 60_000),
    { start: 10_000, end: 10_100, activity: 'lesson' },
  )
  assert.equal(practiceSpanBetween({ wall: 11_000, monotonic: 60_900 }, { wall: 12_000, monotonic: 61_900 }, 'lesson', 60_000), null)
})

test('suspended clocks and wall-clock jumps do not generate practice time', () => {
  assert.equal(practiceSpanBetween({ wall: 10_000, monotonic: 1_000 }, { wall: 16_000, monotonic: 7_000 }, 'oral'), null)
  assert.equal(practiceSpanBetween({ wall: 10_000, monotonic: 1_000 }, { wall: 11_000, monotonic: 1_005 }, 'oral'), null)
  assert.equal(practiceSpanBetween({ wall: 10_000, monotonic: 1_000 }, { wall: 9_000, monotonic: 2_000 }, 'oral'), null)
})

test('daily goal requires active time, a passed result and a real oral exchange', () => {
  const today = new Date(2026, 11, 9, 12)
  const start = today.getTime()
  let practice = addPracticeSpan(emptyDailyPractice(), { start, end: start + 30 * 60_000, activity: 'lesson' })
  assert.equal(dailyPracticeSummary(practice, today).reached, false)
  practice = addPracticeResult(practice, { id: 'lesson-a', kind: 'lesson', completedAt: start, score: 3, total: 4, passed: true })
  assert.equal(dailyPracticeSummary(practice, today).reached, false)
  practice = addPracticeResult(practice, { id: 'oral-session', kind: 'oral', completedAt: start + 1_000 })
  assert.deepEqual(dailyPracticeSummary(practice, today), {
    goalMinutes: 30, lessonSeconds: 1800, oralSeconds: 0, lessonCount: 1, exerciseCount: 0,
    oralCount: 1, passedCount: 1, timeReached: true, reached: true,
  })
  assert.equal(dailyPracticeSummary(practice, new Date(2026, 11, 10, 12)).reached, false)
})

test('daily results survive reload and repeat attempts keep the best score once', () => {
  const today = new Date(2026, 11, 9, 12)
  const completedAt = today.getTime()
  let practice = addPracticeResult(emptyDailyPractice(), { id: 'book2-restaurant', kind: 'lesson', completedAt, score: 2, total: 4, passed: false })
  practice = addPracticeResult(practice, { id: 'book2-restaurant', kind: 'lesson', completedAt: completedAt + 1_000, score: 4, total: 4, passed: true })
  practice = addPracticeResult(practice, { id: 'book2-restaurant', kind: 'lesson', completedAt: completedAt + 2_000, score: 1, total: 4, passed: false })
  const restored = readDailyPractice(JSON.stringify(practice))
  assert.equal(restored.results['2026-12-09'].length, 1)
  assert.equal(restored.results['2026-12-09'][0].score, 4)
  assert.equal(dailyPracticeSummary(restored, today).passedCount, 1)
})
