'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { browserSpeechAvailable } from '../lib/browser-speech'
import { free, type Activity, type Level } from '../lib/catalog'
import type { Assessment } from '../lib/curriculum'
import type { CourseLesson } from '../lib/course'
import type { ProductionReview, ProductionTask } from '../lib/cefr'
import { productionCriteria } from '../lib/cefr'
import { productionMinimum } from '../lib/bilan'
import { activityFromPath, practiceStepHref } from '../lib/learning-routes'
import { nextPractice, type PracticeStep } from '../lib/practice-plan'
import { emptyDailyPractice, readDailyPractice, type DailyPractice } from '../lib/daily-practice'
import { bootstrapLocalData, eraseLocalData, practiceKey, privateKey, queueLocalWrite, readLocalData, saveLocalProfile } from '../lib/local-data-client'
import { advanceLevel, emptyProfile, localDate, readProfile, recordAssessment, recordProduction, rememberSession, retainProfile, setStartingLevel, storageKey, type Correction, type Profile, type Retention, type SessionRecord } from '../lib/profile'
import { AtelierNav } from './atelier-nav'
import { Onboarding } from './onboarding'
import { PracticeSession } from './session'
import { useDailyPractice } from './use-daily-practice'
import { note } from './ui'

type Session = { activity: Activity; level: Level }
type Providers = { codex: boolean; openAI: boolean; pronunciation: boolean }
type Coach = 'codex' | 'realtime' | 'unavailable' | 'loading'
type WorkspaceData = {
  profile: Profile
  activeLevel: Level
  recommendation: PracticeStep
  session: Session
  hasOpenedWorkshop: boolean
  coach: Coach
  browserVoice: boolean
  pronunciationAvailable: boolean
  dailyPractice: ReturnType<typeof useDailyPractice>
  setLessonActivity: (active: boolean) => void
  follow: (step: PracticeStep, level?: Level) => void
  promote: () => void
  begin: (level: Level | null) => void
  scoreExercise: (task: Assessment | CourseLesson, score: number) => void
  scoreProduction: (task: ProductionTask, review: ProductionReview) => void
  checkCoach: () => void
  applyRetention: (retention: Retention) => void
  eraseProfile: () => void
}

const WorkspaceContext = createContext<WorkspaceData | null>(null)

export function useWorkspace() {
  const workspace = useContext(WorkspaceContext)
  if (!workspace) throw new Error('Espace Parlé indisponible')
  return workspace
}

function startingSession(profile: Profile): Session {
  const level = profile.level ?? 'A1'
  const step = nextPractice(profile, level)
  return { activity: step.kind === 'session' ? step.activity : free, level }
}

