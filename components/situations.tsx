import Link from 'next/link'
import { professionalScenarios, scenarios, scenariosForLevel, type Level } from '../lib/catalog'
import { workshopHref } from '../lib/learning-routes'
import { artwork } from '../lib/stitch-artwork'
import { LevelPicker } from './level-picker'
import { Icon, Page, PageHeader, primary, secondary, sheet } from './ui'

const photos: Record<string, string> = { restaurant: artwork.restaurant, travel: artwork.travel, 'booking-dispute': artwork.travel }

export function Situations({ level, professional, onLevel }: { level: Level; professional: boolean; onLevel: (level: Level) => void }) {
  const href = `/atelier/situations/${level.toLowerCase()}`
  const sceneList = professional ? scenariosForLevel(professionalScenarios, level) : scenariosForLevel(scenarios, level)
  return <Page>
    <PageHeader overline={`Situations · Niveau ${level}`} title={professional ? 'Anglais professionnel' : 'Situations du quotidien'}
      action={<Link className={secondary} href="/atelier"><Icon name="arrow_back" /> Retour à l’atelier</Link>} />
    <LevelPicker value={level} onChange={onLevel} />
    <nav aria-label="Types de situation" className="flex flex-wrap gap-sm">
      <Link aria-current={!professional ? 'page' : undefined} className={!professional ? primary : secondary} href={href}>Quotidien</Link>
      <Link aria-current={professional ? 'page' : undefined} className={professional ? primary : secondary} href={`${href}/professionnel`}>Professionnel</Link>
    </nav>
    <section className="grid gap-md md:grid-cols-2" aria-label="Scénarios à pratiquer">
      {sceneList.map(scene => <article key={scene.id} className="flex flex-col overflow-hidden rounded-xl border border-line bg-light-surface">
        {photos[scene.id] && <img src={photos[scene.id]} alt="" className="h-36 w-full object-cover" />}
        <div className={`${photos[scene.id] ? 'p-lg' : sheet + ' border-0'} flex flex-1 flex-col items-start gap-sm`}>
          <span className="rounded-full bg-mint px-sm py-xs text-label-sm text-light-on-tertiary-container">{scene.domain}</span>
          <h2 className="font-headline text-headline-sm">{scene.title}</h2>
          <p className="flex-1 text-body-md text-light-on-surface-variant">{scene.detail}</p>
          <Link className={secondary} href={workshopHref(scene, level)} aria-label={`Démarrer ${scene.title}`}>Démarrer la scène <Icon name="arrow_forward" /></Link>
        </div>
      </article>)}
    </section>
  </Page>
}
