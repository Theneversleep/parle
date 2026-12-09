import { notFound } from 'next/navigation'
import { levels, lessonsForLevel } from '../../../../../../lib/catalog'
import { activityFromPath } from '../../../../../../lib/learning-routes'

export function generateStaticParams() {
  return levels.flatMap(level => lessonsForLevel(level).map(lesson => ({ niveau: level.toLowerCase(), activite: lesson.id })))
}

export default async function GuidedLessonRoute({ params }: { params: Promise<{ niveau: string; activite: string }> }) {
  const { niveau, activite } = await params
  if (!activityFromPath(`/parcours/${niveau}/lecons/${activite}`)) notFound()
  return null
}
