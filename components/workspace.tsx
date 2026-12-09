'use client'

import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { browserSpeechAvailable } from '../lib/browser-speech'
import { free, levelLabels, levels, lessonsForLevel, professionalScenarios, scenarios, scenariosForLevel, type Activity, type Level } from '../lib/catalog'
import { coachSpeed } from '../lib/contracts'
import { emptyProfile, localDate, readProfile, rememberSession, retainProfile, storageKey, type Correction, type Retention, type SessionRecord } from '../lib/profile'
import { Home } from './home'
import { LearningPath, type PracticeDestination } from './learning-path'
import { Placement } from './placement'
import { Pronunciation } from './pronunciation'
import { ScenarioCatalog } from './scenario-catalog'
import { PracticeSession } from './session'
import { Brand, Empty, field, Icon, Listen, note, Page, PageHeader, primary, secondary, sheet } from './ui'

type View = 'home' | 'path' | 'session' | 'scenarios' | 'professional' | 'pronunciation' | 'placement' | 'revision' | 'settings'
type Session = { activity: Activity; level: Level; back: 'home' | 'path' | 'scenarios' | 'professional' }

const returnLabels: Record<Session['back'], string> = {
  home: 'Retour à l’atelier', path: 'Retour au parcours', scenarios: 'Retour aux scènes', professional: 'Retour aux scènes professionnelles',
}

const navigation = [
  { title: '', items: [{ id: 'home', title: 'Atelier', icon: 'home' }] },
  { title: 'Apprendre', items: [
    { id: 'path', title: 'Parcours', icon: 'menu_book' },
    { id: 'placement', title: 'Diagnostic', icon: 'fact_check' },
  ] },
  { title: 'Pratiquer', items: [
    { id: 'session', title: 'Session en direct', icon: 'graphic_eq' },
    { id: 'scenarios', title: 'Jeux de rôle', icon: 'theater_comedy' },
    { id: 'professional', title: 'Anglais professionnel', icon: 'work' },
    { id: 'pronunciation', title: 'Prononciation', icon: 'record_voice_over' },
  ] },
  { title: 'Mon suivi', items: [
    { id: 'revision', title: 'Révision', icon: 'bookmarks' },
    { id: 'settings', title: 'Réglages', icon: 'tune' },
  ] },
] satisfies { title: string; items: { id: View; title: string; icon: string }[] }[]
const quickLinks = [
  ['home', 'Atelier', 'home'], ['path', 'Parcours', 'menu_book'],
  ['scenarios', 'Scènes', 'theater_comedy'], ['revision', 'Révision', 'bookmarks'],
] as const

const retentionOptions: { value: Retention; label: string; detail: string }[] = [
  { value: 'level', label: 'Niveau uniquement', detail: 'Ton niveau de pratique.' },
  { value: 'practice', label: 'Niveau et corrections', detail: 'Ton niveau, tes leçons terminées et ton carnet de révision.' },
  { value: 'full', label: 'Historique complet', detail: 'Ton suivi et les transcriptions de tes séances.' },
]

const dateFormat = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })

