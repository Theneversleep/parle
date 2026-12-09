'use client'

import { practiceStreak, type Profile } from '../lib/profile'
import { lessonsForLevel, type Level, type Scenario } from '../lib/catalog'
import { Icon, Page, PageHeader, secondary } from './ui'
import { artwork } from '../lib/stitch-artwork'

const dateLabel = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', month: 'long', day: 'numeric' })

const exercises = [
  { icon: 'theater_comedy', tone: 'bg-mint text-light-on-tertiary-container', title: 'Jeux de rôle',
    description: 'Mets ton anglais en pratique dans des situations du quotidien.', cta: 'Voir les scènes', view: 'scenarios' },
  { icon: 'menu_book', tone: 'bg-soft-lilac text-light-on-secondary-container', title: 'Parcours d’anglais',
    description: 'Avance avec des leçons guidées et des objectifs pour chaque niveau.', cta: 'Ouvrir le parcours', view: 'path' },
  { icon: 'record_voice_over', tone: 'bg-soft-blue text-primary', title: 'Prononciation',
    description: 'Écouter, répéter et comparer tes mots à la phrase modèle.', cta: 'Lancer l’atelier vocal', view: 'pronunciation' },
] as const

type HomeView = 'placement' | 'scenarios' | 'professional' | 'path' | 'pronunciation' | 'revision' | 'settings'

export function Home({ profile, level, scene, coachStatus, onView, onSpeak, onScenario }: {
  profile: Profile
  level: Level
  scene: Scenario
  coachStatus: 'available' | 'unavailable' | 'loading'
  onView: (view: HomeView) => void
  onSpeak: () => void
  onScenario: () => void
}) {
  const date = dateLabel.format(new Date())
  const streak = practiceStreak(profile.days)
  const lessons = lessonsForLevel(level)
  const completed = lessons.filter(lesson => profile.completed.includes(lesson.id)).length
  const percentage = Math.round(completed / lessons.length * 100)
  const count = profile.corrections.length
  return <Page>
    <PageHeader home overline={`${date.charAt(0).toUpperCase()}${date.slice(1)} · Pratique vocale`} title="Ton atelier d’anglais"
      action={<button className={secondary} onClick={() => onView('placement')}><Icon name="fact_check" className="text-primary" /> Tester mon niveau (A1–C1)</button>} />

    <section aria-label="Coaching en direct et progression" className="grid grid-cols-1 items-stretch gap-lg lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <div className="grid grid-cols-1 items-center gap-lg overflow-hidden rounded-xl bg-primary p-lg text-light-on-primary md:grid-cols-[minmax(0,1.5fr)_minmax(0,0.7fr)] lg:p-xl">
        <div className="flex flex-col gap-md">
          <span className="inline-flex items-center gap-xs self-start rounded-full bg-pressed px-md py-xs text-label-sm"><Icon name="graphic_eq" size={16} /> {coachStatus === 'available' ? 'Coach IA en direct' : coachStatus === 'loading' ? 'Vérification du coach…' : 'Coach indisponible'}</span>
          <h2 className="font-headline text-headline-md text-light-on-primary">Pratique ton anglais en direct</h2>
          <p className="text-pretty text-body-lg text-soft-blue">Parle librement ou pratique en situation au micro ou au clavier.</p>
          <div className="flex flex-wrap items-center gap-sm pt-xs">
            <button type="button" className="inline-flex min-h-[44px] items-center justify-center gap-sm rounded-full bg-light-surface px-lg py-sm text-label-lg text-primary hover:bg-soft-blue focus-visible:outline-white" onClick={onSpeak}><Icon name="mic" /> Parler maintenant</button>
            <button type="button" className="inline-flex min-h-[44px] items-center justify-center gap-sm rounded-full bg-pressed px-md py-sm text-label-lg text-light-on-primary hover:bg-charcoal focus-visible:outline-white" onClick={onScenario}>{scene.title}</button>
          </div>
        </div>
        <div className="flex justify-center md:justify-end">
          <img src={artwork.coach} alt="Jeune adulte souriant avec un casque audio prêt à pratiquer l’anglais"
            className="h-56 w-56 rounded-xl object-cover lg:h-64 lg:w-64" />
        </div>
      </div>

      <div className="flex flex-col justify-between gap-lg rounded-xl border border-line bg-light-surface p-lg">
        <div className="flex flex-col gap-md">
          <div className="flex flex-wrap items-center justify-between gap-sm">
            <h2 className="font-headline text-headline-sm">Ta progression</h2>
            <span className="rounded-full bg-soft-butter px-md py-xs text-label-sm text-light-on-warning-container">Série · {streak} {streak === 1 ? 'jour' : 'jours'}</span>
          </div>
          <div className="flex items-baseline justify-between gap-sm rounded-md border border-line bg-light-surface-container-low p-md">
            <span className="text-body-md text-light-on-surface-variant">Niveau actuel</span>
            <span className="font-headline text-headline-md text-primary">{profile.level ?? '–'}</span>
          </div>
          <div className="flex flex-col gap-xs">
            <div className="flex items-center justify-between text-body-md">
              <span className="text-light-on-surface-variant">Leçons terminées · {level}</span><span className="text-title-sm tabular-nums">{completed} / {lessons.length}</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-soft-blue" role="progressbar" aria-valuenow={percentage} aria-valuemin={0} aria-valuemax={100} aria-label={`${completed} leçons terminées sur ${lessons.length}`}>
              <div className="h-full rounded-full bg-primary" style={{ width: `${percentage}%` }} />
            </div>
          </div>
        </div>
        <button type="button" className="inline-flex min-h-[44px] w-full items-center justify-between rounded-full border border-line bg-light-surface-container-low px-md py-sm text-label-lg hover:bg-soft-blue" onClick={() => onView('revision')}>
          <span>{count} {count === 1 ? 'expression' : 'expressions'} à réviser</span><Icon name="arrow_forward" className="text-primary" />
        </button>
      </div>
    </section>

    <section aria-label="Parcours de pratique" className="flex flex-col gap-md">
      <div className="flex flex-wrap items-center justify-between gap-sm">
        <h2 className="font-headline text-headline-md">Choisir un exercice</h2>
        <button type="button" className={secondary} onClick={() => onView('professional')}><Icon name="work" className="text-primary" /> Anglais professionnel</button>
      </div>
      <div className="grid grid-cols-1 items-stretch gap-lg md:grid-cols-3">
        {exercises.map(({ title, description, view, tone, icon, cta }) => <button key={view} type="button" onClick={() => onView(view)}
          className="flex h-full flex-col justify-between gap-lg rounded-xl border border-line bg-light-surface p-lg text-left transition-colors duration-state-change hover:border-primary">
          <span className="flex flex-col gap-md">
            <span className={`flex h-12 w-12 items-center justify-center rounded ${tone}`}><Icon name={icon} size={24} /></span>
            <span className="flex flex-col gap-xs"><strong className="font-headline text-headline-sm">{title}</strong><span className="text-body-md text-light-on-surface-variant">{description}</span></span>
          </span>
          <span className="inline-flex items-center gap-xs text-label-lg text-primary">{view === 'path' ? `${cta} ${level}` : cta} <Icon name="arrow_forward" /></span>
        </button>)}
      </div>
    </section>
    <button className={`${secondary} lg:hidden`} onClick={() => onView('settings')}><Icon name="tune" /> Réglages</button>
  </Page>
}
