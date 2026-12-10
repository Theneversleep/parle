import { notFound } from 'next/navigation'
import { Book2LessonScreen } from '../../../../components/book2'
import { book2Lessons } from '../../../../lib/book2'

export function generateStaticParams() {
  return book2Lessons.map(lesson => ({ slug: lesson.slug }))
}

export const metadata = { title: 'Leçon book2 · Parlé' }

export default async function Book2LessonRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const lesson = book2Lessons.find(item => item.slug === slug)
  if (!lesson) notFound()
  return <Book2LessonScreen lesson={lesson} />
}
