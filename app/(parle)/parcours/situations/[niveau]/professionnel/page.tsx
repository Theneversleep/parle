import { notFound, redirect } from 'next/navigation'
import { levelFromSlug } from '../../../../../../lib/learning-routes'

export default async function FormerProfessionalRoute({ params }: { params: Promise<{ niveau: string }> }) {
  const level = levelFromSlug((await params).niveau)
  if (!level) notFound()
  redirect(`/atelier/situations/${level.toLowerCase()}/professionnel`)
}
