import Link from 'next/link'
import { levelLabels, levels, type Level } from '../lib/catalog'
import { courseUnitHref, practiceStepHref } from '../lib/learning-routes'
import { bilanIsAvailable, practicePlan } from '../lib/practice-plan'
import { practiceStreak, type Profile } from '../lib/profile'
import { artwork } from '../lib/stitch-artwork'
import { DailyPracticeCard } from './daily-practice-card'
import { Icon, Page, primary, secondary, sheet } from './ui'

const courseArt = { A1: artwork.coach, A2: artwork.restaurant, B1: artwork.travel, B2: artwork.interview, C1: artwork.interview }

export function CourseMap({ level, activeLevel, profile, unitSlug, onPromote }: {
  level: Level; activeLevel: Level; profile: Profile; unitSlug?: string; onPromote: () => void
}) {
  const { units, currentUnit, steps, next, ready } = practicePlan(profile, level)
  const currentLevel = level === activeLevel
  const future = levels.indexOf(level) > levels.indexOf(activeLevel)
  const selectedUnit = units.find(unit => unit.slug === unitSlug) ?? currentUnit
  const position = units.indexOf(selectedUnit) + 1
  const completedUnits = units.filter(unit => unit.progress.every(item => item.completed)).length
  const showBilan = position === units.length
  const unitSteps = showBilan ? [...selectedUnit.progress, steps[steps.length - 1]] : selectedUnit.progress
  const allowBilan = showBilan && bilanIsAvailable(profile, level, activeLevel)
  const streak = practiceStreak(profile.days)

  return <Page>
    <header className="flex flex-wrap items-end justify-between gap-md">
      <h1 className="font-headline text-display-lg-mobile lg:text-display-lg">Apprendre</h1>
      {streak > 0 && <span className="inline-flex min-h-11 items-center gap-xs rounded-full bg-soft-butter px-md text-label-lg text-light-on-warning-container">
        <Icon name="local_fire_department" size={20} /> {streak} {streak === 1 ? 'jour de pratique' : 'jours de suite'}
      </span>}
    </header>
    <div className="grid items-start gap-lg lg:grid-cols-[minmax(0,1fr)_276px] lg:[grid-template-areas:'unit_daily'_'unit_levels'] lg:grid-rows-[auto_1fr]">
      <div className="lg:[grid-area:daily]"><DailyPracticeCard /></div>
      <div className="flex min-w-0 flex-col gap-lg lg:[grid-area:unit]">
        <section className="grid items-center gap-md overflow-hidden rounded-xl bg-primary p-lg text-light-on-primary sm:grid-cols-[minmax(0,1fr)_120px] sm:p-xl xl:grid-cols-[minmax(0,1fr)_150px]">
          <div className="flex min-w-0 flex-col items-start gap-sm">
            <span className="text-label-lg text-soft-blue">{level} · Unité {position} sur {units.length}</span>
            <h2 className="text-pretty font-headline text-headline-md">{selectedUnit.title}</h2>
            <p className="text-pretty text-body-md text-soft-blue">{selectedUnit.goal}</p>
            {currentLevel && ready && (next.kind === 'advance'
              ? <button className={`${secondary} mt-xs`} onClick={onPromote} type="button">{next.title} <Icon name="arrow_forward" /></button>
              : <Link className={`${secondary} mt-xs`} href={practiceStepHref(next, level)}>Ouvrir la conversation <Icon name="arrow_forward" /></Link>)}
            {!currentLevel && <Link href="/" className="inline-flex min-h-11 items-center gap-xs text-label-lg text-light-on-primary underline underline-offset-4">Revenir au niveau {activeLevel}</Link>}
            {currentLevel && selectedUnit !== currentUnit && !ready && <Link href="/" className="inline-flex min-h-11 items-center gap-xs text-label-lg text-light-on-primary underline underline-offset-4">Reprendre mon parcours</Link>}
          </div>
          <img alt="" src={courseArt[level]} className="hidden aspect-square w-full rounded-lg object-cover ring-1 ring-white/20 sm:block" />
        </section>

        <ol aria-label={`Leçons de l’unité ${position}`} className="isolate flex flex-col gap-sm">
          {unitSteps.map(({ step, completed }, index) => {
            const current = !future && step.id === next.id
            const available = !future && (current || completed || (step.kind === 'bilan' ? allowBilan : ready))
            const kind = step.kind === 'bilan' ? 'Bilan de niveau' : step.review ? 'Révision' : 'Leçon'
            const icon = completed ? 'check' : !available ? 'lock' : step.kind === 'bilan' ? 'flag' : step.review ? 'replay' : 'play_arrow'
            return <li key={step.id} aria-current={current ? 'step' : undefined} className="relative grid grid-cols-[44px_minmax(0,1fr)] items-start gap-sm sm:grid-cols-[56px_minmax(0,1fr)] sm:gap-md">
              {index < unitSteps.length - 1 && <span aria-hidden="true" className="absolute -bottom-sm left-[21px] top-8 -z-10 w-0.5 bg-line sm:left-[27px]" />}
              <span className={`relative mt-xs flex h-11 w-11 items-center justify-center rounded-lg border sm:h-14 sm:w-14 ${completed ? 'border-line bg-mint text-light-on-tertiary-container' : current ? 'border-primary bg-primary text-light-on-primary ring-4 ring-soft-blue' : 'border-line bg-light-surface text-light-on-surface-variant'}`}>
                <Icon name={icon} size={24} />
              </span>
              <div className={`flex min-w-0 flex-wrap items-center justify-between gap-sm rounded-xl border px-md py-sm sm:px-lg ${current ? 'border-primary bg-light-surface shadow-sm' : 'border-line bg-light-surface-container-low'}`}>
                <div className="min-w-0 flex-1">
                  <p className="text-label-sm text-light-on-surface-variant">{kind}{completed && <span>{step.kind === 'bilan' ? ' · Validé' : ' · Terminée'}</span>}{!available && <span className="sr-only"> · À débloquer</span>}</p>
                  <h3 id={`parcours-${step.id}`} className="text-pretty font-headline text-headline-sm">{step.title}</h3>
                  {current && step.kind === 'lesson' && <p className="text-body-md text-light-on-surface-variant">{step.questions.length} exercices</p>}
                </div>
                {current ? <Link href={practiceStepHref(step, level)} aria-describedby={`parcours-${step.id}`} className={`${primary} w-full min-[440px]:w-auto`}>
                  {step.kind === 'bilan' ? 'Ouvrir le bilan' : 'Commencer'} <Icon name="arrow_forward" />
                </Link> : available && <Link href={practiceStepHref(step, level)} aria-describedby={`parcours-${step.id}`} className="inline-flex min-h-11 items-center gap-xs rounded px-sm text-label-sm text-primary hover:bg-soft-blue">
                  {completed && step.kind === 'lesson' ? 'Rejouer' : 'Ouvrir'} <Icon name="chevron_right" size={16} />
                </Link>}
              </div>
            </li>
          })}
        </ol>
      </div>

      <aside className={`${sheet} flex flex-col gap-md lg:[grid-area:levels]`} aria-label="Niveau et progression">
        <div>
          <h2 className="font-headline text-headline-sm">Unités {level}</h2>
          <p className="mt-xs text-body-md text-light-on-surface-variant">{completedUnits} / {units.length} unités terminées</p>
        </div>
        <ol aria-label={`Unités du niveau ${level}`} className="flex flex-col gap-xs">
          {units.map(unit => {
            const complete = unit.progress.every(item => item.completed)
            const open = !future && (ready || complete || unit === currentUnit)
            const selected = unit === selectedUnit
            return <li key={unit.slug}><Link href={courseUnitHref(level, unit.slug)} aria-current={selected ? 'page' : undefined}
              className={`flex min-h-11 items-center gap-sm rounded-md px-sm py-xs text-label-sm ${selected ? 'bg-soft-blue text-primary' : 'text-light-on-surface-variant hover:bg-light-surface-container-low'}`}>
              <Icon name={complete ? 'check_circle' : open ? 'menu_book' : 'lock'} size={17} /> {unit.title}
              <span className="sr-only">{complete ? ' · Terminée' : open ? ' · Disponible' : ' · À débloquer'}</span>
            </Link></li>
          })}
        </ol>
        <details className="border-t border-line pt-xs">
          <summary className="min-h-11 cursor-pointer py-sm text-label-lg text-light-on-surface-variant">Autres niveaux</summary>
          <ul aria-label="Niveaux du CECRL" className="flex flex-wrap gap-xs">
            {levels.filter(item => item !== level).map(item => <li key={item}><Link href={item === activeLevel ? '/' : `/parcours/${item.toLowerCase()}`} className={secondary}>
              {item}<span className="sr-only"> {levelLabels[item]}</span>
            </Link></li>)}
          </ul>
        </details>
        <Link href={`/parcours/${level.toLowerCase()}/objectifs`} className="inline-flex min-h-11 items-center gap-xs text-label-sm text-primary hover:underline">
          <Icon name="menu_book" /> Objectifs CECRL
        </Link>
        {!future && <Link href={`/parcours/${level.toLowerCase()}/lecons`} className="inline-flex min-h-11 items-center gap-xs text-label-sm text-primary hover:underline">
          <Icon name="mic" /> Parler avec le coach
        </Link>}
        <Link href="/book2" className="inline-flex min-h-11 items-center gap-xs text-label-sm text-primary hover:underline">
          <Icon name="record_voice_over" /> Exercices book2
        </Link>
      </aside>
    </div>
  </Page>
}
