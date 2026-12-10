import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve, sep } from 'node:path'
import test from 'node:test'
import { DELETE as erase, GET as read, PATCH as practice, POST as bootstrap, PUT as saveProfile } from '../app/api/local-data/route.ts'
import { localStore } from '../lib/local-store.ts'
import { emptyProfile } from '../lib/profile.ts'

const origin = 'http://127.0.0.1:3210/api/local-data'
function request(method: string, body?: unknown, headers: HeadersInit = {}) {
  return new Request(origin, {
    method,
    headers: body === undefined ? headers : { 'Content-Type': 'application/json', ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
}

test('local data routes migrate, validate and erase SQLite state on loopback only', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'parle-routes-'))
  const oldDirectory = process.env.PARLE_DATA_DIR
  process.env.PARLE_DATA_DIR = directory
  try {
    assert.equal((await (await read(request('GET'))).json()).initialized, false)
    assert.equal((await saveProfile(request('PUT', { profile: emptyProfile() }, { Origin: 'https://other.invalid' }))).status, 403)
    assert.equal((await read(request('GET', undefined, { Host: 'other.invalid' }))).status, 403)
    assert.equal((await bootstrap(request('POST', { type: 'bootstrap', profile: null, practice: 12 }))).status, 400)

    const profile = { ...emptyProfile(), level: 'A1' }
    const migrated = await bootstrap(request('POST', {
      type: 'bootstrap', profile: JSON.stringify(profile), practice: JSON.stringify({ goalMinutes: 45, days: {} }),
    }))
    assert.equal(migrated.status, 200)
    assert.equal((await migrated.json()).practice.goalMinutes, 45)
    assert.equal((await practice(request('PATCH', { type: 'span', span: { start: 10, end: 5_000, activity: 'lesson' } }))).status, 400)
    assert.equal((await practice(request('PATCH', { type: 'goal', minutes: 15 }))).status, 200)
    assert.equal((await (await read(request('GET'))).json()).practice.goalMinutes, 15)
    const result = { id: 'book2-boissons', kind: 'lesson', completedAt: Date.now(), score: 4, total: 4, passed: true }
    assert.equal((await practice(request('PATCH', { type: 'result', result: { ...result, score: 8 } }))).status, 400)
    assert.equal((await practice(request('PATCH', { type: 'result', result }))).status, 200)
    const stored = await (await read(request('GET'))).json()
    assert.equal(Object.values(stored.practice.results).flat().length, 1)

    assert.equal((await saveProfile(request('PUT', { profile: { ...profile, retention: 'level' } }))).status, 200)
    assert.equal((await (await read(request('GET'))).json()).practice.goalMinutes, 30)
    assert.equal((await erase(request('DELETE'))).status, 200)
    assert.equal((await (await read(request('GET'))).json()).profile.level, null)
  } finally {
    localStore().close()
    if (oldDirectory === undefined) delete process.env.PARLE_DATA_DIR
    else process.env.PARLE_DATA_DIR = oldDirectory
    assert.ok(resolve(directory).startsWith(resolve(tmpdir()) + sep))
    rmSync(directory, { recursive: true, force: true })
  }
})