export function Workspace() {
  const [view, setView] = useState<View>('home')
  const [session, setSession] = useState<Session>({ activity: free, level: 'A1', back: 'home' })
  const [catalogLevel, setCatalogLevel] = useState<Level | null>(null)
  const [pronLesson, setPronLesson] = useState<string | null>(null)
  const [profile, setProfile] = useState(emptyProfile)
  const [localReady, setLocalReady] = useState(false)
  const [storageError, setStorageError] = useState(false)
  const [providers, setProviders] = useState<{ codex: boolean; openAI: boolean; pronunciation: boolean } | null>(null)
  const [providerCheck, setProviderCheck] = useState(0)
  const [browserVoice, setBrowserVoice] = useState(false)
  const [erase, setErase] = useState(false)
  const [retentionChoice, setRetentionChoice] = useState<Retention | null>(null)
  const [viewedHistory, setViewedHistory] = useState<string | null>(null)
  const coach = !providers ? 'loading' : providers.codex ? 'codex' : providers.openAI ? 'realtime' : 'unavailable'
  const selectedLevel = catalogLevel ?? profile.level ?? 'A1'

  useEffect(() => {
    try { setProfile(readProfile(localStorage.getItem(storageKey))) } catch { setStorageError(true) }
    setLocalReady(true)
    setBrowserVoice(browserSpeechAvailable())
  }, [])

  useEffect(() => {
    const request = new AbortController()
    const unavailable = { codex: false, openAI: false, pronunciation: false }
    void fetch('/api/status', { signal: request.signal })
      .then(result => result.ok ? result.json() : null)
      .then(status => { if (!request.signal.aborted) setProviders(status ?? unavailable) })
      .catch(() => { if (!request.signal.aborted) setProviders(unavailable) })
    return () => request.abort()
  }, [providerCheck])

  function checkCoach() {
    setProviders(null)
    setProviderCheck(previous => previous + 1)
  }

  useEffect(() => {
    if (!localReady) return
    try { localStorage.setItem(storageKey, JSON.stringify(profile)); setStorageError(false) }
    catch { setStorageError(true) }
  }, [localReady, profile])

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

  function saveLevel(level: Level) {
    setProfile(previous => ({ ...previous, level }))
    setCatalogLevel(null)
  }
  const completeLesson = (id: string) => setProfile(previous => previous.retention === 'level' || previous.completed.includes(id)
    ? previous : { ...previous, completed: [...previous.completed, id] })

  function navigate(next: View) {
    setView(next)
    setErase(false)
    setRetentionChoice(null)
    setViewedHistory(null)
    window.scrollTo({ top: 0 })
  }

  function start(activity: Activity, back: Session['back'] = 'home', level = selectedLevel) {
    setSession({ activity, level, back })
    navigate('session')
  }

  function chooseNav(next: View) {
    if (next === 'session') start(free)
    else if (next === 'pronunciation') openPronunciation()
    else navigate(next)
  }

  function changeRetention(next: Retention) {
    const dataWouldBeRemoved = (next !== 'full' && profile.history.length > 0) ||
      (next === 'level' && (profile.completed.length > 0 || profile.corrections.length > 0 || profile.days.length > 0))
    if (dataWouldBeRemoved) setRetentionChoice(next)
    else setProfile(previous => retainProfile(previous, next))
  }

  function openPronunciation(lessonId: string | null = null) {
    setPronLesson(lessonId)
    navigate('pronunciation')
  }

  function openPractice(next: PracticeDestination) {
    if (next === 'session') start(free, 'path')
    else chooseNav(next)
  }

  const currentHistory = profile.history.find(record => record.id === viewedHistory)
  const currentNav = view === 'session' && session.back !== 'home' ? session.back : view
  const mobileCurrent = currentNav === 'professional' ? 'scenarios' : currentNav === 'pronunciation' ? 'path' : currentNav

  let screen: ReactNode
  switch (view) {
    case 'session': {
      const { activity: current, level, back } = session
      screen = <PracticeSession key={`${current.id}-${level}`} activity={current} level={level} coach={coach} onCheckCoach={checkCoach}
        saveHistory={profile.retention === 'full'} saveCorrections={profile.retention !== 'level'} onCorrection={saveCorrection}
        onRecord={saveSession} onPractice={savePractice} onComplete={completeLesson}
        onExit={() => navigate(back)} exitLabel={returnLabels[back]}
        onPronunciation={() => { setCatalogLevel(level); openPronunciation(current.id) }}
        onBrowseScenarios={() => { setCatalogLevel(level); navigate('scenarios') }}
        lessonOptions={current.kind === 'lesson' ? { all: lessonsForLevel(level), select: next => start(next, back, level) } : undefined} />
      break
    }
    case 'path':
      screen = <LearningPath level={selectedLevel} savedLevel={profile.level} completed={profile.completed} onLevelChange={setCatalogLevel}
        onSaveLevel={saveLevel} onLesson={lesson => start(lesson, 'path', lesson.level)}
        onPractice={openPractice} onDiagnostic={() => navigate('placement')} />
      break
    case 'placement':
      screen = <Placement live={coach === 'codex' || coach === 'realtime'} browserVoice={coach === 'codex'} onLevel={level => { saveLevel(level); navigate('path') }} />
      break
    case 'scenarios':
    case 'professional':
      screen = <ScenarioCatalog level={selectedLevel} onLevelChange={setCatalogLevel} professional={view === 'professional'}
        onStart={scene => start(scene, view)} onSwitch={() => navigate(view === 'professional' ? 'scenarios' : 'professional')} />
      break
    case 'pronunciation':
      screen = <Pronunciation key={`${selectedLevel}-${pronLesson ?? ''}`} level={selectedLevel}
        onLevelChange={level => { setPronLesson(null); setCatalogLevel(level) }}
        enabled={coach !== 'codex' && Boolean(providers?.pronunciation)} browserVoice={browserVoice && (coach === 'codex' || !providers?.pronunciation)} first={pronLesson} />
      break
    case 'revision':
      screen = <Page narrow>
        <PageHeader overline="Carnet de révision" title="Révision" action={<button className={primary} onClick={() => openPronunciation()}>Pratiquer à l’oral</button>} />
        {profile.corrections.length ? <section className="flex flex-col gap-md" aria-label="Expressions enregistrées">{profile.corrections.map(item => <article className={`${sheet} flex flex-wrap items-start justify-between gap-md`} key={item.id}>
          <div className="flex max-w-prose flex-col gap-xs">
            <span className={`inline-flex self-start rounded-full px-sm py-xs text-label-sm ${item.activity === 'Au restaurant' ? 'bg-mint text-light-on-tertiary-container' : item.activity === 'À l’hôtel' ? 'bg-soft-lilac text-light-on-secondary-container' : item.activity === 'Point d’équipe' ? 'bg-soft-butter text-light-on-warning-container' : 'bg-soft-blue text-primary'}`}>{item.activity ?? 'Formulation à retenir'}</span>
            <p className="font-headline text-headline-sm" lang="en">{item.improved}</p>
            <p className="text-body-md text-light-on-surface-variant">{item.explanation} <span>Au lieu de « <span lang="en">{item.original}</span> ».</span></p>
          </div>
          <Listen text={item.improved} title="Écouter la correction" label="Écouter" variant="revision" />
        </article>)}</section> : <Empty icon="bookmarks" title="Ton carnet est vide" detail={profile.retention === 'level' ? 'Active la sauvegarde des corrections dans les réglages.' : 'Tes corrections apparaîtront ici après une séance.'} action={<button className={secondary} onClick={() => profile.retention === 'level' ? navigate('settings') : start(free)}>{profile.retention === 'level' ? 'Ouvrir les réglages' : 'Pratiquer'} <Icon name="arrow_forward" /></button>} />}
        {profile.retention === 'full' && <section className={`${sheet} flex flex-col gap-sm`}>
          <h2 className="font-headline text-headline-sm">Historique des séances</h2>
          {profile.history.length === 0 && <p className="text-body-md text-light-on-surface-variant">Tes séances apparaîtront ici après les premiers échanges.</p>}
          {profile.history.map(record => <button key={record.id} className="flex items-center justify-between gap-sm border-t border-line py-sm text-left text-title-sm" aria-expanded={viewedHistory === record.id} onClick={() => setViewedHistory(viewedHistory === record.id ? null : record.id)}>
            <span>{record.title}</span><small>{dateFormat.format(new Date(record.date))}</small><Icon name="chevron_right" />
          </button>)}
          {currentHistory && <div className="flex flex-col gap-xs rounded-md bg-soft-blue p-md">
            <h3 className="font-headline text-headline-sm">{currentHistory.title}</h3>
            {currentHistory.messages.map(message => <p key={message.id}><strong className="text-label-sm text-primary">{message.role === 'coach' ? 'Le coach' : 'Toi'}</strong> <span lang="en">{message.text}</span></p>)}
          </div>}
        </section>}
      </Page>
      break
    case 'settings':
      screen = <Page narrow>
        <PageHeader overline="Préférences et confidentialité" title="Réglages" />
        <fieldset className={`${sheet} flex flex-col gap-md`}>
          <legend className="px-xs font-headline text-headline-sm">Conservation de l’historique</legend>
          <p className="text-body-md text-light-on-surface-variant">Choisis les informations à conserver sur cet appareil.</p>
          <div className="flex flex-col gap-sm">
            {retentionOptions.map(option => <label key={option.value} className={`flex cursor-pointer items-center gap-md rounded-md border p-md ${profile.retention === option.value ? 'border-primary bg-soft-blue' : 'border-line bg-light-surface-container-low hover:border-primary'}`}>
              <input type="radio" name="retention" className="border-line text-primary focus:ring-primary" checked={profile.retention === option.value} onChange={() => changeRetention(option.value)} value={option.value} />
              <span className="flex flex-col"><span className="text-title-sm">{option.label}</span><span className="text-body-md text-light-on-surface-variant">{option.detail}</span></span>
            </label>)}
          </div>
          {retentionChoice && <div className={note} role="status">Ce réglage efface les données déjà sauvegardées qu’il ne conserve pas.
            <div className="flex flex-wrap gap-sm"><button className={secondary} onClick={() => setRetentionChoice(null)}>Annuler</button><button className={primary} onClick={() => {
              setProfile(previous => retainProfile(previous, retentionChoice)); setRetentionChoice(null)
            }}>Appliquer ce réglage</button></div>
          </div>}
        </fieldset>
        <section className={`${sheet} flex flex-col gap-md`} aria-label="Audio et clavier">
          <h2 className="font-headline text-headline-sm">Audio et commandes</h2>
          <div className="flex flex-col divide-y divide-line">
            <div className="flex items-center justify-between gap-md py-sm text-body-md"><span>Débit vocal du coach</span><span className="rounded-full bg-soft-blue px-md py-xs text-label-sm text-primary">{coachSpeed}×</span></div>
            <div className="flex items-center justify-between gap-md py-sm text-body-md"><span>Raccourcis clavier (M Micro, C Clavier)</span><span className="rounded-full bg-mint px-md py-xs text-label-sm text-light-on-tertiary-container">Activés</span></div>
          </div>
        </section>
        <section className={`${sheet} flex flex-wrap items-center justify-between gap-md`} aria-label="Effacement des données">
          <div className="flex flex-col"><h2 className="text-title-sm">Effacer tout l’historique</h2><p className="text-body-md text-light-on-surface-variant">Supprime les données d’apprentissage de ce navigateur.</p></div>
          {erase ? <div className="flex flex-wrap gap-sm" role="status">
            <button className={secondary} onClick={() => setErase(false)}>Annuler</button>
            <button className="rounded-full bg-light-error px-lg py-sm text-label-lg text-light-on-error" onClick={() => { setProfile(emptyProfile()); setErase(false) }}>Effacer les données</button>
          </div> : <button className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-light-error bg-light-surface px-lg py-sm text-label-lg text-light-error hover:bg-light-error-container" onClick={() => setErase(true)}>Effacer l’historique</button>}
        </section>
        <details className={`${sheet} text-body-md`}>
          <summary className="cursor-pointer text-title-sm">Niveau et services</summary>
          <div className="mt-md flex flex-col gap-sm">
            <label className="flex flex-wrap items-center justify-between gap-sm">Niveau de pratique
              <select aria-label="Niveau de pratique" className={field} value={profile.level ?? ''} onChange={event => saveLevel(event.target.value as Level)}>
                <option value="" disabled>À définir</option>
                {levels.map(level => <option value={level} key={level}>{level} · {levelLabels[level]}</option>)}
              </select>
            </label>
            <p>{coach === 'codex' ? 'Coach Codex · Connecté via ChatGPT' : coach === 'realtime' ? 'Coach OpenAI · Connecté' : coach === 'loading' ? 'Vérification du coach…' : 'Coach Codex · À connecter'}</p>
            <p>{coach === 'codex' || coach === 'realtime' ? 'Voix · Conversation en direct' : browserVoice ? 'Voix · Dictée du navigateur' : 'Voix · Ouvre Parlé dans Chrome'}</p>
            {coach === 'unavailable' && <div className="flex flex-wrap items-center justify-between gap-sm">
              <p className="text-light-on-surface-variant">Connecte Codex à ChatGPT sur cet ordinateur.</p>
              <button type="button" className={secondary} onClick={checkCoach}>Vérifier la connexion</button>
            </div>}
          </div>
        </details>
      </Page>
      break
    default: {
      const scene = scenariosForLevel(scenarios, selectedLevel)[0]
      screen = <Home profile={profile} level={selectedLevel} scene={scene}
        coachStatus={coach === 'realtime' || coach === 'codex' ? 'available' : coach}
        onView={chooseNav} onSpeak={() => start(free)} onScenario={() => start(scene, 'scenarios')} />
    }
  }

  return <div className="min-viewport flex flex-col lg:grid lg:grid-cols-[232px_minmax(0,1fr)]">
    <a className="sr-only z-50 rounded bg-primary p-sm text-white focus:not-sr-only focus:absolute focus:left-sm focus:top-sm" href="#main">Aller au contenu</a>
    <aside className="sticky top-0 hidden h-screen flex-col gap-md border-r border-line bg-light-surface px-md py-lg lg:flex">
      <div className="flex min-h-0 flex-1 flex-col gap-lg">
        <button className="flex items-center gap-sm rounded px-sm py-xs" onClick={() => navigate('home')} aria-label="Parlé, accueil"><Brand /></button>
        <nav className="flex min-h-0 flex-col gap-md overflow-y-auto" aria-label="Navigation principale">
          {navigation.map(group => <div key={group.title} className="flex flex-col gap-xs" role={group.title ? 'group' : undefined} aria-label={group.title || undefined}>
            {group.title && <span className="px-sm text-label-sm text-light-on-surface-variant" aria-hidden="true">{group.title}</span>}
            {group.items.map(({ id, title, icon }) => {
              const active = id === currentNav
              return <button key={id} type="button" aria-current={active ? 'page' : undefined}
                className={`flex w-full items-center gap-sm rounded-full px-md py-sm text-left text-label-lg ${active ? 'bg-soft-blue text-primary' : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'}`} onClick={() => chooseNav(id)}>
                <Icon name={icon} /><span className="flex-1">{title}</span>
                {id === 'revision' && profile.corrections.length > 0 && <span className="rounded-full bg-soft-blue px-sm py-xs text-label-sm tabular-nums text-primary">{profile.corrections.length}</span>}
              </button>
            })}
          </div>)}
        </nav>
      </div>
      <button className="flex shrink-0 flex-col items-start gap-xs border-t border-line px-sm pt-md text-label-sm" onClick={() => navigate(profile.level ? 'path' : 'placement')}>
        <span>Niveau actuel · {profile.level ?? 'À évaluer'}</span>
        {view === 'home' && <span className="text-light-on-surface-variant">{coach === 'codex' ? 'Codex connecté' : coach === 'realtime' ? 'Micro prêt' : coach === 'loading' ? 'Connexion au coach…' : 'Coach indisponible'}</span>}
      </button>
    </aside>
    <main id="main" className="min-w-0 flex-1" tabIndex={-1}>
      {storageError && <p className={note} role="status">Le navigateur ne peut pas sauvegarder les données de cet atelier.</p>}
      {screen}
    </main>
    <div className={`sticky bottom-0 z-30 lg:hidden ${view === 'session' ? 'mx-auto w-full max-w-[390px] border-x border-line' : ''}`}>
    <nav className="grid grid-cols-4 gap-xs border-t border-line bg-light-surface px-sm py-xs" aria-label="Navigation mobile">
      {quickLinks.map(([id, title, icon]) => <button type="button" aria-current={mobileCurrent === id ? 'page' : undefined} key={id} onClick={() => navigate(id)}
        className={`flex min-h-[44px] flex-col items-center justify-center gap-xs rounded ${mobileCurrent === id ? 'bg-soft-blue text-primary' : 'text-light-on-surface-variant'}`}>
        <Icon name={icon} size={20} /><span className="text-label-sm">{title}</span>
      </button>)}
    </nav></div>
  </div>
}
