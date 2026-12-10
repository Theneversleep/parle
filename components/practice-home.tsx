'use client'

import Link from 'next/link'
import { free } from '../lib/catalog'
import { workshopHref } from '../lib/learning-routes'
import { DailyPracticeCard } from './daily-practice-card'
import { Icon, Page, PageHeader, secondary, sheet } from './ui'
import { useWorkspace } from './workspace'

export function PracticeHome() {
  const { activeLevel, session, hasOpenedWorkshop } = useWorkspace()
  const situations = `/atelier/situations/${activeLevel.toLowerCase()}`
  const choices = [
    { href: workshopHref(free, activeLevel), title: 'Conversation libre', detail: 'Choisis ton sujet et échange avec le coach au micro ou au clavier.', icon: 'graphic_eq', tone: 'bg-soft-blue text-primary' },
    { href: situations, title: 'Situations du quotidien', detail: 'Entraîne-toi à parler dans une situation concrète.', icon: 'theater_comedy', tone: 'bg-mint text-light-on-tertiary-container' },
    { href: `${situations}/professionnel`, title: 'Anglais professionnel', detail: 'Pratique des échanges dans un contexte de travail.', icon: 'work', tone: 'bg-soft-lilac text-light-on-secondary-container' },
    { href: '/book2', title: 'Exercices book2', detail: 'Traduis, écoute et répète des phrases en anglais UK.', icon: 'record_voice_over', tone: 'bg-soft-butter text-light-on-warning-container' },
  ]
  return <Page>
    <PageHeader overline={`Pratique · ${activeLevel}`} title="Atelier" />
    {hasOpenedWorkshop && session.activity.kind !== 'lesson' && <section className={`${sheet} flex flex-wrap items-center justify-between gap-md`}>
      <div><p className="text-label-sm text-light-on-surface-variant">Séance en cours</p><h2 className="font-headline text-headline-sm">{session.activity.title}</h2></div>
      <Link href={workshopHref(session.activity, session.level)} className={secondary}>Reprendre la séance <Icon name="arrow_forward" /></Link>
    </section>}
    <div className="grid items-start gap-lg xl:grid-cols-[minmax(0,1fr)_276px]">
      <ul className="grid gap-md md:grid-cols-2">
        {choices.map(({ href, title, detail, icon, tone }) => <li key={href}>
          <Link href={href} className={`${sheet} flex h-full flex-col items-start gap-sm hover:border-primary`}>
            <span className={`flex h-10 w-10 items-center justify-center rounded ${tone}`}><Icon name={icon} size={22} /></span>
            <h2 className="font-headline text-headline-sm">{title}</h2>
            <p className="text-body-md text-light-on-surface-variant">{detail}</p>
          </Link>
        </li>)}
      </ul>
      <DailyPracticeCard />
    </div>
  </Page>
}
