import { notFound } from 'next/navigation'
import { ProgramPage } from '../../../../components/workspace-screens'
import { levels } from '../../../../lib/catalog'
import { levelFromSlug } from '../../../../lib/learning-routes'

export function generateStaticParams() {
  return levels.map(level => ({ niveau: level.toLowerCase() }))
}

export default async function LevelRoute({ params }: { params: Promise<{ niveau: string }> }) {
  const level = levelFromSlug((await params).niveau)
  if (!level) notFound()
  return <ProgramPage level={level} section="overview" />
}
