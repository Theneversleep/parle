import test from 'node:test'
import assert from 'node:assert/strict'
import { productionForLevel } from '../lib/cefr.ts'
import { levelBilan } from '../lib/bilan.ts'
import { levels } from '../lib/catalog.ts'
import { levelAssessments, placement } from '../lib/curriculum.ts'
import { assess, estimateLevel, passesCheckpoint } from '../lib/learning.ts'
import { advanceLevel, emptyProfile, readProfile, recordAssessment, recordProduction, retainProfile, setStartingLevel } from '../lib/profile.ts'

function withProductions(profile: ReturnType<typeof emptyProfile>, level: (typeof levels)[number]) {
  const criteria = {
    task: { met: true, feedback: 'Tâche accomplie.' },
    structure: { met: true, feedback: 'Enchaînement clair.' },
    language: { met: false, feedback: 'Quelques formulations sont à revoir.' },
  }
  const { writing, speaking } = productionForLevel(level)
  return recordProduction(recordProduction(profile, writing, criteria), speaking, criteria)
}

test('first launch has no level and a saved starting level survives the reload', () => {
  assert.equal(readProfile(null).level, null)
  assert.equal(readProfile(JSON.stringify({ retention: 'practice', level: 'B1', completed: ['past'] })).level, 'B1')
  assert.deepEqual(readProfile(JSON.stringify({ retention: 'practice', level: 'B1', completed: ['past'] })).completed, ['past'])
})

test('skipping opens A1 and the deferred placement can set the starting level after a reload', () => {
  const skipped = setStartingLevel(emptyProfile(), null)
  assert.equal(skipped.level, 'A1')
  const restored = readProfile(JSON.stringify(skipped))
  assert.equal(restored.placementSkipped, true)
  const placed = setStartingLevel(restored, 'B2')
  assert.equal(placed.level, 'B2')
  assert.equal(placed.placementSkipped, false)
  assert.equal(setStartingLevel(placed, 'A1'), placed)
})

test('the first earned promotion closes deferred placement and preserves progression', () => {
  const skipped = setStartingLevel(emptyProfile(), null)
  const passed = withProductions(recordAssessment(skipped, levelAssessments.A1.checkpoint, 5), 'A1')
  const promoted = advanceLevel(passed, 'A1')
  assert.equal(promoted.level, 'A2')
  assert.equal(setStartingLevel(promoted, 'A1'), promoted)
})

test('placement estimates the contiguous band and a lucky advanced band does not skip a gap', () => {
  const wrong = ['', '', '']
  const scores = new Map([
    ['A1', ['Leeds', 'I’m from Bristol.', 'like']],
    ['A2', ['At the station', 'I can’t come because I’m working.', 'Could you repeat that']],
    ['C1', ['The results justify a wider trial, with caution.', 'The change coincided with fewer complaints.', 'establish']],
  ])
  const answers = levels.flatMap(level => scores.get(level) ?? wrong)
  assert.equal(estimateLevel(assess(placement, answers)), 'A2')
  assert.equal(estimateLevel(assess(placement, levels.flatMap(() => wrong))), 'A1')
})

test('each level has separately authored QCM, short writing and checkpoint tasks', () => {
  const prompts = new Set(placement.questions.map(question => question.prompt))
  assert.equal(prompts.size, 15)
  for (const level of levels) {
    const { multipleChoice, writing, checkpoint } = levelAssessments[level]
    assert.equal(multipleChoice.questions.length, 3)
    assert.ok(multipleChoice.questions.every(question => question.kind === 'choice'))
    assert.equal(writing.questions.length, 2)
    assert.ok(writing.questions.every(question => question.kind === 'writing'))
    assert.equal(checkpoint.questions.length, 6)
    assert.equal(checkpoint.questions.filter(question => question.kind === 'writing').length, 2)
    assert.ok(checkpoint.questions.some(question => question.stimulus?.mode === 'read'))
    assert.ok(checkpoint.questions.some(question => question.stimulus?.mode === 'listen'))
    for (const assessment of [multipleChoice, writing, checkpoint]) {
      for (const question of assessment.questions) {
        assert.equal(prompts.has(question.prompt), false, question.prompt)
        prompts.add(question.prompt)
      }
    }
  }
})

test('the A1 checkpoint accepts punctuation and case in typed English but rejects a wrong phrase', () => {
  const quiz = levelAssessments.A1.checkpoint
  const passing = assess(quiz, ['Rosa’s brother', 'Eight', 'On the table', 'Where do you work?', '  THIS   IS   MY  SISTER. ', 'I do not drink coffee'])
  assert.deepEqual([passing.correct, passing.total, passesCheckpoint(quiz, passing.correct)], [6, 6, true])
  const belowThreshold = assess(quiz, ['Rosa’s brother', 'Nine', 'On the table', 'Where do you work?', 'This is my brother.', "I don’t drink coffee."])
  assert.deepEqual([belowThreshold.correct, belowThreshold.items[4].correct, passesCheckpoint(quiz, belowThreshold.correct)], [4, false, false])
  assert.equal(passesCheckpoint(quiz, 5), true)
})

test('progression requires a passing checkpoint at the current level and never skips a level', () => {
  const initial = { ...emptyProfile(), level: 'A1' as const }
  assert.equal(advanceLevel(initial, 'A1'), initial)
  const failed = recordAssessment(initial, levelAssessments.A1.checkpoint, 4)
  assert.equal(advanceLevel(failed, 'A1'), failed)
  const other = recordAssessment(failed, levelAssessments.A2.checkpoint, 6)
  assert.equal(advanceLevel(other, 'A2'), other)
  const passed = recordAssessment(other, levelAssessments.A1.checkpoint, 5)
  const retried = recordAssessment(passed, levelAssessments.A1.checkpoint, 3)
  const restored = readProfile(JSON.stringify(withProductions(retried, 'A1')))
  assert.deepEqual(restored.results['A1-checkpoint'], { best: 5, latest: 3, revision: 2 })
  assert.equal(advanceLevel(restored, 'A1').level, 'A2')
  assert.equal(advanceLevel(advanceLevel(restored, 'A1'), 'A1').level, 'A2')
  assert.equal(advanceLevel({ ...restored, level: 'C1' }, 'C1').level, 'C1')
})

test('level-only privacy discards assessment history while allowing promotion from the current attempt', () => {
  const quiz = levelAssessments.B2.checkpoint
  const withScore = recordAssessment({ ...emptyProfile(), level: 'B2' }, quiz, 6)
  const limited = retainProfile(withScore, 'level')
  assert.deepEqual(limited.results, {})
  assert.equal(recordAssessment(limited, quiz, 6), limited)
  assert.equal(advanceLevel(limited, 'B2', withScore.results), limited)
  const inMemory = withProductions(withScore, 'B2')
  assert.equal(levelBilan('B2', inMemory.results).ready, true)
  assert.equal(advanceLevel(limited, 'B2', inMemory.results).level, 'C1')
})

test('malformed grade records cannot unlock advancement when reloading a profile', () => {
  const restored = readProfile(JSON.stringify({ retention: 'practice', level: 'A1', results: {
    'A1-checkpoint': { best: 99, latest: 6 },
    'A2-checkpoint': { best: 2, latest: 4 },
    'foreign': { best: 5, latest: 5 },
  } }))
  assert.deepEqual(restored.results, {})
  assert.equal(advanceLevel(restored, 'A1'), restored)
})
