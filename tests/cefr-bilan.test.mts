import test from 'node:test'
import assert from 'node:assert/strict'
import { levels } from '../lib/catalog.ts'
import { levelAssessments } from '../lib/curriculum.ts'
import { cefrLevels, productionForLevel } from '../lib/cefr.ts'
import { levelBilan } from '../lib/bilan.ts'
import { advanceLevel, emptyProfile, readProfile, recordAssessment, recordProduction } from '../lib/profile.ts'

const evaluated = (task: boolean, structure: boolean, language: boolean) => ({
  task: { met: task, feedback: 'Critère de contenu.' },
  structure: { met: structure, feedback: 'Critère d’organisation.' },
  language: { met: language, feedback: 'Critère de langue.' },
})

test('all levels expose sourced written and spoken outcomes and distinct production rubrics', () => {
  for (const level of levels) {
    const { writing, speaking } = productionForLevel(level)
    assert.equal(writing.level, level)
    assert.equal(speaking.level, level)
    assert.notEqual(writing.prompt, speaking.prompt)
    assert.equal(Object.keys(writing.criteria).length, 3)
    assert.equal(Object.keys(speaking.criteria).length, 3)
    assert.match(cefrLevels[level].oral.url, /rm\.coe\.int/)
    assert.match(cefrLevels[level].written.url, /rm\.coe\.int/)
  }
})

test('the record does not validate an off-topic response even if language and structure are strong', () => {
  const { speaking } = productionForLevel('B2')
  const profile = recordProduction(emptyProfile(), speaking, evaluated(false, true, true))
  const result = levelBilan('B2', profile.results)
  assert.equal(result.sections.find(section => section.kind === 'speaking')?.score, 2)
  assert.equal(result.sections.find(section => section.kind === 'speaking')?.passed, false)
})

test('questions and writing alone do not promote, but three validated sections do', () => {
  const { speaking, writing } = productionForLevel('A1')
  let profile = { ...emptyProfile(), level: 'A1' as const }
  profile = recordAssessment(profile, levelAssessments.A1.checkpoint, 5) as typeof profile
  profile = recordProduction(profile, writing, evaluated(true, true, false)) as typeof profile
  assert.equal(advanceLevel(profile, 'A1'), profile)
  const complete = recordProduction(profile, speaking, evaluated(true, false, true))
  const reread = readProfile(JSON.stringify(complete))
  assert.equal(levelBilan('A1', reread.results).ready, true)
  assert.equal(advanceLevel(reread, 'A1').level, 'A2')
})

test('an earlier quiz result remains readable without qualifying for the updated bilan', () => {
  const profile = readProfile(JSON.stringify({ retention: 'practice', level: 'B1', results: { 'B1-checkpoint': { best: 6, latest: 6 } } }))
  assert.equal(profile.results['B1-checkpoint'].best, 6)
  assert.equal(levelBilan('B1', profile.results).ready, false)
  assert.equal(levelBilan('B1', profile.results).sections[0].score, null)
})
