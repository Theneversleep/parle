import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { POST as coach } from '../app/api/coach/route.ts'
import { POST as codexLive } from '../app/api/codex-live/route.ts'
import { readNdjson } from '../lib/ndjson.ts'
import type { CoachFrame } from '../lib/coach-reply.ts'
import { POST as realtime } from '../app/api/realtime/route.ts'
import { POST as placement } from '../app/api/placement/route.ts'
import { POST as production } from '../app/api/production/route.ts'
import { POST as revision } from '../app/api/revision/route.ts'
import { POST as pronunciation } from '../app/api/pronunciation-token/route.ts'
import { GET as status } from '../app/api/status/route.ts'

const origin = 'http://127.0.0.1:3210'
const offer = 'v=0\r\no=- 1 1 IN IP4 127.0.0.1\r\ns=-\r\nt=0 0\r\n'
const answer = 'v=0\r\no=- 2 2 IN IP4 127.0.0.1\r\ns=-\r\nt=0 0\r\n'
const placementInput = { answers: ['  I am Sam. ', 'I usually read.', 'I went home.', 'I prefer online learning.'] }
const exchange = { learner: 'I go yesterday.', coach: 'Pour le passé, dis « I went yesterday ». What did you do?' }

function post(path: string, value?: unknown, headers: HeadersInit = {}) {
  return new Request(origin + path, {
    method: 'POST',
    headers: value === undefined ? headers : { 'Content-Type': 'application/json', ...headers },
    body: value === undefined ? undefined : JSON.stringify(value),
  })
}

function completed(output: unknown) {
  return Response.json({
    id: 'resp_fixture', object: 'response', status: 'completed',
    output: [{ type: 'message', role: 'assistant', status: 'completed', content: [{ type: 'output_text', text: JSON.stringify(output), annotations: [] }] }],
  })
}

// All credentials in this process are fixtures. Network access is replaced at the provider boundary.
process.env.OPENAI_API_KEY = '  openai-test-key  '
process.env.AZURE_SPEECH_KEY = '  azure-test-key  '
process.env.AZURE_SPEECH_REGION = 'FranceCentral'
process.env.PARLE_CODEX_BIN = '/nonexistent/parle-test-codex'

test('status shares only normalized feature availability', async () => {
  const response = await status(new Request(origin + '/api/status'))
  assert.equal(response.headers.get('cache-control'), 'no-store')
  assert.deepEqual(await response.json(), { codex: false, openAI: true, pronunciation: true })
})

test('Codex requests must target the local server with a valid conversation', async () => {
  const input = { activity: 'free', level: 'A2', text: 'I go yesterday.', history: [], saveCorrection: true }
  assert.equal((await coach(post('/api/coach', input, { Host: 'external.invalid' }))).status, 403)
  assert.equal((await coach(post('/api/coach', input, { Origin: 'https://external.invalid' }))).status, 403)
  assert.equal((await coach(post('/api/coach', { ...input, history: [{ role: 'system', text: 'fake' }] }))).status, 400)
  assert.equal((await coach(post('/api/coach', input))).status, 503)
  const voice = { activity: 'restaurant', level: 'A2', sdp: offer, history: [] }
  assert.equal((await codexLive(post('/api/codex-live', voice, { Host: 'external.invalid' }))).status, 403)
  assert.equal((await codexLive(post('/api/codex-live', { ...voice, sdp: 'invalid' }))).status, 400)
  assert.equal((await codexLive(post('/api/codex-live', voice))).status, 503)
})

