import test from 'node:test'
import assert from 'node:assert/strict'
import { activityFromPath, assessmentById, assessmentIsAvailable, levelFromSlug, workshopHref } from '../lib/learning-routes.ts'

test('activity links restore the chosen scenario and level and reject a mismatched lesson', () => {
  const match = activityFromPath('/atelier/b2/client-call')
  assert.equal(match?.activity.id, 'client-call')
  assert.equal(match?.level, 'B2')
  assert.equal(activityFromPath('/atelier/a1/nuanced-disagreement'), null)
  assert.equal(activityFromPath('/atelier/b2/does-not-exist'), null)
  const lesson = activityFromPath('/parcours/a1/lecons/introductions')
  assert.equal(lesson?.activity.kind, 'lesson')
  if (lesson) assert.equal(workshopHref(lesson.activity, lesson.level), '/parcours/a1/lecons/introductions')
  assert.equal(activityFromPath('/parcours/a1/lecons/restaurant'), null)
  assert.equal(levelFromSlug('c2'), null)
})

test('direct exercise links permit practice while a future checkpoint remains locked', () => {
  const futureQuiz = assessmentById('A2-checkpoint')
  const futureWriting = assessmentById('A2-writing')
  assert.ok(futureQuiz && futureWriting)
  assert.equal(assessmentIsAvailable(futureQuiz, 'A1'), false)
  assert.equal(assessmentIsAvailable(futureQuiz, 'A2'), true)
  assert.equal(assessmentIsAvailable(futureWriting, 'A1'), true)
  assert.equal(assessmentById('anything-else'), null)
})
