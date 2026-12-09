import { free, type Activity, type Level } from './catalog.ts'
import { courseUnits, type CourseLesson } from './course.ts'
import { levelAssessments } from './curriculum.ts'
import { currentResult, levelBilan } from './bilan.ts'
import { nextLevel } from './learning.ts'
import { checkpointIsAvailable } from './learning-routes.ts'
import type { Profile } from './profile.ts'

type SessionStep = { kind: 'session'; id: string; title: string; activity: Activity }
type Advancement = { kind: 'advance'; id: Level; title: string }
type BilanStep = { kind: 'bilan'; id: string; level: Level; title: string }
export type PracticeStep = SessionStep | CourseLesson | Advancement | BilanStep
type Progress = Pick<Profile, 'results'>

export function practicePlan({ results }: Progress, level: Level) {
  const { multipleChoice, writing } = levelAssessments[level]
  const { ready } = levelBilan(level, results)
  const legacyPractice = Boolean(currentResult(results, multipleChoice.id) && currentResult(results, writing.id))
  const units = courseUnits[level].map((unit, index) => ({
    ...unit,
    progress: unit.lessons.map(step => ({
      step,
      completed: Boolean(currentResult(results, step.id)) || (index === 0 && legacyPractice && !step.review),
    })),
  }))
  const bilan: BilanStep = { kind: 'bilan', id: `${level}-bilan`, level, title: `Bilan ${level}` }
  const steps = [
    ...units.flatMap(unit => unit.progress),
    { step: bilan, completed: ready },
  ]
  const followingLevel = nextLevel(level)
  const next: PracticeStep = ready
    ? followingLevel ? { kind: 'advance', id: followingLevel, title: `Passer en ${followingLevel}` } : { kind: 'session', id: free.id, title: free.title, activity: free }
    : steps.find(item => !item.completed)?.step ?? bilan
  const currentUnit = units.find(unit => unit.progress.some(item => !item.completed)) ?? units[units.length - 1]
  return { units, currentUnit, steps, next, ready }
}

export function nextPractice(profile: Progress, level: Level) {
  return practicePlan(profile, level).next
}

export function lessonIsAvailable(profile: Progress, lesson: CourseLesson, activeLevel: Level) {
  if (!checkpointIsAvailable(lesson.level, activeLevel)) return false
  const { steps, next, ready } = practicePlan(profile, lesson.level)
  return steps.some(({ step, completed }) => step.id === lesson.id && (ready || completed || step.id === next.id))
}

export function bilanIsAvailable(profile: Progress, level: Level, activeLevel: Level) {
  if (!checkpointIsAvailable(level, activeLevel)) return false
  return nextPractice(profile, level).kind !== 'lesson' || levelBilan(level, profile.results).sections.some(section => section.score !== null)
}
