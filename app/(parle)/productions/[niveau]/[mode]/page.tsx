import { notFound } from 'next/navigation'
import { ProductionPage } from '../../../../../components/workspace-screens'
import { levels } from '../../../../../lib/catalog'
import { productionModes } from '../../../../../lib/cefr'
import { levelFromSlug } from '../../../../../lib/learning-routes'

export function generateStaticParams() {
  return levels.flatMap(level => productionModes.map(mode => ({ niveau: level.toLowerCase(), mode })))
}

export default async function ProductionRoute({ params }: { params: Promise<{ niveau: string; mode: string }> }) {
  const { niveau, mode } = await params
  const level = levelFromSlug(niveau)
  if (!level || (mode !== 'writing' && mode !== 'speaking')) notFound()
  return <ProductionPage level={level} mode={mode} />
}
