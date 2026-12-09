'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { type Level } from '../lib/catalog'
import { placement, type Assessment } from '../lib/curriculum'
import type { CourseLesson } from '../lib/course'
import { estimateLevel, nextLevel } from '../lib/learning'
import { levelBilan } from '../lib/bilan'
import { productionForLevel, type ProductionMode } from '../lib/cefr'
import { checkpointIsAvailable, courseUnitHref, practiceStepHref } from '../lib/learning-routes'
import { bilanIsAvailable, lessonIsAvailable, nextPractice } from '../lib/practice-plan'
import { AssessmentScreen } from './assessment'
import { LevelBackLink, LevelObjectives, OralLessons, PracticeEntry } from './atelier-program'
import { CourseMap } from './course-map'
import { ShortLesson } from './short-lesson'
import { Situations } from './situations'
import { AtelierSettings } from './atelier-settings'
import { LearningProgress, ReviewNotebook, SessionHistory } from './learning-progress'
import { ProductionScreen } from './production'
import { Placement } from './placement'
import { Pronunciation } from './pronunciation'
import { Empty, Icon, Page, PageHeader, primary, secondary } from './ui'
import { useWorkspace } from './workspace'

export function ProgramIndexPage() {
  const { activeLevel } = useWorkspace()
  return <ProgramPage level={activeLevel} section="overview" />
}

export function ProgramPage({ level, section, unitSlug }: {
  level: Level
  section: 'overview' | 'objectifs' | 'lecons' | 'comprehension' | 'exercices'
  unitSlug?: string
}) {
  const { profile, activeLevel, promote } = useWorkspace()
  if (section === 'objectifs') return <LevelObjectives level={level} />
  if (section === 'lecons') return <OralLessons level={level} profile={profile} />
  if (section === 'comprehension' || section === 'exercices') return <PracticeEntry level={level} profile={profile} writing={section === 'exercices'} />
  return <CourseMap level={level} activeLevel={activeLevel} profile={profile} unitSlug={unitSlug} onPromote={promote} />
}

export function SituationsPage({ level, professional }: { level: Level; professional: boolean }) {
  const router = useRouter()
  return <Situations level={level} professional={professional} onLevel={target =>
    router.push(`/atelier/situations/${target.toLowerCase()}${professional ? '/professionnel' : ''}`)} />
}

export function ShortLessonPage({ lesson }: { lesson: CourseLesson }) {
  const { activeLevel, profile, scoreExercise, follow, setLessonActivity } = useWorkspace()
  const { level } = lesson
  const backHref = level === activeLevel ? '/' : courseUnitHref(level, lesson.unitSlug)
  if (!lessonIsAvailable(profile, lesson, activeLevel)) return <Page narrow>
    <Empty icon="lock" title="Leçon à débloquer"
      detail="Termine les étapes précédentes pour ouvrir cette leçon."
      action={<Link href={backHref} className={primary}>Retour au parcours</Link>} />
  </Page>
  return <ShortLesson key={lesson.id} lesson={lesson} backHref={backHref} onComplete={score => scoreExercise(lesson, score)} onActivity={setLessonActivity}
    onContinue={() => follow(nextPractice(profile, level), level)} />
}

export function ExercisePage({ task }: { task: Assessment }) {
  const { activeLevel, profile, scoreExercise, promote, setLessonActivity } = useWorkspace()
  if (task.kind === 'checkpoint' && !bilanIsAvailable(profile, task.level, activeLevel)) return <LevelBilanPage level={task.level} />

  const level = task.kind === 'placement' ? activeLevel : task.level
  const courseHref = level === activeLevel ? '/parcours' : `/parcours/${level.toLowerCase()}`
  const back = task.kind === 'checkpoint' ? { href: `/bilan/${level.toLowerCase()}`, label: 'Retour au bilan' }
    : { href: courseHref, label: 'Retour au parcours' }
  const next = nextPractice(profile, level)
  return <AssessmentScreen key={task.id} assessment={task} back={back} onActivity={setLessonActivity}
    onFinish={score => scoreExercise(task, score.correct)} resultActions={() => {
      if (task.kind === 'checkpoint') return <Link className={primary} href={back.href}>Voir le bilan {level} <Icon name="arrow_forward" /></Link>
      if (next.kind === 'advance' && level === activeLevel) return <button type="button" className={primary} onClick={promote}>{next.title} <Icon name="arrow_forward" /></button>
      const href = next.kind === 'advance' || next.id === task.id ? courseHref : practiceStepHref(next, level)
      return <Link href={href} className={primary}>Continuer <Icon name="arrow_forward" /></Link>
    }} />
}

export function DiagnosticPage() {
  const { profile, begin } = useWorkspace()
  return <AssessmentScreen assessment={placement} back={{ href: '/suivi', label: 'Retour au suivi' }} resultActions={score => {
    const estimate = estimateLevel(score)
    return <>
      {profile.placementSkipped
        ? <button type="button" className={primary} onClick={() => begin(estimate)}>Adopter le niveau {estimate}</button>
        : <Link href={`/parcours/${estimate.toLowerCase()}`} className={primary}>Explorer le niveau {estimate}</Link>}
      <Link href="/diagnostic/coach" className={secondary}><Icon name="graphic_eq" /> Diagnostic libre avec le coach</Link>
    </>
  }} />
}

