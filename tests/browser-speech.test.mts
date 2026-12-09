import test from 'node:test'
import assert from 'node:assert/strict'
import { listenOnce } from '../lib/browser-speech.ts'

test('browser dictation submits only the completed turn', () => {
  class Recognition {
    static current: Recognition
    lang = ''
    interimResults = false
    onresult: ((event: { results: { isFinal: boolean; 0: { transcript: string } }[] }) => void) | null = null
    onend: (() => void) | null = null

    start() { Recognition.current = this }
    abort() {}
  }
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'window')
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: { webkitSpeechRecognition: Recognition, setTimeout, clearTimeout },
  })
  const completed: string[] = []
  let cancel: (() => void) | undefined
  try {
    cancel = listenOnce({
      recognized: text => completed.push(text),
      error: message => assert.fail(message),
    })
    const recognizer = Recognition.current
    assert.equal(recognizer.lang, 'en-US')
    assert.equal(recognizer.interimResults, false)
    recognizer.onresult?.({ results: [{ isFinal: false, 0: { transcript: 'I would' } }] })
    recognizer.onresult?.({ results: [{ isFinal: true, 0: { transcript: 'I would like some water.' } }] })
    assert.deepEqual(completed, [])
    recognizer.onend?.()
    assert.deepEqual(completed, ['I would like some water.'])
    assert.equal(recognizer.onend, null)
  } finally {
    cancel?.()
    if (previous) Object.defineProperty(globalThis, 'window', previous)
    else Reflect.deleteProperty(globalThis, 'window')
  }
})
