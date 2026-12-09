import type { DailyPractice } from './daily-practice'
import type { LocalSnapshot, PracticeUpdate } from './local-store'
import type { Profile } from './profile'

export const practiceKey = 'parle-daily-practice-v1'
export const privateKey = 'parle-daily-practice-private-v1'

async function localRequest<T>(method: string, body?: unknown): Promise<T> {
  const payload = body === undefined ? undefined : JSON.stringify(body)
  const response = await fetch('/api/local-data', {
    method,
    cache: 'no-store',
    keepalive: Boolean(payload && payload.length < 60_000),
    headers: payload === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: payload,
  })
  if (!response.ok) throw new Error(`Sauvegarde locale indisponible (${response.status})`)
  return response.json() as Promise<T>
}

export const readLocalData = () => localRequest<LocalSnapshot>('GET')
export const bootstrapLocalData = (profile: string | null, practice: string | null) =>
  localRequest<LocalSnapshot>('POST', { type: 'bootstrap', profile, practice })
export const saveLocalProfile = (profile: Profile) => localRequest<LocalSnapshot>('PUT', { profile })
export const changeLocalPractice = (change: PracticeUpdate) => localRequest<DailyPractice>('PATCH', change)
export const eraseLocalData = () => localRequest<LocalSnapshot>('DELETE')

let pendingWrite: Promise<unknown> = Promise.resolve()

// Profile saves, practice samples and erasure must reach SQLite in user-action order.
export function queueLocalWrite<T>(work: () => Promise<T>): Promise<T> {
  const next = pendingWrite.then(work, work)
  pendingWrite = next.catch(() => {})
  return next
}
