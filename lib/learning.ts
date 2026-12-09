import { levels, type Level } from './catalog.ts'
import type { Assessment, Question } from './curriculum.ts'

export const checkpointMinimum = 5

const normalize = (answer: string) => answer.toLowerCase().replace(/[‘’]/g, "'").replace(/[.,!?;:]/g, '').trim().replace(/\s+/g, ' ')

export function answerMatches(question: { kind: Question['kind'] | 'speaking' | 'order'; answers: readonly string[] }, answer: string) {
  return question.kind === 'choice' ? answer === question.answers[0]
    : question.answers.some(solution => normalize(solution) === normalize(answer))
}

export function assess(assessment: Assessment, answers: readonly string[]) {
  const items = assessment.questions.map((question, index) => {
    const answer = answers[index]?.trim() ?? ''
    return {
      answer,
      correct: answerMatches(question, answer),
    }
  })
  return { items, correct: items.filter(item => item.correct).length, total: items.length }
}

export function estimateLevel(result: ReturnType<typeof assess>): Level {
  let estimate: Level = 'A1'
  for (const [index, level] of levels.entries()) {
    if (result.items.slice(index * 3, index * 3 + 3).filter(item => item.correct).length < 2) break
    estimate = level
  }
  return estimate
}

export function passesCheckpoint(assessment: Assessment, score: number) {
  return assessment.kind === 'checkpoint' && Number.isInteger(score) &&
    score >= checkpointMinimum && score <= assessment.questions.length
}

export function nextLevel(level: Level) {
  return levels[levels.indexOf(level) + 1] ?? null
}
