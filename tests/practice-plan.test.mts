import test from 'node:test'
import assert from 'node:assert/strict'
import { levels } from '../lib/catalog.ts'
import { courseLessons, courseUnits, startLesson, checkLessonAnswer, continueLesson, lessonQuestion } from '../lib/course.ts'
import { levelAssessments } from '../lib/curriculum.ts'
import { practiceStepHref } from '../lib/learning-routes.ts'
import { bilanIsAvailable, lessonIsAvailable, nextPractice, practicePlan } from '../lib/practice-plan.ts'
import { productionForLevel } from '../lib/cefr.ts'
import { emptyProfile, readProfile, recordAssessment, recordProduction } from '../lib/profile.ts'

test('every level opens one short lesson and unlocks the rest in order', () => {
  for (const level of levels) {
    const [first, second, review] = courseLessons[level]
    const units = courseUnits[level]
    let profile = { ...emptyProfile(), level }
    assert.equal(units.length, 5)
    assert.deepEqual(units.flatMap(unit => unit.lessons), courseLessons[level])
    assert.equal(new Set(courseLessons[level].map(lesson => lesson.slug)).size, 15)
    assert.equal(new Set(units.map(unit => unit.slug)).size, 5)
    for (const unit of units) {
      assert.equal(unit.lessons.length, 3)
      assert.deepEqual(unit.lessons.map(lesson => lesson.review), [false, false, true])
      for (const lesson of unit.lessons) {
        assert.equal(lesson.unitSlug, unit.slug)
        assert.ok(lesson.questions.length >= 4 && lesson.questions.length <= 6)
        assert.ok(lesson.questions.some(question => question.stimulus?.mode === 'listen'))
        assert.ok(lesson.questions.some(question => question.kind === 'writing'))
        assert.ok(lesson.questions.some(question => question.kind === 'speaking'))
      }
    }
    assert.ok(first.questions.some(question => question.stimulus?.mode === 'listen'))
    assert.ok(first.questions.some(question => question.kind === 'writing'))
    assert.ok(first.questions.some(question => question.kind === 'speaking'))
    assert.equal(nextPractice(profile, level).id, first.id)
    assert.equal(practiceStepHref(first, level), `/apprendre/${level.toLowerCase()}/decouvrir`)
    assert.equal(lessonIsAvailable(profile, second, level), false)
    assert.equal(bilanIsAvailable(profile, level, level), false)
    assert.equal(review.slug, 'reviser')
    for (const lesson of courseLessons[level]) {
      assert.equal(nextPractice(profile, level).id, lesson.id)
      assert.equal(practicePlan(profile, level).currentUnit.slug, lesson.unitSlug)
      assert.equal(lessonIsAvailable(profile, lesson, level), true)
      profile = { ...readProfile(JSON.stringify(recordAssessment(profile, lesson, lesson.questions.length))), level }
    }
    assert.equal(nextPractice(profile, level).kind, 'bilan')
    assert.equal(bilanIsAvailable(profile, level, level), true)
    assert.equal(lessonIsAvailable(profile, first, level), true)
  }
  assert.equal(lessonIsAvailable(emptyProfile(), courseLessons.C1[0], 'A1'), false)
})

test('the first unit keeps its saved scores and a started checkpoint stays accessible', () => {
  let profile = { ...emptyProfile(), level: 'A2' as const }
  for (const lesson of courseLessons.A2.slice(0, 3)) {
    profile = { ...recordAssessment(profile, lesson, 2), level: 'A2' }
  }
  assert.equal(nextPractice(profile, 'A2').id, courseUnits.A2[1].lessons[0].id)
  assert.equal(lessonIsAvailable(profile, courseUnits.A2[2].lessons[0], 'A2'), false)
  assert.equal(bilanIsAvailable(profile, 'A2', 'A2'), false)
  const withCheckpoint = recordAssessment(profile, levelAssessments.A2.checkpoint, 4)
  assert.equal(bilanIsAvailable(withCheckpoint, 'A2', 'A2'), true)
  assert.equal(bilanIsAvailable(withCheckpoint, 'A2', 'A1'), false)
})