export function Workspace({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [profile, setProfile] = useState(emptyProfile)
  const [temporaryProgress, setTemporaryProgress] = useState(emptyProfile)
  const [lastSession, setLastSession] = useState(() => startingSession(emptyProfile()))
  const [hasOpenedWorkshop, setHasOpenedWorkshop] = useState(false)
  const [localReady, setLocalReady] = useState(false)
  const [storageError, setStorageError] = useState(false)
  const [initialPractice, setInitialPractice] = useState<DailyPractice | null>(null)
  const lastSavedProfile = useRef<string | null>(null)
  const [providers, setProviders] = useState<Providers | null>(null)
  const [providerCheck, setProviderCheck] = useState(0)
  const [browserVoice, setBrowserVoice] = useState(false)
  const [lessonActive, setLessonActivity] = useState(false)
  const [voiceActive, setVoiceActive] = useState(false)

  const requestedSession = useMemo(() => activityFromPath(pathname), [pathname])
  const lessonOpen = pathname.startsWith('/apprendre/')
  const workshopOpen = Boolean(requestedSession)
  const session = requestedSession ?? lastSession
  const coach = !providers ? 'loading' : providers.codex ? 'codex' : providers.openAI ? 'realtime' : 'unavailable'
  const hasLevel = Boolean(profile.level)
  const privateMode = profile.retention === 'level'
  const dailyPractice = useDailyPractice({
    enabled: localReady && hasLevel, persistent: !privateMode,
    activity: workshopOpen && voiceActive ? 'oral' : !workshopOpen && lessonActive ? 'lesson' : null,
    initialPractice, onStorageError: setStorageError,
  })
  const recordPracticeResult = dailyPractice.recordResult

  useEffect(() => {
    let cancelled = false
    setBrowserVoice(browserSpeechAvailable())
    async function load() {
      let legacyProfile: string | null = null
      let legacyPractice: string | null = null
      try {
        legacyProfile = localStorage.getItem(storageKey)
        legacyPractice = localStorage.getItem(privateKey) === null ? localStorage.getItem(practiceKey) : null
      } catch { /* SQLite can be used without browser storage. */ }

      let loaded: { profile: Profile; practice: DailyPractice }
      let failed = false
      try {
        const state = await readLocalData()
        loaded = state.initialized ? state : await bootstrapLocalData(legacyProfile, legacyPractice)
      } catch {
        loaded = { profile: readProfile(legacyProfile), practice: readDailyPractice(legacyPractice) }
        failed = true
      }
      if (cancelled) return

      const rawProfile = JSON.stringify(loaded.profile)
      lastSavedProfile.current = failed ? null : rawProfile
      try {
        localStorage.setItem(storageKey, rawProfile)
        if (loaded.profile.retention === 'level') {
          localStorage.removeItem(practiceKey)
          localStorage.setItem(privateKey, '1')
        } else {
          localStorage.setItem(practiceKey, JSON.stringify(loaded.practice))
          localStorage.removeItem(privateKey)
        }
      } catch { /* The browser copy is optional; SQLite is the persistent store. */ }
      setInitialPractice(loaded.profile.retention === 'level' ? emptyDailyPractice() : loaded.practice)
      setProfile(loaded.profile)
      setLastSession(startingSession(loaded.profile))
      setStorageError(failed)
      setLocalReady(true)
    }
    void load()
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    if (!localReady || !hasLevel || !workshopOpen) return
    setHasOpenedWorkshop(true)
    if (requestedSession) setLastSession(requestedSession)
  }, [localReady, hasLevel, requestedSession, workshopOpen])

  useEffect(() => {
    if (!hasLevel) return
    const request = new AbortController()
    const unavailable = { codex: false, openAI: false, pronunciation: false }
    void fetch('/api/status', { signal: request.signal })
      .then(result => result.ok ? result.json() : null)
      .then(status => { if (!request.signal.aborted) setProviders(status ?? unavailable) })
      .catch(() => { if (!request.signal.aborted) setProviders(unavailable) })
    return () => request.abort()
  }, [hasLevel, providerCheck])

  useEffect(() => {
    if (!hasLevel || providers?.codex) return
    const check = () => {
      if (document.visibilityState === 'visible') setProviderCheck(previous => previous + 1)
    }
    const timer = window.setInterval(check, 20_000)
    document.addEventListener('visibilitychange', check)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', check)
    }
  }, [hasLevel, providers?.codex])

  useEffect(() => {
    if (!localReady) return
    const raw = JSON.stringify(profile)
    try { localStorage.setItem(storageKey, raw) }
    catch { /* The browser copy is optional. */ }
    if (raw === lastSavedProfile.current) return
    lastSavedProfile.current = raw
    void queueLocalWrite(() => saveLocalProfile(profile))
      .then(() => setStorageError(false))
      .catch(() => { lastSavedProfile.current = null; setStorageError(true) })
  }, [localReady, profile])

  useEffect(() => {
    if (!localReady) return
    function onStorage(event: StorageEvent) {
      if (event.key !== storageKey) return
      const updated = readProfile(event.newValue)
      lastSavedProfile.current = JSON.stringify(updated)
      setProfile(updated)
      setLastSession(startingSession(updated))
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [localReady])

  const saveCorrection = useCallback((correction: Correction) => {
    setProfile(previous => {
      if (previous.retention === 'level' || previous.corrections.some(item => item.id === correction.id)) return previous
      return { ...previous, corrections: [correction, ...previous.corrections] }
    })
  }, [])

  const saveSession = useCallback((record: SessionRecord) => {
    setProfile(previous => rememberSession(previous, record))
  }, [])

  const savePractice = useCallback(() => {
    const day = localDate(new Date())
    setProfile(previous => previous.retention === 'level' || previous.days.includes(day)
      ? previous : { ...previous, days: [...previous.days, day] })
  }, [])

  function completeLesson(id: string) {
    const update = (previous: Profile) => previous.completed.includes(id) ? previous : { ...previous, completed: [...previous.completed, id] }
    if (privateMode) setTemporaryProgress(update)
    else setProfile(update)
    recordPracticeResult({ id, kind: 'lesson', completedAt: Date.now() })
  }

  function scoreExercise(task: Assessment | CourseLesson, score: number) {
    const update = (previous: Profile) => recordAssessment(previous, task, score)
    if (privateMode) setTemporaryProgress(update)
    else setProfile(update)
    if (task.kind !== 'placement' && Number.isInteger(score) && score >= 0 && score <= task.questions.length) {
      recordPracticeResult({ id: task.id, kind: task.kind === 'lesson' ? 'lesson' : 'exercise', completedAt: Date.now(),
        score, total: task.questions.length, passed: task.kind === 'checkpoint' ? score >= 5 : score >= Math.ceil(task.questions.length * 0.7) })
    }
    savePractice()
  }

  function scoreProduction(task: ProductionTask, review: ProductionReview) {
    const update = (previous: Profile) => recordProduction(previous, task, review)
    if (privateMode) setTemporaryProgress(update)
    else setProfile(update)
    const score = productionCriteria.filter(criterion => review[criterion].met).length
    recordPracticeResult({ id: task.id, kind: 'exercise', completedAt: Date.now(), score, total: productionCriteria.length,
      passed: review.task.met && score >= productionMinimum })
    savePractice()
  }

  const completeOralPractice = useCallback((id: string) => {
    recordPracticeResult({ id, kind: 'oral', completedAt: Date.now() })
    savePractice()
  }, [recordPracticeResult, savePractice])

  function checkCoach() {
    setProviders(null)
    setProviderCheck(previous => previous + 1)
  }

  function begin(level: Level | null) {
    const placed = setStartingLevel(profile, level)
    setProfile(placed)
    if (placed !== profile) setLastSession(startingSession(placed))
    if (profile.level) router.replace('/')
  }

  if (!localReady) return <main className="flex min-viewport items-center justify-center" role="status">Chargement de Parlé…</main>
  if (!profile.level) return <Onboarding storageError={storageError} onStartPath={begin} />

  const activeLevel = profile.level
  const learning = privateMode ? { ...profile, completed: temporaryProgress.completed, results: temporaryProgress.results } : profile
  const recommendation = nextPractice(learning, activeLevel)
  const lesson = session.activity.kind === 'lesson'
  const afterSession = session.level === activeLevel ? recommendation : nextPractice(learning, session.level)

  function promote() {
    const advanced = advanceLevel(profile, activeLevel, learning.results)
    if (advanced === profile || !advanced.level) return
    setProfile(previous => advanceLevel(previous, activeLevel, privateMode ? temporaryProgress.results : previous.results))
    setLastSession(startingSession(advanced))
    router.push(`/parcours/${advanced.level.toLowerCase()}`)
  }

  function follow(step: PracticeStep, level = activeLevel) {
    if (step.kind !== 'advance') router.push(practiceStepHref(step, level))
    else if (level === activeLevel) promote()
    else router.push(`/parcours/${level.toLowerCase()}`)
  }

  function applyRetention(retention: Retention) {
    setTemporaryProgress(emptyProfile())
    setProfile(previous => retainProfile(previous, retention))
  }

  async function eraseProfile() {
    try { await queueLocalWrite(eraseLocalData) }
    catch { setStorageError(true); return }
    lastSavedProfile.current = JSON.stringify(emptyProfile())
    try { localStorage.removeItem(storageKey) } catch { /* SQLite was erased. */ }
    dailyPractice.clearPractice()
    setHasOpenedWorkshop(false)
    setProviders(null)
    setTemporaryProgress(emptyProfile())
    setProfile(emptyProfile())
    setLastSession(startingSession(emptyProfile()))
    setStorageError(false)
    router.replace('/')
  }

  return <WorkspaceContext.Provider value={{
    profile: learning, activeLevel, session, hasOpenedWorkshop, recommendation, coach, browserVoice, dailyPractice, setLessonActivity,
    pronunciationAvailable: Boolean(providers?.pronunciation), follow, promote, begin,
    scoreExercise, scoreProduction, checkCoach, applyRetention, eraseProfile,
  }}>
    <div className={`atelier-shell flex w-full flex-col bg-light-background ${lessonOpen ? '' : 'lg:grid lg:grid-cols-[232px_minmax(0,1fr)]'}`}>
      <a className="sr-only z-50 rounded bg-primary p-sm text-white focus:not-sr-only focus:absolute focus:left-sm focus:top-sm" href="#main">Aller au contenu</a>
      {!lessonOpen && <AtelierNav level={activeLevel} pathname={pathname} />}
      <main id="main" className="flex min-h-0 min-w-0 flex-1 flex-col" tabIndex={-1}>
        {storageError && <p className={note} role="status">Impossible de sauvegarder les données locales de cet atelier. Réessaie dans un instant.</p>}
        {(workshopOpen || hasOpenedWorkshop) && <div hidden={!workshopOpen} className={workshopOpen ? 'flex min-h-0 flex-1 flex-col' : undefined}>
          <PracticeSession key={`${session.activity.id}-${session.level}`} activity={session.activity} level={session.level} coach={coach}
            onCheckCoach={checkCoach} saveHistory={profile.retention === 'full'} saveCorrections={!privateMode} onCorrection={saveCorrection}
            onRecord={saveSession} onPractice={savePractice} onOralComplete={completeOralPractice} onVoiceActivity={setVoiceActive} onComplete={completeLesson} paused={!workshopOpen}
            continueLabel={lesson ? 'Continuer' : 'Retour à l’atelier'}
            onContinue={() => lesson ? follow(afterSession, session.level) : router.push('/atelier')} />
        </div>}
        {!workshopOpen && <div key={pathname} className="relative min-h-0 flex-1 overflow-y-auto">{children}</div>}
      </main>
      {!lessonOpen && <AtelierNav mobile level={activeLevel} pathname={pathname} />}
    </div>
  </WorkspaceContext.Provider>
}
