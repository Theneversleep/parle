import { free, levels, lessonsForLevel, professionalScenarios, scenarios, scenariosForLevel, type Activity, type Level, type Scenario } from './catalog.ts'
import { levelAssessments, type Assessment } from './curriculum.ts'
import type { PracticeStep } from './practice-plan.ts'

export function levelFromSlug(slug: string | undefined) {
  return levels.find(level => level.toLowerCase() === slug?.toLowerCase()) ?? null
}

export function activitiesForLevel(level: Level): Activity[] {
  return [free, ...lessonsForLevel(level), ...scenariosForLevel<Scenario>(scenarios, level), ...scenariosForLevel<Scenario>(professionalScenarios, level)]
}

export function activityFromPath(pathname: string) {
  const match = /^\/(?:atelier\/([^/]+)\/|parcours\/([^/]+)\/lecons\/)([^/]+)$/.exec(pathname)
  if (!match) return null
  const level = levelFromSlug(match[1] ?? match[2])
  if (!level) return null
  const activity = activitiesForLevel(level).find(item => item.id === match[3] && (!match[2] || item.kind === 'lesson'))
  return activity ? { activity, level } : null
}

export function workshopHref(activity: Activity, level: Level) {
  const slug = level.toLowerCase()
  return activity.kind === 'lesson' ? `/parcours/${slug}/lecons/${activity.id}` : `/atelier/${slug}/${activity.id}`
}

export function practiceStepHref(step: Exclude<PracticeStep, { kind: 'advance' }>, level: Level) {
  if (step.kind === 'lesson') return `/apprendre/${step.level.toLowerCase()}/${step.slug}`
  if (step.kind === 'bilan') return `/bilan/${step.level.toLowerCase()}`
  return workshopHref(step.activity, level)
}

export function courseUnitHref(level: Level, unit: string) {
  return `/parcours/${level.toLowerCase()}/unites/${unit}`
}

export function assessmentById(id: string) {
  for (const group of Object.values(levelAssessments)) {
    const match = Object.values(group).find(item => item.id === id)
    if (match) return match
  }
  return null
}

export function assessmentIsAvailable(assessment: Assessment, level: Level) {
  return assessment.kind !== 'checkpoint' || checkpointIsAvailable(assessment.level, level)
}

export function checkpointIsAvailable(target: Level, active: Level) {
  return levels.indexOf(target) <= levels.indexOf(active)
}
