type RecognitionEvent = { results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }
type Recognition = {
  lang: string
  continuous: boolean
  interimResults: boolean
  onstart: (() => void) | null
  onresult: ((event: RecognitionEvent) => void) | null
  onerror: ((event: { error: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  abort: () => void
}

function recognitionClass() {
  if (typeof window === 'undefined') return undefined
  const browser = window as Window & {
    SpeechRecognition?: new () => Recognition
    webkitSpeechRecognition?: new () => Recognition
  }
  return browser.SpeechRecognition ?? browser.webkitSpeechRecognition
}

export function browserSpeechAvailable() {
  return Boolean(recognitionClass())
}

export function speakPhrase(text: string, rate = 0.95) {
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) return false
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'en-US'
  utterance.rate = rate
  speechSynthesis.cancel()
  speechSynthesis.speak(utterance)
  return true
}

export function listenOnce(callbacks: {
  start?: () => void
  recognized: (text: string) => void
  error: (message: string) => void
}) {
  const SpeechRecognition = recognitionClass()
  if (!SpeechRecognition) throw new Error('La dictée vocale est indisponible dans ce navigateur. Essaie dans Chrome.')
  const recognition = new SpeechRecognition()
  recognition.lang = 'en-US'
  recognition.continuous = false
  recognition.interimResults = false
  let transcript = ''
  let active = true
  function detach() {
    active = false
    window.clearTimeout(timer)
    recognition.onstart = recognition.onresult = recognition.onerror = recognition.onend = null
  }
  function cancel() {
    if (!active) return
    detach()
    recognition.abort()
  }
  const timer = window.setTimeout(() => {
    cancel()
    callbacks.error('Je n’ai pas entendu de réponse. Tu peux réactiver le micro.')
  }, 20_000)
  recognition.onstart = () => callbacks.start?.()
  recognition.onresult = event => {
    transcript = Array.from(event.results).filter(result => result.isFinal).map(result => result[0].transcript).join(' ').trim()
  }
  recognition.onerror = ({ error }) => {
    cancel()
    if (error === 'not-allowed' || error === 'service-not-allowed') callbacks.error('Autorise le micro dans Chrome ou continue au clavier.')
    else if (error === 'no-speech') callbacks.error('Je n’ai rien entendu. Tu peux réessayer.')
    else callbacks.error('La dictée vocale est indisponible. Tu peux réessayer ou écrire ta réponse.')
  }
  recognition.onend = () => {
    detach()
    if (transcript) callbacks.recognized(transcript)
    else callbacks.error('Je n’ai rien entendu. Tu peux réessayer.')
  }
  try { recognition.start() } catch (error) {
    detach()
    throw error
  }
  return cancel
}
