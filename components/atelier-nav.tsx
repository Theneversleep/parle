import Link from 'next/link'
import type { Level } from '../lib/catalog'
import { Brand, Icon } from './ui'

const navigation = [
  { href: '/', title: 'Apprendre', icon: 'menu_book' },
  { href: '/atelier', title: 'Atelier', icon: 'graphic_eq' },
  { href: '/suivi', title: 'Suivi', icon: 'leaderboard' },
  { href: '/reglages', title: 'Réglages', icon: 'tune' },
]

function activeHref(pathname: string) {
  if (pathname.startsWith('/atelier')) return '/atelier'
  if (pathname.startsWith('/parcours') || pathname.startsWith('/apprendre') || pathname.startsWith('/exercices') || pathname.startsWith('/bilan') || pathname.startsWith('/productions') || pathname.startsWith('/book2') || pathname === '/prononciation') return '/'
  if (pathname.startsWith('/diagnostic') || pathname.startsWith('/suivi')) return '/suivi'
  return pathname
}

export function AtelierNav({ mobile = false, level, pathname }: { mobile?: boolean; level: Level; pathname: string }) {
  const active = activeHref(pathname)
  if (mobile) return <nav aria-label="Navigation mobile" className="z-30 grid shrink-0 grid-cols-4 gap-xs border-t border-line bg-light-surface p-xs lg:hidden">
    {navigation.map(({ href, title, icon }) => <Link key={href} href={href} aria-current={active === href ? 'page' : undefined}
      className={`flex min-h-[44px] flex-col items-center justify-center gap-xs rounded text-label-sm ${active === href ? 'bg-soft-blue text-primary' : 'text-light-on-surface-variant hover:bg-light-surface-container-low'}`}>
      <Icon name={icon} size={20} /> {title}
    </Link>)}
  </nav>

  const itemStyle = (href: string) => `flex min-h-[44px] w-full items-center gap-sm rounded-full px-md py-sm text-left text-label-lg transition-colors duration-state-change ease-state-change ${active === href ? 'bg-soft-blue text-primary' : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'}`

  return <aside aria-label="Navigation de Parlé" className="hidden min-h-0 flex-col justify-between gap-md border-r border-line bg-light-surface px-md py-lg lg:flex">
    <div className="flex min-h-0 flex-1 flex-col gap-xl">
      <Link href="/" className="flex items-center gap-sm rounded px-sm py-xs" aria-label="Parlé, accueil"><Brand /></Link>
      <nav aria-label="Navigation principale" className="flex min-h-0 flex-col gap-xs overflow-y-auto">
        {navigation.map(({ href, title, icon }) => <Link key={href} href={href} aria-current={active === href ? 'page' : undefined} className={itemStyle(href)}>
          <Icon name={icon} /> <span>{title}</span>
        </Link>)}
      </nav>
    </div>
    <div className="flex flex-col gap-xs border-t border-line px-sm pt-md text-label-sm">
      <span>Niveau actuel · {level}</span>
      <span className="text-light-on-surface-variant">Session locale</span>
    </div>
  </aside>
}