test('learners who finished the old practice activities begin with the mixed review', () => {
  const { multipleChoice, writing } = levelAssessments.A2
  const profile = recordAssessment(recordAssessment(emptyProfile(), multipleChoice, 3), writing, 2)
  assert.equal(nextPractice(profile, 'A2').id, courseLessons.A2[2].id)
})

test('the lesson retries each mistake once and reports the first-pass score', () => {
  const lesson = courseLessons.A1[0]
  let attempt = startLesson()
  const first = lessonQuestion(lesson, attempt)
  assert.ok(first)
  attempt = checkLessonAnswer(lesson, attempt, 'incorrect')
  assert.equal(attempt.feedback, 'incorrect')
  assert.equal(checkLessonAnswer(lesson, attempt, first.answers[0]), attempt)
  attempt = continueLesson(attempt)
  for (const question of lesson.questions.slice(1)) {
    attempt = continueLesson(checkLessonAnswer(lesson, attempt, question.answers[0]))
  }
  assert.equal(lessonQuestion(lesson, attempt), first)
  attempt = continueLesson(checkLessonAnswer(lesson, attempt, first.answers[0]))
  assert.equal(lessonQuestion(lesson, attempt), undefined)
  assert.equal(attempt.score, lesson.questions.length - 1)
})

test('a skipped speaking card does not get added to the retry queue', () => {
  const lesson = courseLessons.A1[0]
  let attempt = startLesson()
  for (const question of lesson.questions) {
    attempt = checkLessonAnswer(lesson, attempt, question.kind === 'speaking' ? null : question.answers[0])
    if (question.kind === 'speaking') assert.equal(attempt.feedback, 'skipped')
    attempt = continueLesson(attempt)
  }
  assert.equal(lessonQuestion(lesson, attempt), undefined)
  assert.equal(attempt.score, lesson.questions.length - 1)
})

test('the review uses rearrangeable words and checks their order', () => {
  for (const level of levels) {
    const review = courseLessons[level][2]
    let attempt = startLesson()
    let question = lessonQuestion(review, attempt)
    while (question && question.kind !== 'order') {
      attempt = continueLesson(checkLessonAnswer(review, attempt, question.answers[0]))
      question = lessonQuestion(review, attempt)
    }
    assert.ok(question?.kind === 'order')
    assert.equal(checkLessonAnswer(review, attempt, question.words.join(' ')).feedback, 'incorrect')
    assert.equal(checkLessonAnswer(review, attempt, question.answers[0]).feedback, 'correct')
  }
})

test('an earned checkpoint takes priority and C1 completion leads back to conversation', () => {
  const profile = { ...emptyProfile(), level: 'A1' as const }
  const failed = recordAssessment(profile, levelAssessments.A1.checkpoint, 4)
  assert.notEqual(nextPractice(failed, 'A1').kind, 'advance')
  const production = {
    task: { met: true, feedback: 'Consigne remplie.' },
    structure: { met: true, feedback: 'Idées reliées.' },
    language: { met: false, feedback: 'Formulation à préciser.' },
  }
  const passed = recordAssessment(failed, levelAssessments.A1.checkpoint, 5)
  assert.notEqual(nextPractice(passed, 'A1').kind, 'advance')
  const a1 = productionForLevel('A1')
  const complete = recordProduction(recordProduction(passed, a1.writing, production), a1.speaking, production)
  assert.equal(nextPractice(complete, 'A1').id, 'A2')
  const c1 = productionForLevel('C1')
  const c1Questions = recordAssessment({ ...profile, level: 'C1' }, levelAssessments.C1.checkpoint, 6)
  assert.equal(nextPractice(recordProduction(recordProduction(c1Questions, c1.writing, production), c1.speaking, production), 'C1').id, 'free')
})
