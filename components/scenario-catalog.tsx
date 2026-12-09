import { professionalScenarios, scenarios, scenariosForLevel, type Level, type Scenario } from '../lib/catalog'
import { artwork } from '../lib/stitch-artwork'
import { LevelPicker } from './level-picker'
import { Icon, Page, PageHeader, primary, secondary, sheet } from './ui'

const photos = {
  restaurant: { image: artwork.restaurant, alt: 'Table de bistrot', tone: 'bg-mint text-light-on-tertiary-container' },
  travel: { image: artwork.travel, alt: 'Réception d’hôtel', tone: 'bg-soft-lilac text-light-on-secondary-container' },
  'booking-dispute': { image: artwork.travel, alt: 'Réception d’hôtel', tone: 'bg-soft-butter text-light-on-warning-container' },
}

const professionalIcons = {
  'first-day': { icon: 'waving_hand', tone: 'bg-soft-blue text-primary' },
  interview: { icon: 'groups', tone: 'bg-soft-butter text-light-on-warning-container' },
  'job-interview': { icon: 'badge', tone: 'bg-soft-lilac text-light-on-secondary-container' },
  'client-call': { icon: 'call', tone: 'bg-mint text-light-on-tertiary-container' },
  'contract-negotiation': { icon: 'handshake', tone: 'bg-soft-blue text-primary' },
}

function range(scene: Scenario) {
  const first = scene.levels[0]
  const last = scene.levels.at(-1)
  return first === last ? first : `${first}–${last}`
}

export function ScenarioCatalog({ level, onLevelChange, onStart, professional, onSwitch }: {
  level: Level
  onLevelChange: (level: Level) => void
  onStart: (scenario: Scenario) => void
  professional: boolean
  onSwitch: () => void
}) {
  return <Page>
    <div className="flex flex-col gap-xs">
      <PageHeader overline="Mises en situation" title={professional ? 'Anglais professionnel' : 'Jeux de rôle'}
        action={<button type="button" className={secondary} onClick={onSwitch}>
          <Icon name={professional ? 'theater_comedy' : 'work'} className="text-primary" /> {professional ? 'Jeux de rôle du quotidien' : 'Anglais professionnel'}
        </button>} />
      <p className="max-w-2xl text-body-lg text-light-on-surface-variant">
        {professional ? 'Entraîne-toi aux échanges au travail, au micro ou au clavier.' : 'Travaille ton anglais dans des situations du quotidien, au micro ou au clavier.'}
      </p>
    </div>
    <div className="flex flex-col gap-md">
      <LevelPicker value={level} onChange={onLevelChange} />
      <section className="flex flex-col gap-md" aria-labelledby="scenario-level">
        <h2 id="scenario-level" className="font-headline text-headline-md">Scènes du niveau {level}</h2>
        <div className="grid items-stretch gap-md sm:grid-cols-2 lg:grid-cols-3">
          {professional ? scenariosForLevel(professionalScenarios, level).map(scene => {
            const { icon, tone } = professionalIcons[scene.id]
            return <article key={scene.id} className={`${sheet} flex flex-col gap-md`}>
              <div className="flex flex-wrap items-center justify-between gap-sm">
                <span className={`flex h-12 w-12 items-center justify-center rounded ${tone}`}><Icon name={icon} size={24} /></span>
                <span className="rounded-full bg-light-surface-container-low px-sm py-xs text-label-sm text-light-on-surface-variant">{range(scene)}</span>
              </div>
              <div className="flex flex-1 flex-col gap-xs">
                <h3 className="font-headline text-headline-sm">{scene.title}</h3>
                <p className="text-body-md text-light-on-surface-variant">{scene.detail}</p>
              </div>
              <button type="button" className={secondary} aria-label={`Démarrer la scène « ${scene.title} »`} onClick={() => onStart(scene)}>Démarrer la scène <Icon name="arrow_forward" className="text-primary" /></button>
            </article>
          }) : scenariosForLevel(scenarios, level).map((scene, index) => {
            const { image, alt, tone } = photos[scene.id]
            return <article key={scene.id} className="flex flex-col overflow-hidden rounded-xl border border-line bg-light-surface">
              <img src={image} alt={alt} className="h-44 w-full object-cover" />
              <div className="flex flex-1 flex-col gap-sm p-lg">
                <span className={`self-start rounded-full px-sm py-xs text-label-sm ${tone}`}>{range(scene)}</span>
                <h3 className="font-headline text-headline-sm">{scene.title}</h3>
                <p className="text-body-md text-light-on-surface-variant">{scene.detail}</p>
              </div>
              <div className="px-lg pb-lg"><button type="button" className={`${index === 0 ? primary : secondary} w-full`} aria-label={`Démarrer la scène « ${scene.title} »`} onClick={() => onStart(scene)}>Démarrer la scène</button></div>
            </article>
          })}
        </div>
      </section>
    </div>
  </Page>
}
