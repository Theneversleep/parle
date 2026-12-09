'use client'

import { useId } from 'react'
import { levelLabels, levels, type Level } from '../lib/catalog'

export function LevelPicker({ value, onChange, disabled = false }: {
  value: Level
  onChange: (level: Level) => void
  disabled?: boolean
}) {
  const name = useId()
  return <fieldset disabled={disabled} className="min-w-0">
    <legend className="sr-only">Niveau CECRL</legend>
    <div className="grid grid-cols-5 gap-xs rounded-xl border border-line bg-light-surface p-xs sm:gap-sm sm:p-sm">
      {levels.map(level => <label key={level} className="min-w-0">
        <input type="radio" name={name} value={level} checked={value === level} onChange={() => onChange(level)} className="peer sr-only" />
        <span className="flex min-h-[44px] cursor-pointer flex-col items-center justify-center gap-xs rounded border border-transparent px-xs py-xs text-center text-light-on-surface-variant hover:bg-light-surface-container-low peer-checked:border-primary peer-checked:bg-soft-blue peer-checked:text-primary peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary peer-disabled:cursor-default sm:min-h-[60px]">
          <strong className="text-title-sm sm:text-title-md">{level}</strong>
          <span className="sr-only sm:not-sr-only sm:max-w-full sm:text-label-sm">{levelLabels[level]}</span>
        </span>
      </label>)}
    </div>
  </fieldset>
}
