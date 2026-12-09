import { levelGoals, levelLabels, lessonsForLevel, type Lesson, type Level } from '../lib/catalog'
import { LevelPicker } from './level-picker'
import { Icon, Page, PageHeader, secondary, sheet } from './ui'

const practiceLinks = [
  { view: 'session', title: 'Conversation libre', icon: 'graphic_eq', tone: 'bg-soft-blue text-primary' },
  { view: 'scenarios', title: 'Jeux de rôle', icon: 'theater_comedy', tone: 'bg-mint text-light-on-tertiary-container' },
  { view: 'professional', title: 'Anglais professionnel', icon: 'work', tone: 'bg-soft-butter text-light-on-warning-container' },
  { view: 'pronunciation', title: 'Prononciation', icon: 'record_voice_over', tone: 'bg-soft-lilac text-light-on-secondary-container' },
] as const

export type PracticeDestination = (typeof practiceLinks)[number]['view']

export function LearningPath({ level, savedLevel, completed, onLevelChange, onSaveLevel, onLesson, onPractice, onDiagnostic }: {
  level: Level
  savedLevel: Level | null
  completed: string[]
  onLevelChange: (level: Level) => void
  onSaveLevel: (level: Level) => void
  onLesson: (lesson: Lesson) => void
  onPractice: (view: PracticeDestination) => void
  onDiagnostic: () => void
}) {
  const lessons = lessonsForLevel(level)
  const finished = lessons.filter(lesson => completed.includes(lesson.id)).length
  const next = lessons.find(lesson => !completed.includes(lesson.id)) ?? lessons[0]
  const goal = levelGoals[level]
  return <Page>
    <PageHeader overline="Programme CECRL" title="Parcours d’anglais"
      action={<button type="button" className={secondary} onClick={onDiagnostic}><Icon name="fact_check" className="text-primary" /> Évaluer mon niveau</button>} />

    <div className="flex flex-col gap-md">
      <LevelPicker value={level} onChange={onLevelChange} />
      <section aria-label={`Parcours ${level}`} className="grid gap-lg rounded-xl bg-primary p-lg text-light-on-primary md:grid-cols-[minmax(0,3fr)_minmax(215px,2fr)] md:items-end lg:p-xl">
        <div className="flex min-w-0 flex-col gap-sm">
          <span className="text-label-lg text-soft-blue">{level} · {levelLabels[level]}</span>
          <h2 className="font-headline text-headline-md text-light-on-primary">{goal.title}</h2>
          <p className="max-w-prose text-pretty text-body-md text-soft-blue">{goal.detail}</p>
          <div className="mt-xs flex flex-wrap items-center gap-sm">
            <button type="button" className="inline-flex min-h-[44px] items-center justify-center gap-sm rounded-full bg-light-surface px-lg py-sm text-label-lg text-primary hover:bg-soft-blue focus-visible:outline-white" onClick={() => onLesson(next)}>
              {finished === lessons.length ? 'Revoir le parcours' : finished ? 'Continuer le parcours' : 'Commencer le parcours'} <Icon name="arrow_forward" />
            </button>
            {savedLevel === level ? <span className="flex items-center gap-xs px-sm py-xs text-label-sm"><Icon name="check_circle" size={16} /> Ton niveau</span>
              : <button type="button" className="inline-flex min-h-[44px] items-center rounded-full bg-pressed px-md text-label-sm hover:bg-charcoal focus-visible:outline-white" onClick={() => onSaveLevel(level)}>Utiliser ce niveau</button>}
          </div>
        </div>
        <div className="flex flex-col gap-sm rounded-md bg-pressed p-md">
          <div className="flex items-baseline justify-between gap-sm">
            <span className="text-label-sm text-soft-blue">Leçons terminées</span>
            <span className="text-title-sm tabular-nums">{finished} / {lessons.length}</span>
          </div>
          <progress className="h-2 w-full overflow-hidden rounded-full bg-primary [&::-webkit-progress-bar]:bg-primary [&::-webkit-progress-value]:bg-mint [&::-moz-progress-bar]:bg-mint" value={finished} max={lessons.length} aria-label={`Leçons terminées au niveau ${level}`} />
        </div>
      </section>
    </div>

    <section className="flex flex-col gap-md" aria-labelledby="path-lessons">
      <h2 id="path-lessons" className="font-headline text-headline-md">Leçons du niveau {level}</h2>
      <div className="grid gap-md sm:grid-cols-2">
        {lessons.map(lesson => {
          const done = completed.includes(lesson.id)
          return <article key={lesson.id} className={`${sheet} flex flex-col gap-md`}>
            <div className="flex flex-wrap items-center justify-between gap-xs">
              <span className="flex items-center gap-xs text-label-sm text-primary"><Icon name="menu_book" size={16} /> {lesson.domain}</span>
              {done && <span className="inline-flex items-center gap-xs rounded-full bg-mint px-sm py-xs text-label-sm text-light-on-tertiary-container"><Icon name="check_circle" size={16} /> Terminée</span>}
            </div>
            <div className="flex flex-1 flex-col gap-xs">
              <h3 className="font-headline text-headline-sm">{lesson.title}</h3>
              <p className="text-body-md text-light-on-surface-variant">{lesson.detail}</p>
            </div>
            <button type="button" className={`${secondary} self-start`} aria-label={`${done ? 'Revoir' : 'Commencer'} « ${lesson.title} »`} onClick={() => onLesson(lesson)}>
              {done ? 'Revoir la leçon' : 'Commencer la leçon'} <Icon name="arrow_forward" className="text-primary" />
            </button>
          </article>
        })}
      </div>
    </section>

    <section className="flex flex-col gap-md" aria-labelledby="path-practice">
      <h2 id="path-practice" className="font-headline text-headline-md">Pratiquer au niveau {level}</h2>
      <div className="grid gap-sm sm:grid-cols-2 lg:grid-cols-4">
        {practiceLinks.map(({ view, title, icon, tone }) => <button key={view} type="button" onClick={() => onPractice(view)}
          className="flex min-h-[64px] items-center gap-sm rounded-md border border-line bg-light-surface px-md py-sm text-left text-label-lg hover:border-primary">
          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded ${tone}`}><Icon name={icon} /></span>
          <span className="flex-1">{title}</span>
          <Icon name="chevron_right" className="text-primary" />
        </button>)}
      </div>
    </section>
  </Page>
}
