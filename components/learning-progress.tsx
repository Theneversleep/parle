'use client'

import { useState } from 'react'
import Link from 'next/link'
import { levels, type Level } from '../lib/catalog'
import { courseLessons } from '../lib/course'
import { levelAssessments } from '../lib/curriculum'
import { currentResult, levelBilan } from '../lib/bilan'
import { practiceStreak, type Profile } from '../lib/profile'
import { Empty, Icon, Listen, Page, PageHeader, secondary, sheet } from './ui'

const dateFormat = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })

export function LearningProgress({ profile, level }: { profile: Profile; level: Level }) {
  const relevant = levels.filter(item => item === level || Object.keys(profile.results).some(id => id.startsWith(`${item}-`)))
  const streak = practiceStreak(profile.days)
  return <Page narrow>
    <PageHeader overline={`Niveau actuel · ${level}`} title="Mon suivi"
      action={<Link className={secondary} href="/diagnostic"><Icon name="fact_check" /> Évaluer mon niveau</Link>} />
    <nav aria-label="Suivi et carnet" className="flex flex-wrap gap-sm">
      <Link className={secondary} href="/suivi/revisions"><Icon name="bookmarks" /> Carnet de révision{profile.corrections.length ? ` · ${profile.corrections.length}` : ''}</Link>
      {profile.retention === 'full' && <Link className={secondary} href="/suivi/historique"><Icon name="history" /> Historique</Link>}
    </nav>
    {profile.retention !== 'level' && streak > 0 && <p className="text-label-lg text-primary">{streak} {streak === 1 ? 'jour de pratique' : 'jours de suite'}</p>}
    <section className="grid gap-md" aria-label="Résultats">
      {relevant.map(item => {
        const { multipleChoice, writing, checkpoint } = levelAssessments[item]
        const bilan = levelBilan(item, profile.results)
        const oldBilan = profile.results[checkpoint.id] && !currentResult(profile.results, checkpoint.id) ? profile.results[checkpoint.id] : null
        return <article className={sheet} key={item}>
          <div className="flex flex-wrap items-center justify-between gap-sm">
            <h2 className="font-headline text-headline-sm">Résultats · {item}</h2>
            <Link href={`/bilan/${item.toLowerCase()}`} className={secondary}>Voir le bilan {item} <Icon name="arrow_forward" /></Link>
          </div>
          <dl className="mt-sm grid gap-xs text-body-md">
            {[...courseLessons[item], ...[multipleChoice, writing].filter(task => currentResult(profile.results, task.id))].map(task => {
              const result = currentResult(profile.results, task.id)
              return <div key={task.id} className="flex flex-wrap justify-between gap-x-sm">
                <dt className="text-light-on-surface-variant">{task.title}</dt>
                <dd>{result ? `${result.best} / ${task.questions.length}` : 'À faire'}</dd>
              </div>
            })}
            {bilan.sections.map(section => <div key={section.kind} className="flex flex-wrap justify-between gap-x-sm">
              <dt className="text-light-on-surface-variant">{section.title} · bilan</dt>
              <dd>{section.score === null ? 'À faire' : `${section.score} / ${section.total}${section.passed ? ' · Validée' : ''}`}</dd>
            </div>)}
            {oldBilan && <div className="flex flex-wrap justify-between gap-x-sm"><dt className="text-light-on-surface-variant">Ancien bilan écrit</dt><dd>{oldBilan.best} / 6</dd></div>}
          </dl>
        </article>
      })}
    </section>
  </Page>
}

export function ReviewNotebook({ profile }: { profile: Profile }) {
  return <Page narrow>
    <PageHeader title="Carnet de révision" action={<Link href="/suivi" className={secondary}><Icon name="arrow_back" /> Retour au suivi</Link>} />
    {profile.corrections.length ? <ul className="grid gap-sm">
      {profile.corrections.map(item => <li key={item.id} className={`${sheet} flex flex-wrap items-start justify-between gap-sm`}>
        <div className="flex flex-col gap-xs"><strong lang="en">{item.improved}</strong><p className="text-body-md text-light-on-surface-variant">{item.explanation} Au lieu de « <span lang="en">{item.original}</span> ».</p></div>
        <Listen text={item.improved} title="Écouter la correction" label="Écouter" variant="revision" />
      </li>)}
    </ul> : <Empty icon="bookmarks" title="Ton carnet est vide" detail="Tes corrections apparaîtront ici après les échanges avec le coach." />}
  </Page>
}

export function SessionHistory({ profile }: { profile: Profile }) {
  const [viewed, setViewed] = useState<string | null>(null)
  return <Page narrow>
    <PageHeader title="Historique des séances" action={<Link href="/suivi" className={secondary}><Icon name="arrow_back" /> Retour au suivi</Link>} />
    {profile.history.length ? <ul className="grid gap-sm">
      {profile.history.map(record => <li className={sheet} key={record.id}>
        <button type="button" className="flex w-full flex-wrap items-center justify-between gap-sm rounded text-left text-title-sm" aria-expanded={viewed === record.id} onClick={() => setViewed(viewed === record.id ? null : record.id)}>
          {record.title} <small>{dateFormat.format(new Date(record.date))}</small>
        </button>
        {viewed === record.id && <div className="mt-sm flex flex-col gap-xs rounded-md bg-soft-blue p-md">
          {record.messages.map(message => <p key={message.id}><strong className="text-label-sm text-primary">{message.role === 'coach' ? 'Le coach' : 'Toi'}</strong> <span lang="en">{message.text}</span></p>)}
        </div>}
      </li>)}
    </ul> : <Empty icon="history" title="Aucune séance enregistrée" detail="Les transcriptions conservées dans les réglages apparaîtront ici." />}
  </Page>
}
