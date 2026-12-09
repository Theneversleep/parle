'use client'

import { useState } from 'react'
import { levelLabels, type Level } from '../lib/catalog'
import { coachSpeed } from '../lib/contracts'
import type { Profile, Retention } from '../lib/profile'
import { note, Page, PageHeader, primary, secondary, sheet } from './ui'

const retentionOptions: { value: Retention; label: string; detail: string }[] = [
  { value: 'level', label: 'Niveau uniquement', detail: 'Ton niveau de pratique.' },
  { value: 'practice', label: 'Progression et corrections', detail: 'Tes résultats, ton temps de pratique et ton carnet de révision.' },
  { value: 'full', label: 'Historique complet', detail: 'Ton suivi et les transcriptions de tes séances.' },
]

export function AtelierSettings({ profile, level, coach, browserVoice, hasTimedPractice, onErase, checkCoach, applyRetention }: {
  profile: Profile
  level: Level
  coach: 'codex' | 'realtime' | 'loading' | 'unavailable'
  browserVoice: boolean
  hasTimedPractice: boolean
  onErase: () => void
  checkCoach: () => void
  applyRetention: (value: Retention) => void
}) {
  const [erase, setErase] = useState(false)
  const [retentionChoice, setRetentionChoice] = useState<Retention | null>(null)

  function changeRetention(next: Retention) {
    const removesHistory = next !== 'full' && profile.history.length > 0
    const removesProgress = next === 'level' && (profile.completed.length > 0 || profile.corrections.length > 0 ||
      profile.days.length > 0 || Object.keys(profile.results).length > 0 || hasTimedPractice)
    if (removesHistory || removesProgress) setRetentionChoice(next)
    else applyRetention(next)
  }

  return <Page narrow>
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
              applyRetention(retentionChoice); setRetentionChoice(null)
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
          <div className="flex flex-col"><h2 className="text-title-sm">Effacer tout l’historique</h2><p className="text-body-md text-light-on-surface-variant">Supprime les données d’apprentissage enregistrées sur cet ordinateur.</p></div>
          {erase ? <div className="flex flex-wrap gap-sm" role="status">
            <button className={secondary} onClick={() => setErase(false)}>Annuler</button>
            <button className="rounded-full bg-light-error px-lg py-sm text-label-lg text-light-on-error" onClick={onErase}>Effacer les données</button>
          </div> : <button className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-light-error bg-light-surface px-lg py-sm text-label-lg text-light-error hover:bg-light-error-container" onClick={() => setErase(true)}>Effacer l’historique</button>}
        </section>
        <details className={`${sheet} text-body-md`}>
          <summary className="cursor-pointer text-title-sm">Niveau et services</summary>
          <div className="mt-md flex flex-col gap-sm">
            <p>Niveau actuel · {level} · {levelLabels[level]}</p>
            <p>{coach === 'codex' ? 'Coach Codex · Connecté via ChatGPT' : coach === 'realtime' ? 'Coach OpenAI · Connecté' : coach === 'loading' ? 'Vérification du coach…' : 'Coach Codex · À connecter'}</p>
            <p>{coach === 'codex' || coach === 'realtime' ? 'Voix · Conversation en direct' : browserVoice ? 'Voix · Dictée du navigateur' : 'Voix · Ouvre Parlé dans Chrome'}</p>
            {coach === 'unavailable' && <div className="flex flex-wrap items-center justify-between gap-sm">
              <p className="text-light-on-surface-variant">Connecte Codex à ChatGPT sur cet ordinateur.</p>
              <button type="button" className={secondary} onClick={checkCoach}>Vérifier la connexion</button>
            </div>}
          </div>
        </details>
  </Page>
}