test('the local coach uses ChatGPT authentication without sending API keys to Codex', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'parle-codex-test-'))
  const previous = process.env.PARLE_CODEX_BIN
  const binary = join(directory, 'codex')
  try {
    await writeFile(binary, `#!${process.execPath}
const assert = require('node:assert/strict')
assert.equal(process.env.OPENAI_API_KEY, undefined)
if (process.argv[2] === 'login') {
  console.log('Logged in using ChatGPT')
} else {
  assert.ok(process.argv.includes('--ephemeral'))
  assert.ok(process.argv.includes('read-only'))
  assert.ok(process.argv.includes('--ignore-user-config'))
  assert.ok(process.argv.includes('--output-schema'))
  assert.ok(process.argv.includes('model_reasoning_effort="medium"'))
  const prompt = require('node:fs').readFileSync(0, 'utf8')
  assert.match(prompt, /"latest":"I go yesterday\."/)
  console.log(JSON.stringify({ type: 'item.completed', item: { type: 'agent_message', text: JSON.stringify({
    text: 'Pour le passé, dis « I went yesterday ». What did you do?',
    correction: { original: 'I go yesterday', improved: 'I went yesterday', explanation: 'Emploie le passé.' },
  }) } }))
  console.log(JSON.stringify({ type: 'turn.completed' }))
}
`, { mode: 0o700 })
    process.env.PARLE_CODEX_BIN = binary
    const response = await coach(post('/api/coach', { activity: 'free', level: 'A2', text: 'I go yesterday.', history: [], saveCorrection: true }))
    assert.equal(response.status, 200)
    assert.equal((await response.json()).correction.improved, 'I went yesterday')
    const noRetention = await coach(post('/api/coach', { activity: 'free', level: 'A2', text: 'I go yesterday.', history: [], saveCorrection: false }))
    assert.equal(noRetention.status, 200)
    assert.equal((await noRetention.json()).correction, null)
  } finally {
    process.env.PARLE_CODEX_BIN = previous
    await rm(directory, { recursive: true, force: true })
  }
})

test('the coach streams only reply text and reuses the Codex thread on the next turn', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'parle-codex-stream-test-'))
  const previous = process.env.PARLE_CODEX_BIN
  const binary = join(directory, 'codex')
  try {
    await writeFile(binary, `#!${process.execPath}
const assert = require('node:assert/strict')
assert.equal(process.env.OPENAI_API_KEY, undefined)
if (process.argv[2] === 'login') {
  console.log('Logged in using ChatGPT')
} else {
  const lines = require('node:readline').createInterface({ input: process.stdin })
  const send = value => console.log(JSON.stringify(value))
  const notify = (method, params) => send({ method, params: { ...params, threadId: 'thread-1' } })
  let rounds = 0
  lines.on('line', line => {
    const request = JSON.parse(line)
    if (request.method === 'initialize') send({ id: request.id, result: {} })
    if (request.method === 'thread/start') {
      assert.equal(request.params.ephemeral, true)
      assert.match(request.params.baseInstructions, /not an interviewer running through questions/)
      send({ id: request.id, result: { thread: { id: 'thread-1' } } })
    }
    if (request.method !== 'turn/start') return
    assert.equal(request.params.effort, 'medium')
    const input = JSON.parse(request.params.input[0].text)
    assert.deepEqual(input.history, [])
    const text = ++rounds === 1 ? 'Hello! What are you practising?' : 'Nice. What would you like to practise next?'
    assert.equal(input.latest, rounds === 1 ? 'Hello.' : 'English.')
    const reply = JSON.stringify({ text, correction: null })
    send({ id: request.id, result: { turn: { id: String(rounds) } } })
    notify('item/agentMessage/delta', { delta: reply.slice(0, 15) })
    notify('item/agentMessage/delta', { delta: reply.slice(15) })
    notify('item/completed', { item: { type: 'agentMessage', text: reply } })
    notify('turn/completed', { turn: { status: 'completed' } })
    if (rounds === 2) {
      lines.close()
      process.stdin.destroy()
    }
  })
}
`, { mode: 0o700 })
    process.env.PARLE_CODEX_BIN = binary
    const sessionId = crypto.randomUUID()
    async function turn(text: string, history: { role: string; text: string }[]) {
      const request = post('/api/coach', { activity: 'free', level: 'A2', text, history, sessionId, saveCorrection: false }, { Accept: 'application/x-ndjson' })
      const response = await coach(request)
      assert.equal(response.status, 200)
      assert.match(response.headers.get('content-type') ?? '', /ndjson/)
      const frames: CoachFrame[] = []
      for await (const frame of readNdjson<CoachFrame>(response.body!)) frames.push(frame)
      return frames
    }
    const first = await turn('Hello.', [])
    assert.deepEqual(first, [
      { type: 'delta', text: 'Hello!' },
      { type: 'delta', text: ' What are you practising?' },
      { type: 'done', text: 'Hello! What are you practising?', correction: null },
    ])
    const firstReply = first.at(-1)
    assert.ok(firstReply?.type === 'done')
    const second = await turn('English.', [{ role: 'learner', text: 'Hello.' }, { role: 'coach', text: firstReply.text }])
    assert.deepEqual(second.at(-1), { type: 'done', text: 'Nice. What would you like to practise next?', correction: null })
  } finally {
    process.env.PARLE_CODEX_BIN = previous
    await rm(directory, { recursive: true, force: true })
  }
})

