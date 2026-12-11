import test from 'node:test'
import assert from 'node:assert/strict'
import { emptyProfile, retainProfile, rememberSession, readProfile, recordAssessment, practiceStreak } from '../lib/profile.ts'
import { conversationEvent, historyItem, rememberable } from '../lib/conversation.ts'
import { placementAnswers, sessionConfig } from '../lib/contracts.ts'
import { voiceActivitySignal, voiceTranscript, type CodexVoiceFrame } from '../lib/live-voice.ts'
import { readNdjson } from '../lib/ndjson.ts'
import { coachTextPrefix } from '../lib/coach-reply.ts'
import { activities, levels, lessonsForLevel, professionalScenarios, scenarios, scenariosForLevel, type Scenario } from '../lib/catalog.ts'
import { book2Lessons } from '../lib/book2.ts'
import { answerMatches } from '../lib/learning.ts'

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
    const { instructions } = sessionConfig(scene.id, 'B2', true)
    assert.ok(instructions.includes('CEFR B2'))
    assert.ok(instructions.includes(scene.opening))
    assert.ok(instructions.includes(scene.roleplay.coach))
  }
})

test('opening is only given to a new live session and follow-ups must vary', () => {
  const first = sessionConfig('restaurant', 'A2', true).instructions
  const continued = sessionConfig('restaurant', 'A2').instructions
  assert.ok(first.includes('Good evening. Are you ready to order?'))
  assert.ok(!continued.includes('Good evening. Are you ready to order?'))
  assert.ok(continued.includes('do not repeat a previous question'))
})

test('free conversation coaches in French when useful without turning every reply into a question', () => {
  const free = sessionConfig('free', 'B1').instructions
  const guided = sessionConfig('restaurant', 'B1').instructions
  assert.match(free, /not an interviewer running through questions/)
  assert.match(free, /Sometimes ask one open follow-up/)
  assert.match(free, /short, natural French/)
  assert.match(free, /what they meant/)
  assert.match(free, /do not invent one/)
  assert.match(free, /Never judge pronunciation/)
  assert.doesNotMatch(guided, /not an interviewer running through questions/)
})

test('book2 lessons have distinct sources and four answerable native exercises', () => {
  assert.equal(book2Lessons.length, 4)
  assert.equal(new Set(book2Lessons.map(lesson => lesson.id)).size, book2Lessons.length)
  for (const lesson of book2Lessons) {
    assert.match(lesson.sourceUrl, /^https:\/\/www\.goethe-verlag\.com\/book2\/FR\/FREN\/FREN\d{3}\.HTM$/)
    assert.deepEqual(lesson.questions.map(question => question.kind), ['writing', 'order', 'writing', 'speaking'])
    for (const question of lesson.questions) assert.ok(answerMatches(question, question.answers[0]))
  }
  const scored = recordAssessment({ ...emptyProfile(), level: 'A1' }, book2Lessons[0], 4)
  assert.equal(readProfile(JSON.stringify(scored)).results[book2Lessons[0].id].best, 4)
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

test('the live voice status follows the learner, the real response gap and the coach', () => {
  let messages: Parameters<typeof voiceTranscript>[0] = []
  let id = 0
  const frames: Extract<CodexVoiceFrame, { role: 'learner' | 'coach' }>[] = [
    { type: 'delta', role: 'learner', text: 'I am' },
    { type: 'done', role: 'learner', text: 'I am excited.' },
    { type: 'delta', role: 'coach', text: 'That sounds' },
    { type: 'done', role: 'coach', text: 'That sounds exciting.' },
  ]
  const signals = frames.map(frame => {
    messages = voiceTranscript(messages, frame, () => String(++id))
    return voiceActivitySignal(messages, frame)
  })
  assert.deepEqual(signals, ['hearing', 'thinking', 'speaking', 'ready'])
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
