import test from 'node:test'
import assert from 'node:assert/strict'
import { emptyProfile, retainProfile, rememberSession, readProfile, practiceStreak } from '../lib/profile.ts'
import { conversationEvent, historyItem, rememberable } from '../lib/conversation.ts'
import { placementAnswers, sessionConfig } from '../lib/contracts.ts'
import { voiceTranscript, type CodexVoiceFrame } from '../lib/live-voice.ts'
import { readNdjson } from '../lib/ndjson.ts'
import { coachTextPrefix } from '../lib/coach-reply.ts'
import { activities, levels, lessonsForLevel, professionalScenarios, scenarios, scenariosForLevel, type Scenario } from '../lib/catalog.ts'

test('reducing retention drops the data excluded by the new setting', () => {
  const full = {
    ...emptyProfile(), retention: 'full' as const, level: 'B1' as const,
    completed: ['introductions'],
    corrections: [{ id: 'one', original: 'I go yesterday', improved: 'I went yesterday', explanation: 'Passé.', date: '2026-12-08' }],
    history: [{ id: 's', title: 'Au restaurant', date: '2026-12-08', messages: [] }],
  }
  assert.deepEqual(retainProfile(full, 'practice').history, [])
  assert.equal(retainProfile(full, 'practice').corrections.length, 1)
  assert.deepEqual(retainProfile(full, 'level'), {
    ...emptyProfile(), retention: 'level', level: 'B1',
  })
})

test('in-memory messages do not become history in the default setting', () => {
  const record = { id: 's', title: 'Libre', date: '2026-12-08', messages: [] }
  assert.deepEqual(rememberSession(emptyProfile(), record).history, [])
  const full = retainProfile(emptyProfile(), 'full')
  assert.deepEqual(rememberSession(rememberSession(full, record), { ...record, title: 'Updated' }).history, [{ ...record, title: 'Updated' }])
  assert.equal(readProfile('{old:').retention, 'practice')
})

test('late learner transcription fills the original item and does not reorder turns', () => {
  let messages = conversationEvent([], { type: 'input_audio_buffer.committed', item_id: 'a' })
  messages = conversationEvent(messages, { type: 'response.output_audio_transcript.delta', item_id: 'b', response_id: 'r', delta: 'Hello' })
  messages = conversationEvent(messages, { type: 'conversation.item.input_audio_transcription.completed', item_id: 'a', transcript: 'Hi!' })
  messages = conversationEvent(messages, { type: 'response.output_audio_transcript.done', item_id: 'b', response_id: 'r', transcript: 'Hello there.' })
  assert.deepEqual(messages.map(x => [x.id, x.text, x.status]), [['a','Hi!','done'], ['b','Hello there.','done']])
})

test('interrupted response is visible but is excluded from reconnection context', () => {
  let messages = conversationEvent([], { type: 'response.output_audio_transcript.delta', item_id: 'b', response_id: 'r', delta: 'Let me' })
  messages = conversationEvent(messages, { type: 'response.done', response: { id: 'r', status: 'cancelled' } })
  assert.equal(messages[0].status, 'interrupted')
  assert.deepEqual(rememberable(messages), [])
  assert.deepEqual(historyItem({ id: 'a', role: 'learner', mode: 'voice', text: 'Hi!', status: 'done' }), {
    type: 'message', role: 'user', content: [{ type: 'input_text', text: 'Hi!' }],
  })
})

test('placement rejects incomplete and whitespace-only answers', () => {
  assert.equal(placementAnswers(['yes', 'yes', 'yes']), null)
  assert.equal(placementAnswers(['yes', 'yes', 'yes', '  ']), null)
  assert.deepEqual(placementAnswers([' a ', 'b', 'c', 'd']), ['a', 'b', 'c', 'd'])
})

