import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve, sep } from 'node:path'
import test from 'node:test'
import { dailyPracticeTotals, emptyDailyPractice } from '../lib/daily-practice.ts'
import { createLocalStore } from '../lib/local-store.ts'
import { emptyProfile } from '../lib/profile.ts'

test('SQLite migrates existing browser data once and keeps it across restarts', () => {
  const directory = mkdtempSync(join(tmpdir(), 'parle-sqlite-'))
  const file = join(directory, 'parle.sqlite')
  const legacyProfile = { ...emptyProfile(), level: 'B1' as const, completed: ['B1-welcome'] }
  const legacyPractice = { ...emptyDailyPractice(), goalMinutes: 45 }
  const first = createLocalStore(file)
  try {
    assert.equal(first.snapshot().initialized, false)
    assert.equal(first.bootstrap(JSON.stringify(legacyProfile), JSON.stringify(legacyPractice)).profile.level, 'B1')
    assert.equal(readFileSync(file).subarray(0, 16).toString(), 'SQLite format 3\0')
  } finally { first.close() }

  const reopened = createLocalStore(file)
  try {
    assert.equal(reopened.snapshot().profile.level, 'B1')
    assert.deepEqual(reopened.snapshot().profile.completed, ['B1-welcome'])
    assert.equal(reopened.snapshot().practice.goalMinutes, 45)
    assert.equal(reopened.bootstrap(JSON.stringify(emptyProfile()), null).profile.level, 'B1')
    reopened.erase()
    assert.equal(reopened.snapshot().profile.level, null)
    assert.equal(reopened.bootstrap(JSON.stringify(legacyProfile), JSON.stringify(legacyPractice)).profile.level, null)
  } finally {
    reopened.close()
    assert.ok(resolve(directory).startsWith(resolve(tmpdir()) + sep))
    rmSync(directory, { recursive: true, force: true })
  }
})

test('SQLite merges practice from two connections and honors level-only privacy', () => {
  const directory = mkdtempSync(join(tmpdir(), 'parle-sqlite-'))
  const file = join(directory, 'parle.sqlite')
  const first = createLocalStore(file)
  const second = createLocalStore(file)
  try {
    first.bootstrap(JSON.stringify({ ...emptyProfile(), level: 'A1' }), null)
    const start = new Date(2026, 11, 9, 10).getTime()
    first.updatePractice({ type: 'span', span: { start, end: start + 2_000, activity: 'lesson' } })
    second.updatePractice({ type: 'span', span: { start: start + 1_000, end: start + 3_000, activity: 'oral' } })
    second.updatePractice({ type: 'goal', minutes: 15 })
    second.updatePractice({ type: 'result', result: { id: 'book2-boissons', kind: 'lesson', completedAt: start, score: 4, total: 4, passed: true } })
    assert.deepEqual(dailyPracticeTotals(first.snapshot().practice, new Date(start)), { lessonSeconds: 2, oralSeconds: 1 })
    assert.equal(first.snapshot().practice.goalMinutes, 15)
    assert.equal(first.snapshot().practice.results['2026-12-09'][0].id, 'book2-boissons')

    first.saveProfile({ ...first.snapshot().profile, retention: 'level', completed: ['private-result'] })
    assert.deepEqual(second.snapshot().profile.completed, [])
    assert.deepEqual(second.snapshot().practice, emptyDailyPractice())
    second.updatePractice({ type: 'span', span: { start, end: start + 1_000, activity: 'lesson' } })
    assert.deepEqual(first.snapshot().practice, emptyDailyPractice())
  } finally {
    first.close()
    second.close()
    assert.ok(resolve(directory).startsWith(resolve(tmpdir()) + sep))
    rmSync(directory, { recursive: true, force: true })
  }
})