test('the browser origin matches the request Host when Next normalizes the route URL', async context => {
  const provider = context.mock.method(globalThis, 'fetch', async () => { throw new Error('unexpected network') })
  const request = (sentOrigin: string) => new Request('http://localhost:3210/api/placement', {
    method: 'POST',
    headers: { Host: '127.0.0.1:3210', Origin: sentOrigin, 'X-Forwarded-Host': 'other.invalid', 'Content-Type': 'application/json' },
    body: '{}',
  })
  assert.equal((await placement(request(origin))).status, 400)
  assert.equal((await placement(request('http://other.invalid'))).status, 403)
  assert.equal(provider.mock.callCount(), 0)
})

test('cross-site attempts and invalid SDP fail before calling OpenAI', async context => {
  const upstream = context.mock.method(globalThis, 'fetch', async () => { throw new Error('unexpected network') })
  const crossSite = await realtime(post('/api/realtime', { sdp: offer, activity: 'restaurant', level: 'B1' }, { 'Sec-Fetch-Site': 'cross-site' }))
  const invalid = await realtime(post('/api/realtime', { sdp: 'v=01234', activity: 'restaurant', level: 'B1' }))
  assert.equal(crossSite.status, 403)
  assert.equal(invalid.status, 400)
  assert.equal(upstream.mock.callCount(), 0)
})

test('Realtime constructs a multipart call with a normalized key and returns the SDP', async context => {
  context.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    assert.equal(url, 'https://api.openai.com/v1/realtime/calls')
    assert.ok(init.body instanceof FormData)
    assert.equal(new Headers(init.headers).get('authorization'), 'Bearer openai-test-key')
    assert.equal(init.body.get('sdp'), offer)
    const session = JSON.parse(String(init.body.get('session')))
    assert.equal(session.model, 'gpt-realtime-2.1')
    assert.equal(session.audio.input.turn_detection.create_response, false)
    assert.equal(session.audio.output.speed, 0.95)
    return new Response(answer, { status: 201 })
  })
  const response = await realtime(post('/api/realtime', { sdp: offer, activity: 'placement', level: 'B1' }))
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('content-type'), 'application/sdp')
  assert.equal(response.headers.get('cache-control'), 'no-store')
  assert.equal(await response.text(), answer)
})

test('Realtime rejects a non-SDP provider success response', async context => {
  context.mock.method(globalThis, 'fetch', async () => Response.json({ secretDetail: 'provider-private' }))
  const response = await realtime(post('/api/realtime', { sdp: offer, activity: 'restaurant', level: 'A2' }))
  assert.equal(response.status, 502)
  assert.doesNotMatch(await response.text(), /provider-private/)
})

test('the placement route uses structured output and supports an indeterminate level', async context => {
  context.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    assert.equal(url, 'https://api.openai.com/v1/responses')
    const body = JSON.parse(String(init.body))
    assert.equal(body.store, false)
    assert.equal(body.model, 'gpt-6.2-sol')
    assert.equal(body.text.format.strict, true)
    assert.deepEqual(body.text.format.schema.properties.level.type, ['string', 'null'])
    assert.equal(JSON.parse(body.input)[0].answer, 'I am Sam.')
    return completed({ level: null, explanation: 'Essaie des réponses un peu plus développées.' })
  })
  const response = await placement(post('/api/placement', placementInput))
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { level: null, explanation: 'Essaie des réponses un peu plus développées.' })
})

test('placement rejects an out-of-range model response without leaking it', async context => {
  context.mock.method(globalThis, 'fetch', async () => completed({ level: 'C2', explanation: 'provider-private' }))
  const response = await placement(post('/api/placement', placementInput))
  assert.equal(response.status, 502)
  assert.doesNotMatch(await response.text(), /provider-private/)
})

