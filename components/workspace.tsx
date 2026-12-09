'use client'

import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { browserSpeechAvailable } from '../lib/browser-speech'
import { free, levelLabels, levels, lessons, professionalScenarios, scenarios, type Activity, type Level } from '../lib/catalog'
import { coachSpeed } from '../lib/contracts'
import { artwork } from '../lib/stitch-artwork'
import { emptyProfile, localDate, readProfile, rememberSession, retainProfile, storageKey, type Correction, type Retention, type SessionRecord } from '../lib/profile'
import { Home } from './home'
import { Placement } from './placement'
import { Pronunciation } from './pronunciation'
import { PracticeSession } from './session'
import { Brand, Empty, field, Icon, Listen, note, Page, PageHeader, primary, secondary, sheet } from './ui'

type View = 'home' | 'session' | 'scenarios' | 'professional' | 'lessons' | 'pronunciation' | 'placement' | 'revision' | 'settings'

const navigation = [
  { id: 'home', title: 'Atelier', icon: 'home' },
  { id: 'session', title: 'Session en direct', icon: 'graphic_eq' },
  { id: 'scenarios', title: 'Jeux de rôle', icon: 'theater_comedy' },
  { id: 'lessons', title: 'Leçons', icon: 'menu_book' },
  { id: 'pronunciation', title: 'Prononciation', icon: 'record_voice_over' },
  { id: 'placement', title: 'Diagnostic', icon: 'fact_check' },
  { id: 'revision', title: 'Révision', icon: 'bookmarks' },
  { id: 'settings', title: 'Réglages', icon: 'tune' },
] as const
const quickLinks = [
  ['home', 'Atelier', 'home'], ['scenarios', 'Scènes', 'theater_comedy'],
  ['lessons', 'Leçons', 'menu_book'], ['revision', 'Révision', 'bookmarks'],
] as const

const retentionOptions: { value: Retention; label: string; detail: string }[] = [
  { value: 'level', label: 'Niveau uniquement', detail: 'Ton niveau de pratique.' },
  { value: 'practice', label: 'Niveau et corrections', detail: 'Ton niveau, tes leçons terminées et ton carnet de révision.' },
  { value: 'full', label: 'Historique complet', detail: 'Ton suivi et les transcriptions de tes séances.' },
]

const dateFormat = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })

const scenarioMeta = [
  { tone: 'bg-mint text-light-on-tertiary-container', level: 'A2–B1', duration: '6 min', image: artwork.restaurant, alt: 'Table de bistrot calme' },
  { tone: 'bg-soft-lilac text-light-on-secondary-container', level: 'A2–B1', duration: '5 min', image: artwork.travel, alt: 'Réception d’hôtel calme' },
  { tone: 'bg-soft-butter text-light-on-warning-container', level: 'B1–B2', duration: '8 min', image: artwork.interview, alt: 'Table de studio avec carnet' },
]

function ScenarioCards({ start, openProfessional }: { start: (activity: Activity) => void; openProfessional: () => void }) {
  return <Page>
    <div className="flex flex-col gap-xs">
      <PageHeader overline="Mises en situation" title="Jeux de rôle"
        action={<button type="button" className={secondary} onClick={openProfessional}><Icon name="work" className="text-primary" /> Anglais professionnel</button>} />
      <p className="max-w-2xl text-body-lg text-light-on-surface-variant">Choisis une scène pour pratiquer à l’oral ou au clavier avec objectif et bibliothèque de phrases.</p>
    </div>
    <section className="grid grid-cols-1 items-stretch gap-lg md:grid-cols-3" aria-label="Liste des scénarios">
      {scenarios.map((activity, index) => {
        const { tone, image, level, duration, alt } = scenarioMeta[index]
        return <article className="flex h-full flex-col justify-between overflow-hidden rounded-xl border border-line bg-light-surface" key={activity.id}>
          <div className="flex flex-col">
            <img src={image} alt={alt} className="h-44 w-full object-cover" />
            <div className="flex flex-col gap-sm p-lg">
              <span className={`self-start rounded-full px-sm py-xs text-label-sm ${tone}`}>{level} · {duration}</span>
              <h2 className="font-headline text-headline-sm">{activity.title}</h2>
              <p className="text-body-md text-light-on-surface-variant">{activity.detail}</p>
            </div>
          </div>
          <div className="px-lg pb-lg"><button className={`${index === 0 ? primary : 'inline-flex min-h-[44px] items-center justify-center rounded-full bg-soft-blue px-md py-sm text-label-lg text-primary hover:bg-primary hover:text-white'} w-full`} onClick={() => start(activity)}>Démarrer la scène</button></div>
        </article>
      })}
    </section>
  </Page>
}

