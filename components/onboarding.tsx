'use client'

import { useState } from 'react'
import type { Level } from '../lib/catalog'
import { placement } from '../lib/curriculum'
import { estimateLevel } from '../lib/learning'
import { artwork } from '../lib/stitch-artwork'
import { AssessmentScreen } from './assessment'
import { Brand, Icon, Page, primary } from './ui'

export function Onboarding({ onStartPath, storageError }: { onStartPath: (level: Level | null) => void; storageError: boolean }) {
  const [started, setStarted] = useState(false)
  const skip = () => onStartPath(null)

  return <main className="min-viewport flex flex-col">
    {storageError && <p role="status" className="bg-soft-butter px-md py-sm text-center text-body-md">Impossible de sauvegarder ta progression sur cet appareil.</p>}
    {started ? <AssessmentScreen assessment={placement} onSkip={skip} resultActions={score => {
      const level = estimateLevel(score)
      return <button className={primary} type="button" onClick={() => onStartPath(level)}>Commencer mon parcours <Icon name="arrow_forward" /></button>
    }} /> : <Page narrow>
      <header className="flex items-center gap-sm"><Brand /></header>
      <section className="grid items-center gap-lg overflow-hidden rounded-xl bg-primary p-lg text-light-on-primary md:grid-cols-[minmax(0,1.5fr)_minmax(0,.7fr)] lg:p-xl" aria-labelledby="welcome-title">
        <div className="flex flex-col items-start gap-md">
          <h1 id="welcome-title" className="text-balance font-headline text-display-lg-mobile lg:text-display-lg">À quel niveau commencer l’anglais ?</h1>
          <p className="max-w-prose text-body-lg text-soft-blue">Réponds à des QCM et complète de courtes phrases en anglais. Parlé te propose ensuite un parcours de A1 à C1.</p>
          <div className="flex flex-wrap gap-sm">
            <button type="button" className="inline-flex min-h-[44px] items-center gap-sm rounded-full bg-light-surface px-lg py-sm text-label-lg text-primary hover:bg-soft-blue" onClick={() => setStarted(true)}>
              Commencer le test <Icon name="arrow_forward" />
            </button>
            <button type="button" className="inline-flex min-h-[44px] items-center rounded-full border border-soft-blue px-lg py-sm text-label-lg hover:bg-pressed focus-visible:outline-white" onClick={skip}>Passer le test</button>
          </div>
          <p className="text-body-md text-soft-blue">Tu peux commencer en A1 et faire le test plus tard.</p>
        </div>
        <img src={artwork.coach} alt="" className="hidden aspect-square w-full rounded-xl object-cover md:block" />
      </section>
      <div className="grid gap-sm rounded-xl border border-line bg-light-surface p-lg sm:grid-cols-2">
        <div className="flex items-center gap-sm text-body-md"><Icon name="fact_check" className="text-primary" /> {placement.questions.length} questions, sans chronomètre</div>
        <div className="flex items-center gap-sm text-body-md"><Icon name="shield" className="text-primary" /> Ton niveau reste sur cet ordinateur</div>
      </div>
    </Page>}
  </main>
}
