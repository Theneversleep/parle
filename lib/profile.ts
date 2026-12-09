import type { Level } from './catalog.ts'
import type { Message } from './conversation.ts'

export type Retention = 'level' | 'practice' | 'full'
export type Correction = { id: string; original: string; improved: string; explanation: string; date: string; activity?: string }
export type SessionRecord = { id: string; date: string; title: string; messages: Message[] }
export type Profile = {
  retention: Retention
  level: Level | null
  completed: string[]
  days: string[]
  corrections: Correction[]
  history: SessionRecord[]
}
export const storageKey = 'parle-profile-v1'

export function emptyProfile(): Profile {
  return { retention: 'practice', level: null, completed: [], days: [], corrections: [], history: [] }
}

export function retainProfile(profile: Profile, retention: Retention): Profile {
  return {
    ...profile,
    retention,
    completed: retention === 'level' ? [] : profile.completed,
    days: retention === 'level' ? [] : profile.days,
    corrections: retention === 'level' ? [] : profile.corrections,
    history: retention === 'full' ? profile.history : [],
  }
}

export function rememberSession(profile: Profile, record: SessionRecord): Profile {
  if (profile.retention !== 'full') return profile
  return { ...profile, history: [record, ...profile.history.filter(session => session.id !== record.id)] }
}

export function readProfile(raw: string | null): Profile {
  try {
    const current = JSON.parse(raw ?? 'null')
    if (!current || !['level', 'practice', 'full'].includes(current.retention)) return emptyProfile()
    return retainProfile({
      retention: current.retention,
      level: ['A1', 'A2', 'B1', 'B2', 'C1'].includes(current.level) ? current.level : null,
      completed: Array.isArray(current.completed) ? current.completed : [],
      days: Array.isArray(current.days) ? current.days : [],
      corrections: Array.isArray(current.corrections) ? current.corrections : [],
      history: Array.isArray(current.history) ? current.history : [],
    }, current.retention)
  } catch {
    return emptyProfile()
  }
}

export function localDate(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function practiceStreak(days: string[], today = new Date()) {
  const date = new Date(today)
  const practised = new Set(days)
  if (!practised.has(localDate(date))) date.setDate(date.getDate() - 1)
  let count = 0
  while (practised.has(localDate(date))) {
    count++
    date.setDate(date.getDate() - 1)
  }
  return count
}