const professionalCardStyles = {
  interview: { icon: 'groups', tone: 'bg-soft-butter text-light-on-warning-container', level: 'A2–B2' },
  'job-interview': { icon: 'badge', tone: 'bg-soft-lilac text-light-on-secondary-container', level: 'B1–C1' },
  'client-call': { icon: 'call', tone: 'bg-mint text-light-on-tertiary-container', level: 'A2–B2' },
}

function ProfessionalCards({ start, back }: { start: (activity: Activity) => void; back: () => void }) {
  return <Page>
    <div className="flex flex-col gap-xs">
      <PageHeader overline="Mises en situation" title="Anglais professionnel"
        action={<button type="button" className={secondary} onClick={back}><Icon name="arrow_back" size={16} /> Jeux de rôle</button>} />
      <p className="max-w-2xl text-body-lg text-light-on-surface-variant">Pratique les échanges au travail avec le coach, au micro ou au clavier.</p>
    </div>
    <section className="grid grid-cols-1 items-stretch gap-lg md:grid-cols-3" aria-label="Scénarios professionnels">
      {professionalScenarios.map(activity => {
        const { icon, tone, level } = professionalCardStyles[activity.id]
        return <article key={activity.id} className={`${sheet} flex h-full flex-col justify-between gap-lg`}>
          <div className="flex flex-col gap-md">
            <div className="flex flex-wrap items-center justify-between gap-sm">
              <span className={`flex h-12 w-12 items-center justify-center rounded ${tone}`}><Icon name={icon} size={24} /></span>
              <span className="rounded-full bg-light-surface-container-low px-sm py-xs text-label-sm text-light-on-surface-variant">{level}</span>
            </div>
            <div className="flex flex-col gap-xs">
              <h2 className="font-headline text-headline-sm">{activity.title}</h2>
              <p className="text-body-md text-light-on-surface-variant">{activity.detail}</p>
            </div>
          </div>
          <button type="button" className={secondary} aria-label={`Démarrer la scène « ${activity.title} »`} onClick={() => start(activity)}>Démarrer la scène <Icon name="arrow_forward" className="text-primary" /></button>
        </article>
      })}
    </section>
  </Page>
}

