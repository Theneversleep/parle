import { levels, type Level } from './catalog.ts'
import { courseLessons, type CourseLesson } from './course.ts'
import { book2Lessons } from './book2.ts'
import type { Message } from './conversation.ts'
import { levelAssessments, type Assessment } from './curriculum.ts'
import { curriculumRevision, currentResult, levelBilan, productionMinimum } from './bilan.ts'
import { productionCriteria, productionForLevel, type ProductionReview, type ProductionTask } from './cefr.ts'
import { nextLevel } from './learning.ts'

export type Retention = 'level' | 'practice' | 'full'
export type Correction = { id: string; original: string; improved: string; explanation: string; date: string; activity?: string }
export type SessionRecord = { id: string; date: string; title: string; messages: Message[] }
export type AssessmentRecord = { best: number; latest: number; revision?: number; passed?: boolean }
export type Profile = {
  retention: Retention
  level: Level | null
  placementSkipped: boolean
  completed: string[]
  days: string[]
  corrections: Correction[]
  history: SessionRecord[]
  results: Record<string, AssessmentRecord>
}
export const storageKey = 'parle-profile-v1'

export function emptyProfile(): Profile {
  return { retention: 'practice', level: null, placementSkipped: false, completed: [], days: [], corrections: [], history: [], results: {} }
}

export function retainProfile(profile: Profile, retention: Retention): Profile {
  return {
    ...profile,
    retention,
    completed: retention === 'level' ? [] : profile.completed,
    days: retention === 'level' ? [] : profile.days,
    corrections: retention === 'level' ? [] : profile.corrections,
    history: retention === 'full' ? profile.history : [],
    results: retention === 'level' ? {} : profile.results,
  }
}

export function rememberSession(profile: Profile, record: SessionRecord): Profile {
  if (profile.retention !== 'full') return profile
  return { ...profile, history: [record, ...profile.history.filter(session => session.id !== record.id)] }
}

export function recordAssessment(profile: Profile, assessment: Assessment | CourseLesson, score: number): Profile {
  if (assessment.kind === 'placement' || !Number.isInteger(score) || score < 0 || score > assessment.questions.length) return profile
  return recordScore(profile, assessment.id, score)
}

export function recordProduction(profile: Profile, task: ProductionTask, review: ProductionReview): Profile {
  const score = productionCriteria.filter(criterion => review[criterion].met).length
  return recordScore(profile, task.id, score, review.task.met && score >= productionMinimum)
}

function recordScore(profile: Profile, id: string, score: number, passed?: boolean): Profile {
  if (profile.retention === 'level') return profile
  const previous = currentResult(profile.results, id)
  const result: AssessmentRecord = { best: Math.max(previous?.best ?? 0, score), latest: score, revision: curriculumRevision }
  if (passed !== undefined) result.passed = passed || Boolean(previous?.passed)
  return { ...profile, results: { ...profile.results, [id]: result } }
}

export function setStartingLevel(profile: Profile, estimate: Level | null): Profile {
  if (profile.level && (!profile.placementSkipped || estimate === null)) return profile
  return { ...profile, level: estimate ?? 'A1', placementSkipped: estimate === null }
}

export function advanceLevel(profile: Profile, level: Level, results = profile.results): Profile {
  const next = nextLevel(level)
  if (profile.level !== level || !next) return profile
  if (!levelBilan(level, results).ready) return profile
  return { ...profile, level: next, placementSkipped: false }
}

function readResults(raw: unknown) {
  const results: Profile['results'] = {}
  if (!raw || typeof raw !== 'object') return results
  const entries = raw as Record<string, Partial<AssessmentRecord> | undefined>
  for (const level of levels) {
    const tasks = [
      ...[...Object.values(levelAssessments[level]), ...courseLessons[level], ...book2Lessons.filter(lesson => lesson.level === level)].map(({ id, questions }) => ({ id, total: questions.length, production: false })),
      ...Object.values(productionForLevel(level)).map(({ id }) => ({ id, total: productionCriteria.length, production: true })),
    ]
    for (const { id, total, production } of tasks) {
      const { best, latest, revision, passed } = entries[id] ?? {}
      if (typeof best === 'number' && typeof latest === 'number' && Number.isInteger(best)
        && Number.isInteger(latest) && latest >= 0 && latest <= best && best <= total) {
        results[id] = { best, latest }
        if (revision === curriculumRevision) {
          results[id].revision = curriculumRevision
          if (production) results[id].passed = passed === true && best >= productionMinimum
        }
      }
    }
  }
  return results
}

export function readProfile(raw: string | null): Profile {
  try {
    const current = JSON.parse(raw ?? 'null')
    if (!current || !['level', 'practice', 'full'].includes(current.retention)) return emptyProfile()
    return retainProfile({
      retention: current.retention,
      level: levels.includes(current.level) ? current.level : null,
      placementSkipped: current.level === 'A1' && current.placementSkipped === true,
      completed: Array.isArray(current.completed) ? current.completed : [],
      days: Array.isArray(current.days) ? current.days : [],
      corrections: Array.isArray(current.corrections) ? current.corrections : [],
      history: Array.isArray(current.history) ? current.history : [],
      results: readResults(current.results),
    }, current.retention)
  } catch {
    return emptyProfile()
  }
}

export function localDate(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function practiceStreak(days: string[], today = new Date()) {
  const date = new Date(today)
  const practised = new Set(days)
  if (!practised.has(localDate(date))) date.setDate(date.getDate() - 1)
  let count = 0
  while (practised.has(localDate(date))) {
    count++
    date.setDate(date.getDate() - 1)
  }
  return count
}
