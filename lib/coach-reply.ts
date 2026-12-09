import type { Correction } from './profile.ts'

export type CoachReply = { text: string; correction: Pick<Correction, 'original' | 'improved' | 'explanation'> | null }
export type CoachFrame =
  | { type: 'delta'; text: string }
  | ({ type: 'done' } & CoachReply)
  | { type: 'error'; message: string }

export function coachTextPrefix(json: string) {
  // Only release complete JSON characters from the leading text field.
  const match = /^\s*\{\s*"text"\s*:\s*"((?:[^"\\\u0000-\u001f]|\\(?:["\\/bfnrt]|u[0-9a-fA-F]{4}))*)/.exec(json)
  if (!match) return ''
  const decoded: string = JSON.parse(`"${match[1]}"`)
  return decoded.replace(/[\uD800-\uDBFF]$/, '')
}