export function Workspace() {
  const [view, setView] = useState<View>('home')
  const [activity, setActivity] = useState<Activity>(free)
  const [scenarioReturn, setScenarioReturn] = useState<'scenarios' | 'professional'>('scenarios')
  const [lesson, setLesson] = useState<Activity>(lessons[1])
  const [pronLesson, setPronLesson] = useState(lessons[1].id)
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

  const saveLevel = (level: Level) => setProfile(previous => ({ ...previous, level }))
  const completeLesson = (id: string) => setProfile(previous => previous.retention === 'level' || previous.completed.includes(id)
    ? previous : { ...previous, completed: [...previous.completed, id] })

  function navigate(next: View) {
    setView(next)
    setErase(false)
    setRetentionChoice(null)
    setViewedHistory(null)
    window.scrollTo({ top: 0 })
  }

  function start(next: Activity) {
    setScenarioReturn(view === 'professional' ? 'professional' : 'scenarios')
    setActivity(next)
    navigate('session')
  }

  function chooseNav(next: View) {
    if (next === 'session') start(free)
    else navigate(next)
  }

  function changeRetention(next: Retention) {
    const dataWouldBeRemoved = (next !== 'full' && profile.history.length > 0) ||
      (next === 'level' && (profile.completed.length > 0 || profile.corrections.length > 0 || profile.days.length > 0))
    if (dataWouldBeRemoved) setRetentionChoice(next)
    else setProfile(previous => retainProfile(previous, next))
  }

  function openPronunciation(item?: Activity) {
    if (item?.kind === 'lesson') setPronLesson(item.id)
    navigate('pronunciation')
  }

  const currentHistory = profile.history.find(record => record.id === viewedHistory)
  const lessonView = view === 'lessons' || (view === 'session' && activity.kind === 'lesson')
  const scenarioView = view === 'professional' || (view === 'session' && activity.kind === 'scenario')
  const mobileCurrent = lessonView ? 'lessons' : scenarioView ? 'scenarios' : view
  const railLabel = view === 'scenarios' ? `${scenarios.length} scènes prêtes`
    : view === 'professional' ? `${professionalScenarios.length} scènes professionnelles`
    : view === 'revision' ? `${profile.corrections.length} expressions retenues`
      : view === 'settings' ? 'Apprenant unique' : `Niveau actuel · ${profile.level ?? 'À évaluer'}`

  let screen: ReactNode
  switch (view) {
    case 'session':
    case 'lessons': {
      const current = view === 'lessons' ? lesson : activity
      screen = <PracticeSession key={current.id} activity={current} level={profile.level ?? 'A2'} coach={coach} onCheckCoach={checkCoach}
        saveHistory={profile.retention === 'full'} saveCorrections={profile.retention !== 'level'} onCorrection={saveCorrection}
        onRecord={saveSession} onPractice={savePractice} onComplete={completeLesson}
        onExit={() => navigate(current.kind === 'scenario' ? scenarioReturn : view === 'lessons' ? 'home' : current.kind === 'lesson' ? 'lessons' : 'home')}
        onPronunciation={openPronunciation}
        onRestaurant={() => start(scenarios[0])}
        lessonOptions={current.kind === 'lesson' ? { all: lessons, select: next => { setLesson(next); if (view === 'session') start(next) } } : undefined} />
      break
    }
    case 'placement':
      screen = <Placement live={coach === 'codex' || coach === 'realtime'} browserVoice={coach === 'codex'} onLevel={saveLevel} onReturn={() => navigate('home')} onLessons={() => navigate('lessons')} />
      break
    case 'scenarios':
      screen = <ScenarioCards start={start} openProfessional={() => navigate('professional')} />
      break
    case 'professional':
      screen = <ProfessionalCards start={start} back={() => navigate('scenarios')} />
      break
    case 'pronunciation':
      screen = <Pronunciation key={pronLesson} enabled={coach !== 'codex' && Boolean(providers?.pronunciation)} browserVoice={browserVoice && (coach === 'codex' || !providers?.pronunciation)} first={pronLesson} />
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
    default:
      screen = <Home profile={profile} coachStatus={coach === 'realtime' || coach === 'codex' ? 'available' : coach} onView={navigate} onSpeak={() => start(free)} onRestaurant={() => start(scenarios[0])} />
  }

  return <div className="min-viewport flex flex-col lg:grid lg:grid-cols-[232px_minmax(0,1fr)]">
    <a className="sr-only z-50 rounded bg-primary p-sm text-white focus:not-sr-only focus:absolute focus:left-sm focus:top-sm" href="#main">Aller au contenu</a>
    <aside className="sticky top-0 hidden h-screen flex-col justify-between border-r border-line bg-light-surface px-md py-lg lg:flex">
      <div className="flex flex-col gap-xl">
        <button className="flex items-center gap-sm rounded px-sm py-xs" onClick={() => navigate('home')} aria-label="Parlé, accueil"><Brand /></button>
        <nav className="flex flex-col gap-xs" aria-label="Navigation principale">
          {navigation.map(({ id, title, icon }) => {
            const active = id === (lessonView ? 'lessons' : view === 'professional' ? 'scenarios' : view)
            return <div className="contents" key={id}>
              {id === 'revision' && <div role="separator" className="my-sm border-t border-line" />}
              <button type="button" aria-current={active ? 'page' : undefined}
                className={`flex w-full items-center gap-sm rounded-full px-md py-sm text-left text-label-lg ${active ? 'bg-soft-blue text-primary' : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'}`} onClick={() => chooseNav(id)}>
                <Icon name={icon} /><span className="flex-1">{title}</span>
                {id === 'revision' && profile.corrections.length > 0 && <span className="rounded-full bg-soft-blue px-sm py-xs text-label-sm tabular-nums text-primary">{profile.corrections.length}</span>}
              </button>
            </div>
          })}
        </nav>
      </div>
      <button className="flex flex-col items-start gap-xs border-t border-line px-sm pt-md text-label-sm" onClick={() => navigate(profile.level ? 'settings' : 'placement')}>
        <span>{railLabel}</span>
        {view === 'home' && <span className="text-light-on-surface-variant">{coach === 'codex' ? 'Codex connecté' : coach === 'realtime' ? 'Micro prêt' : coach === 'loading' ? 'Connexion au coach…' : 'Coach indisponible'}</span>}
      </button>
    </aside>
    <main id="main" className="min-w-0 flex-1" tabIndex={-1}>
      {storageError && <p className={note} role="status">Le navigateur ne peut pas sauvegarder les données de cet atelier.</p>}
      {screen}
    </main>
    <div className={`sticky bottom-0 z-30 lg:hidden ${view === 'session' || view === 'lessons' ? 'mx-auto w-full max-w-[390px] border-x border-line' : ''}`}>
    <nav className="grid grid-cols-4 gap-xs border-t border-line bg-light-surface px-sm py-xs" aria-label="Navigation mobile">
      {quickLinks.map(([id, title, icon]) => <button type="button" aria-current={mobileCurrent === id ? 'page' : undefined} key={id} onClick={() => navigate(id)}
        className={`flex min-h-[44px] flex-col items-center justify-center gap-xs rounded ${mobileCurrent === id ? 'bg-soft-blue text-primary' : 'text-light-on-surface-variant'}`}>
        <Icon name={icon} size={20} /><span className="text-label-sm">{title}</span>
      </button>)}
    </nav></div>
  </div>
}