export function CoachDiagnosticPage() {
  const { coach } = useWorkspace()
  const router = useRouter()
  return <Placement live={coach === 'codex' || coach === 'realtime'} browserVoice={coach === 'codex'}
    onLevel={level => router.push(`/parcours/${level.toLowerCase()}`)} />
}

export function PronunciationPage({ chosenLevel, lesson }: { chosenLevel: Level | null; lesson: string | null }) {
  const { activeLevel, coach, browserVoice, pronunciationAvailable } = useWorkspace()
  const router = useRouter()
  const level = chosenLevel ?? activeLevel
  return <Pronunciation key={`${level}-${lesson ?? ''}`} level={level} first={lesson}
    onLevelChange={target => router.push(`/prononciation?niveau=${target}`)}
    enabled={coach !== 'codex' && pronunciationAvailable} browserVoice={browserVoice && (coach === 'codex' || !pronunciationAvailable)} />
}

export function ProgressPage() {
  const { profile, activeLevel } = useWorkspace()
  return <LearningProgress profile={profile} level={activeLevel} />
}

export function SettingsPage() {
  const { profile, activeLevel, coach, browserVoice, dailyPractice, checkCoach, applyRetention, eraseProfile } = useWorkspace()
  return <AtelierSettings profile={profile} level={activeLevel} coach={coach} browserVoice={browserVoice}
    hasTimedPractice={dailyPractice.lessonSeconds + dailyPractice.oralSeconds > 0}
    checkCoach={checkCoach} applyRetention={applyRetention} onErase={eraseProfile} />
}

export function LevelBilanPage({ level }: { level: Level }) {
  const { activeLevel, profile, promote } = useWorkspace()
  const available = bilanIsAvailable(profile, level, activeLevel)
  const { sections, ready } = levelBilan(level, profile.results)
  const next = nextLevel(level)
  return <Page narrow>
    <PageHeader overline={`Parcours ${level}`} title={`Bilan de niveau ${level}`} action={<LevelBackLink level={level} />} />
    {available ? <>
      <p className="text-body-md text-light-on-surface-variant">Valide les trois parties pour terminer ce niveau dans Parlé.</p>
      <ol className="flex flex-col gap-sm">
        {sections.map(section => <li key={section.kind} className="flex flex-wrap items-center justify-between gap-md rounded-xl border border-line bg-light-surface p-md">
          <div className="flex flex-col gap-xs">
            <h2 className="font-headline text-headline-sm">{section.title}</h2>
            <p className="text-body-md text-light-on-surface-variant">
              {section.score === null ? 'À faire' : `${section.score} / ${section.total} · ${section.passed ? 'Validée' : 'À retravailler'}`}
            </p>
            <p className="text-label-sm text-light-on-surface-variant">{section.kind === 'questions' ? 'Seuil de 5 bonnes réponses sur 6' : 'Tâche accomplie et au moins 2 critères sur 3'}</p>
          </div>
          <Link className={secondary} href={section.href} aria-label={`Ouvrir ${section.title.toLowerCase()}`}>Ouvrir <Icon name="arrow_forward" /></Link>
        </li>)}
      </ol>
      {ready && <section className="flex flex-wrap items-center justify-between gap-md rounded-xl bg-mint p-md text-light-on-tertiary-container">
        <h2 className="font-headline text-headline-sm">Bilan {level} validé</h2>
        {next && level === activeLevel && <button className={primary} type="button" onClick={promote}>Passer en {next} <Icon name="arrow_forward" /></button>}
      </section>}
    </> : <Empty icon="lock" title="Bilan à débloquer" detail={checkpointIsAvailable(level, activeLevel)
      ? 'Termine les unités de ce niveau pour ouvrir son bilan.'
      : `Ce bilan devient accessible quand tu atteins le niveau ${level} et termines ses unités.`}
      action={<Link className={primary} href={level === activeLevel ? '/' : `/parcours/${level.toLowerCase()}`}>Ouvrir le parcours</Link>} />}
  </Page>
}

export function ProductionPage({ level, mode }: { level: Level; mode: ProductionMode }) {
  const { activeLevel, profile, scoreProduction, setLessonActivity } = useWorkspace()
  const task = productionForLevel(level)[mode]
  if (!bilanIsAvailable(profile, level, activeLevel)) return <LevelBilanPage level={level} />
  return <ProductionScreen key={task.id} task={task} onGrade={review => scoreProduction(task, review)} onActivity={setLessonActivity} />
}

export function ReviewNotebookPage() {
  const { profile } = useWorkspace()
  return <ReviewNotebook profile={profile} />
}

export function HistoryPage() {
  const { profile } = useWorkspace()
  return <SessionHistory profile={profile} />
}
