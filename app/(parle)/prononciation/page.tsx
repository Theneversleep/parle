import { PronunciationPage } from '../../../components/workspace-screens'
import { levelFromSlug } from '../../../lib/learning-routes'

export const metadata = { title: 'Prononciation · Parlé' }

export default async function PronunciationRoute({ searchParams }: { searchParams: Promise<{ niveau?: string | string[]; lecon?: string | string[] }> }) {
  const { niveau, lecon } = await searchParams
  return <PronunciationPage chosenLevel={levelFromSlug(typeof niveau === 'string' ? niveau : undefined)}
    lesson={typeof lecon === 'string' ? lecon : null} />
}
