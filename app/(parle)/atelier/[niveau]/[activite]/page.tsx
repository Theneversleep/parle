import { notFound, redirect } from 'next/navigation'
import { levels } from '../../../../../lib/catalog'
import { activitiesForLevel, activityFromPath, workshopHref } from '../../../../../lib/learning-routes'

type Params = Promise<{ niveau: string; activite: string }>

export function generateStaticParams() {
  return levels.flatMap(level => activitiesForLevel(level).map(activity => ({
    niveau: level.toLowerCase(), activite: activity.id,
  })))
}

export default async function ActivityRoute({ params }: { params: Params }) {
  const { niveau, activite } = await params
  const session = activityFromPath(`/atelier/${niveau}/${activite}`)
  if (!session) notFound()
  if (session.activity.kind === 'lesson') redirect(workshopHref(session.activity, session.level))
  return null
}
