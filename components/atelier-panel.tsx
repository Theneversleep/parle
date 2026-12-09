'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { Icon, secondary } from './ui'

export function AtelierPanel({ label, open, onClose, compact = false, children }: {
  label: string
  open: boolean
  onClose: () => void
  compact?: boolean
  children: ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const content = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (open && !element.open) element.showModal()
    if (!open && element.open) element.close()
  }, [open])

  useEffect(() => { content.current?.scrollTo({ top: 0 }) }, [label])

  return <dialog ref={dialog} aria-label={label}
    onCancel={event => { event.preventDefault(); onClose() }}
    className={`atelier-panel overflow-hidden border border-line bg-light-background text-light-on-surface backdrop:bg-charcoal/20 ${compact ? 'atelier-panel-compact' : ''}`}>
    {open && <div className="flex max-h-full min-h-0 flex-col">
      <div className="flex shrink-0 justify-end border-b border-line bg-light-surface px-md py-xs">
        <button type="button" onClick={onClose} className={secondary}><Icon name="close" /> Fermer le panneau</button>
      </div>
      <div ref={content} className="min-h-0 overflow-y-auto overscroll-contain">{children}</div>
    </div>}
  </dialog>
}
