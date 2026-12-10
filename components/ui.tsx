'use client'

import type { ReactNode } from 'react'
import { speakPhrase } from '../lib/browser-speech'

export const primary = 'inline-flex min-h-[44px] items-center justify-center gap-sm rounded-full bg-primary px-lg py-sm text-label-lg text-light-on-primary transition-colors duration-state-change ease-state-change hover:bg-pressed'
export const secondary = 'inline-flex min-h-[44px] items-center justify-center gap-sm rounded-full border border-line bg-light-surface px-md py-sm text-label-lg text-light-on-surface transition-colors duration-state-change ease-state-change hover:bg-soft-blue'
export const sheet = 'rounded-xl border border-line bg-light-surface p-lg'
export const note = 'flex flex-wrap items-center justify-between gap-md rounded-md border border-line bg-soft-butter px-md py-sm text-body-md text-light-on-warning-container'
export const field = 'rounded-full border border-line bg-light-surface-container-low px-md py-sm text-light-on-surface placeholder:text-text-secondary focus:border-primary focus:ring-0'

const listenStyles = {
  default: 'inline-flex min-h-[40px] items-center gap-xs rounded-full border border-line bg-light-surface px-md py-xs text-label-sm text-light-on-surface hover:bg-soft-blue',
  revision: 'inline-flex min-h-[44px] items-center gap-xs rounded-full border border-line bg-light-surface-container-low px-md py-sm text-label-sm text-light-on-surface hover:bg-soft-blue',
  turn: 'inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center gap-xs rounded-full border border-line bg-light-surface text-label-sm text-light-on-surface hover:bg-light-surface-container-low lg:h-auto lg:min-h-[36px] lg:w-auto lg:px-md lg:py-xs',
}

export function Icon({ name, size = 18, className = '' }: { name: string; size?: number; className?: string }) {
  return <span aria-hidden="true" className={`material-symbols-outlined ${className}`} style={{ fontSize: size }}>{name}</span>
}

export function Wave({ size = 18 }: { size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
    <line x1="4" y1="10" x2="4" y2="14" /><line x1="9" y1="6" x2="9" y2="18" /><line x1="14" y1="4" x2="14" y2="20" /><line x1="19" y1="8" x2="19" y2="16" />
  </svg>
}

export function Brand() {
  return <>
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-light-on-primary"><Wave /></span>
    <span className="flex flex-col text-left">
      <span className="font-headline text-headline-sm text-light-on-surface">Parlé</span>
      <span className="text-label-sm text-light-on-surface-variant">Atelier d’anglais</span>
    </span>
  </>
}

export function Listen({ text, title = 'Écouter la phrase', label = 'Écouter', variant = 'default', language = 'en-US' }: { text: string; title?: string; label?: string; variant?: keyof typeof listenStyles; language?: string }) {
  return <button type="button" className={listenStyles[variant]} aria-label={title} title={title} onClick={() => speakPhrase(text, 0.95, language)}>
    <Icon name="volume_up" size={variant === 'revision' ? 18 : 16} /><span className={variant === 'turn' ? 'hidden lg:inline' : ''}>{label}</span>
  </button>
}

export function PageHeader({ title, overline, action, home = false }: { title: string; overline?: string; action?: ReactNode; home?: boolean }) {
  return <header className={`flex flex-wrap justify-between gap-md ${home ? 'items-center' : 'items-end'}`}>
    <div className={`flex flex-col gap-xs ${action ? '' : 'w-full'}`}>{overline && <span className={`text-label-sm ${home ? 'text-light-on-surface-variant' : 'text-primary'}`}>{overline}</span>}
      <h1 className="font-headline text-display-lg-mobile text-light-on-surface lg:text-display-lg">{title}</h1>
    </div>{action}
  </header>
}

export function Page({ children, narrow = false }: { children: ReactNode; narrow?: boolean }) {
  return <div className="flex-1 px-md py-lg lg:px-xl lg:py-2xl"><div className={`mx-auto flex flex-col gap-xl ${narrow ? 'max-w-3xl' : 'max-w-5xl'}`}>{children}</div></div>
}

export function Empty({ icon, title, detail, action }: { icon: string; title: string; detail: string; action?: ReactNode }) {
  return <div className={`${sheet} flex flex-col items-center gap-sm text-center`}>
    <Icon name={icon} size={24} className="text-primary" />
    <h2 className="font-headline text-headline-sm">{title}</h2><p className="text-body-md text-light-on-surface-variant">{detail}</p>{action}
  </div>
}
