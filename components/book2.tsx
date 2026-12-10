'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { book2Lessons, type Book2Lesson } from '../lib/book2'
import { currentResult } from '../lib/bilan'
import { ShortLesson } from './short-lesson'
import { Icon, Page, PageHeader, primary, secondary, sheet } from './ui'
import { useWorkspace } from './workspace'

export function Book2Catalog() {
  const { profile } = useWorkspace()
  return <Page>
    <PageHeader overline="Français → anglais UK" title="Pratiquer avec book2" action={<Link className={secondary} href="/atelier"><Icon name="arrow_back" /> Atelier</Link>} />
    <p className="max-w-3xl text-body-lg text-light-on-surface-variant">Des phrases du guide book2 deviennent des exercices dans Parlé : traduction, ordre des mots, écoute et répétition orale. Tes résultats sont enregistrés localement selon ton réglage de confidentialité.</p>
    <ol className="flex max-w-3xl flex-col gap-sm">
      {book2Lessons.map(lesson => {
        const result = currentResult(profile.results, lesson.id)
        return <li key={lesson.id} className={`${sheet} flex flex-col items-start gap-md sm:flex-row sm:items-center sm:justify-between`}>
          <div className="min-w-0 flex-1">
            <p className="text-label-sm text-primary">book2 · leçon {lesson.number} · {lesson.level}</p>
            <h2 className="font-headline text-headline-sm">{lesson.title}</h2>
            <p className="mt-xs text-body-md text-light-on-surface-variant">{lesson.description}</p>
            {result && <p className="mt-xs text-label-sm text-light-tertiary">Meilleur résultat · {result.best}/{lesson.questions.length}</p>}
          </div>
          <Link className={`${primary} w-full sm:w-auto`} href={`/book2/${lesson.slug}`}>{result ? 'Rejouer' : 'Commencer'} <Icon name="arrow_forward" /></Link>
        </li>
      })}
    </ol>
    <p className="max-w-3xl text-label-sm text-light-on-surface-variant">Phrases book2 © Goethe Verlag GmbH. Exercices interactifs conçus pour Parlé. Les voix de lecture sont celles du navigateur.</p>
    <a className="self-start text-label-sm text-primary underline underline-offset-4" href="https://www.goethe-verlag.com/book2/FR" target="_blank" rel="noopener noreferrer">Voir le cours book2 d’origine</a>
  </Page>
}

export function Book2LessonScreen({ lesson }: { lesson: Book2Lesson }) {
  const router = useRouter()
  const { scoreExercise, setLessonActivity } = useWorkspace()
  const index = book2Lessons.findIndex(item => item.id === lesson.id)
  const next = book2Lessons[index + 1]
  return <ShortLesson key={lesson.id} lesson={lesson} backHref="/book2" onComplete={score => scoreExercise(lesson, score)}
    onActivity={setLessonActivity} onContinue={() => router.push(next ? `/book2/${next.slug}` : '/book2')} />
}
