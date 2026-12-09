import { notFound } from 'next/navigation'
import { ProgramPage } from '../../../../../components/workspace-screens'
import { levels } from '../../../../../lib/catalog'
import { levelFromSlug } from '../../../../../lib/learning-routes'

const sections = ['objectifs', 'lecons', 'comprehension', 'exercices'] as const
export function generateStaticParams() {
  return levels.flatMap(level => sections.map(section => ({ niveau: level.toLowerCase(), section })))
}

export default async function CourseSectionRoute({ params }: { params: Promise<{ niveau: string; section: string }> }) {
  const { niveau, section } = await params
  const level = levelFromSlug(niveau)
  const view = sections.find(item => item === section)
  if (!level || !view) notFound()
  return <ProgramPage level={level} section={view} />
}
