import { notFound } from 'next/navigation'
import { ExercisePage } from '../../../../components/workspace-screens'
import { levelAssessments } from '../../../../lib/curriculum'
import { assessmentById } from '../../../../lib/learning-routes'

export function generateStaticParams() {
  return Object.values(levelAssessments).flatMap(group => Object.values(group).map(task => ({ id: task.id })))
}

export default async function ExerciseRoute({ params }: { params: Promise<{ id: string }> }) {
  const task = assessmentById((await params).id)
  if (!task) notFound()
  return <ExercisePage task={task} />
}