test('oral production uses the level rubric and returns observable language feedback only', async context => {
  const feedback = {
    task: { met: true, feedback: 'Tu indiques deux activités et une raison.' },
    structure: { met: true, feedback: 'Tes projets sont présentés dans un ordre clair.' },
    language: { met: false, feedback: 'Essaie de préciser le moment avec « on Saturday ».' },
  }
  context.mock.method(globalThis, 'fetch', async (_url: string, init: RequestInit) => {
    const body = JSON.parse(String(init.body))
    assert.match(body.instructions, /do not assess sound, accent, pronunciation/)
    const input = JSON.parse(body.input)
    assert.match(input.prompt, /weekend/)
    assert.match(input.criteria.task, /deux activités/i)
    assert.equal(body.store, false)
    return completed(feedback)
  })
  const response = await production(post('/api/production', { level: 'A2', mode: 'speaking', answer: 'I will play football first, and then visit a friend.' }))
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), feedback)
})

test('production rejects incomplete grading and invalid learner input', async context => {
  const upstream = context.mock.method(globalThis, 'fetch', async () => completed({ task: { met: true, feedback: 'provider-private' } }))
  const answer = { level: 'A2', mode: 'writing', answer: 'Do you want to go to the park on Sunday?' }
  assert.equal((await production(post('/api/production', { ...answer, level: 'C2' }))).status, 400)
  assert.equal((await production(post('/api/production', answer, { Origin: 'https://other.invalid' }))).status, 403)
  assert.equal(upstream.mock.callCount(), 0)
  const unusable = await production(post('/api/production', answer))
  assert.equal(unusable.status, 502)
  assert.doesNotMatch(await unusable.text(), /provider-private/)
})

test('upstream rate limits stay retryable and the private response stays server-side', async context => {
  context.mock.method(globalThis, 'fetch', async () => Response.json({ internal: 'provider-private' }, { status: 429, headers: { 'Retry-After': '12' } }))
  const response = await placement(post('/api/placement', placementInput))
  assert.equal(response.status, 429)
  assert.equal(response.headers.get('retry-after'), '12')
  assert.doesNotMatch(await response.text(), /provider-private/)
})

test('a faithful correction is saved but a correction absent from the dialogue is dropped', async context => {
  const upstream = context.mock.method(globalThis, 'fetch', async () => completed({ correction: {
    original: 'I go yesterday', improved: 'I went yesterday', explanation: 'Emploie le passé avec « yesterday ».',
  } }))
  const good = await revision(post('/api/revision', exchange))
  assert.equal(good.status, 200)
  assert.equal((await good.json()).correction.improved, 'I went yesterday')
  upstream.mock.mockImplementation(async () => completed({ correction: {
    original: 'I go yesterday', improved: 'I travelled last night', explanation: 'Une correction inventée.',
  } }))
  const unsupported = await revision(post('/api/revision', exchange))
  assert.equal(unsupported.status, 200)
  assert.deepEqual(await unsupported.json(), { correction: null })
})

test('Azure mints a short-lived browser token with the normalized region', async context => {
  context.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    assert.equal(url, 'https://francecentral.api.cognitive.microsoft.com/sts/v1.0/issueToken')
    assert.equal(new Headers(init.headers).get('ocp-apim-subscription-key'), 'azure-test-key')
    assert.equal(new Headers(init.headers).get('content-type'), 'application/x-www-form-urlencoded')
    assert.equal(init.body, '')
    return new Response('speech.token.fixture\n')
  })
  const response = await pronunciation(post('/api/pronunciation-token'))
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('cache-control'), 'no-store')
  assert.deepEqual(await response.json(), { token: 'speech.token.fixture', region: 'francecentral' })
})

test('an Azure token cannot be minted by a cross-origin caller', async context => {
  const fetch = context.mock.method(globalThis, 'fetch', async () => { throw new Error('unexpected network') })
  const response = await pronunciation(post('/api/pronunciation-token', undefined, { Origin: 'https://other.invalid' }))
  assert.equal(response.status, 403)
  assert.equal(fetch.mock.callCount(), 0)
})

test('oversized JSON is rejected without consuming the whole stream', async context => {
  const fetch = context.mock.method(globalThis, 'fetch', async () => { throw new Error('unexpected network') })
  let chunks = 0
  let canceled = false
  const body = new ReadableStream<Uint8Array>({
    pull(controller) {
      chunks += 1
      controller.enqueue(new Uint8Array(20_000).fill(32))
      if (chunks === 20) controller.close()
    },
    cancel() { canceled = true },
  })
  const request = new Request(origin + '/api/placement', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body, duplex: 'half',
  } as RequestInit)
  const response = await placement(request)
  assert.equal(response.status, 400)
  assert.equal(canceled, true)
  assert.ok(chunks < 20)
  assert.equal(fetch.mock.callCount(), 0)
})
