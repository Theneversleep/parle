import { notFound } from 'next/navigation'
import { ProgramPage } from '../../../../../../components/workspace-screens'
import { levels } from '../../../../../../lib/catalog'
import { courseUnits } from '../../../../../../lib/course'
import { levelFromSlug } from '../../../../../../lib/learning-routes'

export function generateStaticParams() {
  return levels.flatMap(level => courseUnits[level].map(unit => ({ niveau: level.toLowerCase(), unite: unit.slug })))
}

export const metadata = { title: 'Unité d’anglais · Parlé' }

export default async function UnitRoute({ params }: { params: Promise<{ niveau: string; unite: string }> }) {
  const { niveau, unite } = await params
  const level = levelFromSlug(niveau)
  if (!level || !courseUnits[level].some(unit => unit.slug === unite)) notFound()
  return <ProgramPage level={level} section="overview" unitSlug={unite} />
}