test('diagnostic audio is transcribed without generating a conversation turn', () => {
  const config = sessionConfig('placement', 'A2')
  assert.equal(config.audio.input.turn_detection.create_response, false)
  assert.equal(config.audio.input.turn_detection.interrupt_response, true)
  assert.equal(config.audio.input.transcription.model, 'gpt-transcribe')
  assert.equal(sessionConfig('restaurant', 'B1').audio.input.turn_detection.create_response, true)
})

test('the coach receives both lesson prompts in their planned order', () => {
  const { instructions } = sessionConfig('introductions', 'B1')
  const first = instructions.indexOf('Introduce yourself in two sentences.')
  const second = instructions.indexOf('Ask me a question to get to know me.')
  assert.ok(first > 0 && second > first)
})

test('professional scenes have distinct IDs and give the coach a role and level', () => {
  assert.equal(new Set(activities.map(activity => activity.id)).size, activities.length)
  for (const scene of professionalScenarios) {
    assert.ok(activities.includes(scene))
    const { instructions } = sessionConfig(scene.id, 'B2')
    assert.ok(instructions.includes('CEFR B2'))
    assert.ok(instructions.includes(scene.opening))
    assert.ok(instructions.includes(scene.roleplay.coach))
  }
})

test('every CEFR level offers guided lessons, pronunciation and both types of role-play', () => {
  for (const level of levels) {
    const lessons = lessonsForLevel(level)
    assert.equal(lessons.length, 2)
    assert.ok(lessons.every(lesson => lesson.level === level && lesson.pronunciation && lesson.prompts.length === 2))
    for (const catalog of [scenarios, professionalScenarios]) {
      const available = scenariosForLevel<Scenario>(catalog, level)
      assert.ok(available.length > 0)
      assert.ok(available.every(scene => scene.levels.includes(level)))
    }
  }
})

test('the progress badge counts consecutive practice days only', () => {
  const today = new Date(2026, 11, 8, 12)
  assert.equal(practiceStreak(['2026-12-01', '2026-12-06', '2026-12-07'], today), 2)
  assert.equal(practiceStreak(['2026-12-01', '2026-12-06'], today), 0)
})

test('live Codex groups overlapping user and coach captions independently', () => {
  const frames: CodexVoiceFrame[] = [
    { type: 'delta', role: 'learner', text: 'I would' },
    { type: 'delta', role: 'coach', text: 'Of course' },
    { type: 'delta', role: 'learner', text: ' like tea' },
    { type: 'done', role: 'learner', text: 'I would like tea.' },
    { type: 'done', role: 'coach', text: 'Of course. Anything else?' },
  ]
  let id = 0
  const turns = frames.reduce<Parameters<typeof voiceTranscript>[0]>((messages, frame) => {
    if (!('role' in frame)) return messages
    return voiceTranscript(messages, frame, () => String(++id))
  }, [])
  assert.deepEqual(turns.map(({ role, text, status }) => [role, text, status]), [
    ['learner', 'I would like tea.', 'done'], ['coach', 'Of course. Anything else?', 'done'],
  ])
})

test('live Codex reads split JSON frames without losing accented transcript characters', async () => {
  const events = [{ type: 'sdp', sdp: 'v=0' }, { type: 'done', role: 'coach', text: 'répète' }]
  const bytes = new TextEncoder().encode(events.map(event => JSON.stringify(event) + '\n').join(''))
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const byte of bytes) controller.enqueue(new Uint8Array([byte]))
      controller.close()
    },
  })
  const decoded = []
  for await (const event of readNdjson<CodexVoiceFrame>(stream)) decoded.push(event)
  assert.deepEqual(decoded, events)
})

test('coach streaming decodes partial JSON text without leaking syntax or corrections', () => {
  assert.equal(coachTextPrefix('{"te'), '')
  assert.equal(coachTextPrefix('{"text":"She said \\'), 'She said ')
  assert.equal(coachTextPrefix('{"text":"She said \\"Hello\\".'), 'She said "Hello".')
  assert.equal(coachTextPrefix('{"text":"Très bien.","correction":{"original":"sample"}}'), 'Très bien.')
})
