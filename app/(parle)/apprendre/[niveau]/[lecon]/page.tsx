import { notFound } from 'next/navigation'
import { ShortLessonPage } from '../../../../../components/workspace-screens'
import { levels } from '../../../../../lib/catalog'
import { courseLessons } from '../../../../../lib/course'
import { levelFromSlug } from '../../../../../lib/learning-routes'

export function generateStaticParams() {
  return levels.flatMap(level => courseLessons[level].map(lesson => ({
    niveau: level.toLowerCase(), lecon: lesson.slug,
  })))
}

export const metadata = { title: 'Leçon · Parlé' }

export default async function ShortLessonRoute({ params }: { params: Promise<{ niveau: string; lecon: string }> }) {
  const { niveau, lecon } = await params
  const level = levelFromSlug(niveau)
  const lesson = level && courseLessons[level].find(item => item.slug === lecon)
  if (!lesson) notFound()
  return <ShortLessonPage lesson={lesson} />
}
