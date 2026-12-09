import Link from 'next/link'
import { lessonsForLevel, type Level } from '../lib/catalog'
import { cefrLevels, cefrSelfAssessment } from '../lib/cefr'
import { currentResult } from '../lib/bilan'
import { levelAssessments } from '../lib/curriculum'
import { workshopHref } from '../lib/learning-routes'
import type { Profile } from '../lib/profile'
import { Icon, Page, PageHeader, primary, secondary, sheet } from './ui'

export function LevelBackLink({ level }: { level: Level }) {
  return <Link href={`/parcours/${level.toLowerCase()}`} className={secondary}><Icon name="arrow_back" size={16} /> Retour au parcours</Link>
}

export function LevelObjectives({ level }: { level: Level }) {
  const guide = cefrLevels[level]
  return <Page>
    <PageHeader overline={`Parcours ${level}`} title="Objectifs et notions" action={<LevelBackLink level={level} />} />
    <div className="grid gap-md md:grid-cols-2">
      {[
        { title: 'À l’oral', descriptor: guide.oral, icon: 'mic' },
        { title: 'À l’écrit', descriptor: guide.written, icon: 'edit_note' },
      ].map(({ title, descriptor, icon }) => <article className={`${sheet} flex flex-col items-start gap-sm`} key={title}>
        <Icon name={icon} className="text-primary" size={24} />
        <h2 className="font-headline text-headline-sm">{title}</h2>
        <p className="flex-1 text-body-lg">{descriptor.summary}</p>
        <a href={descriptor.url} className="text-label-sm text-primary underline underline-offset-4">Échelle officielle · {descriptor.scale}</a>
      </article>)}
    </div>
    <section className={`${sheet} flex flex-col gap-sm`}>
      <h2 className="font-headline text-headline-sm">Notions utiles au niveau {level}</h2>
      <ul className="list-disc space-y-xs pl-md text-body-md">{guide.notions.map(item => <li key={item}>{item}</li>)}</ul>
      <a href={cefrSelfAssessment} className="self-start text-label-sm text-primary underline underline-offset-4">Grille d’auto-évaluation du Conseil de l’Europe</a>
    </section>
    <Link className={`${secondary} self-start`} href={`/prononciation?niveau=${level}`}><Icon name="record_voice_over" /> S’entraîner à prononcer</Link>
  </Page>
}

export function OralLessons({ profile, level }: { profile: Profile; level: Level }) {
  return <Page>
    <PageHeader overline={`Parcours ${level}`} title="Leçons orales" action={<LevelBackLink level={level} />} />
    <p className="text-body-lg text-light-on-surface-variant">{cefrLevels[level].oral.summary}</p>
    <ol className="grid gap-md md:grid-cols-2">
      {lessonsForLevel(level).map(activity => <li key={activity.id} className={`${sheet} flex flex-col items-start gap-sm`}>
        <span className="inline-flex items-center gap-xs rounded-full bg-soft-blue px-sm py-xs text-label-sm text-primary"><Icon name="graphic_eq" size={16} /> {profile.completed.includes(activity.id) ? 'Leçon terminée' : 'Séance guidée au micro'}</span>
        <h2 className="font-headline text-headline-sm">{activity.title}</h2>
        <p className="flex-1 text-body-md text-light-on-surface-variant">{activity.detail}</p>
        <Link className={primary} href={workshopHref(activity, level)} aria-label={`Ouvrir ${activity.title}`}>Ouvrir la séance <Icon name="arrow_forward" /></Link>
      </li>)}
    </ol>
    <Link className={`${secondary} self-start`} href={`/prononciation?niveau=${level}`}><Icon name="record_voice_over" /> S’entraîner à prononcer</Link>
  </Page>
}

export function PracticeEntry({ profile, level, writing }: { profile: Profile; level: Level; writing: boolean }) {
  const task = writing ? levelAssessments[level].writing : levelAssessments[level].multipleChoice
  const saved = currentResult(profile.results, task.id)
  return <Page narrow>
    <PageHeader overline={`Parcours ${level}`} title={writing ? 'Exercices écrits' : 'Compréhension'} action={<LevelBackLink level={level} />} />
    <section className={`${sheet} flex flex-col items-start gap-sm`}>
      <h2 className="font-headline text-headline-sm">{task.title}</h2>
      <p className="text-body-md text-light-on-surface-variant">
        {writing ? 'Écris une réponse courte en anglais, puis compare-la au corrigé.' : 'Lis les textes et écoute les extraits pour relever l’information utile.'}
      </p>
      {saved && <span className="text-label-sm">Meilleur résultat · {saved.best}/{task.questions.length}</span>}
      <Link className={primary} href={`/exercices/${task.id}`}>Faire l’exercice <Icon name="arrow_forward" /></Link>
    </section>
  </Page>
}
