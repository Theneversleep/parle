import { mkdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { addPracticeResult, addPracticeSpan, emptyDailyPractice, readDailyPractice, withDailyGoal, type DailyPractice, type PracticeResult, type PracticeSpan } from './daily-practice.ts'
import { emptyProfile, readProfile, type Profile } from './profile.ts'

export type LocalSnapshot = { initialized: boolean; profile: Profile; practice: DailyPractice }
export type PracticeUpdate = { type: 'span'; span: PracticeSpan } | { type: 'result'; result: PracticeResult } | { type: 'goal'; minutes: number } | { type: 'reset' }
type StateRow = { profile_json: string; practice_json: string }

export function localDataFile() {
  const override = process.env.PARLE_DATA_DIR?.trim()
  const root = override || (process.platform === 'win32'
    ? join(process.env.LOCALAPPDATA || join(homedir(), 'AppData', 'Local'), 'Parlé')
    : process.platform === 'darwin'
      ? join(homedir(), 'Library', 'Application Support', 'Parlé')
      : join(process.env.XDG_DATA_HOME || join(homedir(), '.local', 'share'), 'parle'))
  return join(root, 'parle.sqlite')
}

function fromRow(row: StateRow | undefined): LocalSnapshot {
  if (!row) return { initialized: false, profile: emptyProfile(), practice: emptyDailyPractice() }
  const profile = readProfile(row.profile_json)
  return {
    initialized: true,
    profile,
    practice: profile.retention === 'level' ? emptyDailyPractice() : readDailyPractice(row.practice_json),
  }
}

export function createLocalStore(file: string) {
  mkdirSync(dirname(file), { recursive: true })
  const db = new DatabaseSync(file, { timeout: 5_000 })
  db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;')
  db.exec(`CREATE TABLE IF NOT EXISTS app_state (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    profile_json TEXT NOT NULL,
    practice_json TEXT NOT NULL
  ) STRICT`)

  const select = db.prepare('SELECT profile_json, practice_json FROM app_state WHERE id = 1')
  const insert = db.prepare('INSERT OR IGNORE INTO app_state (id, profile_json, practice_json) VALUES (1, ?, ?)')
  const update = db.prepare('UPDATE app_state SET profile_json = ?, practice_json = ? WHERE id = 1')
  const defaultProfile = JSON.stringify(emptyProfile())
  const defaultPractice = JSON.stringify(emptyDailyPractice())
  const row = () => select.get() as StateRow | undefined
  const snapshot = () => fromRow(row())

  function transaction<T>(work: () => T): T {
    db.exec('BEGIN IMMEDIATE')
    try {
      const result = work()
      db.exec('COMMIT')
      return result
    } catch (error) {
      db.exec('ROLLBACK')
      throw error
    }
  }

  function bootstrap(profileRaw: string | null, practiceRaw: string | null) {
    const profile = readProfile(profileRaw)
    const practice = profile.retention === 'level' ? emptyDailyPractice() : readDailyPractice(practiceRaw)
    return transaction(() => {
      insert.run(JSON.stringify(profile), JSON.stringify(practice))
      return snapshot()
    })
  }

  function saveProfile(value: Profile) {
    const profile = readProfile(JSON.stringify(value))
    return transaction(() => {
      insert.run(defaultProfile, defaultPractice)
      const current = snapshot()
      const practice = profile.retention === 'level' ? emptyDailyPractice() : current.practice
      update.run(JSON.stringify(profile), JSON.stringify(practice))
      return snapshot()
    })
  }

  function updatePractice(change: PracticeUpdate) {
    return transaction(() => {
      insert.run(defaultProfile, defaultPractice)
      const current = snapshot()
      if (current.profile.retention === 'level') return current.practice
      const practice = change.type === 'reset' ? emptyDailyPractice()
        : change.type === 'goal' ? withDailyGoal(current.practice, change.minutes)
          : change.type === 'result' ? addPracticeResult(current.practice, change.result)
            : addPracticeSpan(current.practice, change.span)
      if (practice !== current.practice) update.run(JSON.stringify(current.profile), JSON.stringify(practice))
      return practice
    })
  }

  function erase() {
    return transaction(() => {
      insert.run(defaultProfile, defaultPractice)
      update.run(defaultProfile, defaultPractice)
      return snapshot()
    })
  }

  return { snapshot, bootstrap, saveProfile, updatePractice, erase, close: () => db.close() }
}

let singleton: ReturnType<typeof createLocalStore> | null = null
export function localStore() {
  return singleton ??= createLocalStore(localDataFile())
}
