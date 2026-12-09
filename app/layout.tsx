import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import '@fontsource-variable/inter'
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/jetbrains-mono'
import 'material-symbols/outlined.css'
import './styles.css'

export const metadata: Metadata = {
  title: 'Parlé — Atelier d’anglais',
  description: 'Pratique l’anglais à la voix et au clavier avec ton coach.',
}

export const viewport: Viewport = {
  interactiveWidget: 'resizes-content',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="fr"><body className="bg-light-background font-body text-light-on-background antialiased">{children}</body></html>
}
