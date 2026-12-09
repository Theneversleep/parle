import { productionForLevel } from './cefr.ts'
import type { Level } from './catalog.ts'
import { levelAssessments } from './curriculum.ts'
import { checkpointMinimum } from './learning.ts'
import type { Profile } from './profile.ts'

export const curriculumRevision = 2
export const productionMinimum = 2

export function currentResult(results: Profile['results'], id: string) {
  const result = results[id]
  return result?.revision === curriculumRevision ? result : undefined
}

export function levelBilan(level: Level, results: Profile['results']) {
  const { checkpoint } = levelAssessments[level]
  const { writing, speaking } = productionForLevel(level)
  const score = currentResult(results, checkpoint.id)?.best ?? null
  const sections = [
    { kind: 'questions', title: 'Compréhension et écrit guidé', href: `/exercices/${checkpoint.id}`, score, total: checkpoint.questions.length, passed: score !== null && score >= checkpointMinimum },
    ...[writing, speaking].map(task => {
      const result = currentResult(results, task.id)
      return { kind: task.mode, title: task.mode === 'writing' ? 'Production écrite' : 'Production orale',
        href: `/productions/${level.toLowerCase()}/${task.mode}`, score: result?.best ?? null, total: Object.keys(task.criteria).length, passed: result?.passed === true }
    }),
  ]
  return { sections, ready: sections.every(section => section.passed) }
}
