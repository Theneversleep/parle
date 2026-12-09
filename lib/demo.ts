import type { Activity, Level } from './catalog'

const examples = [
  { pattern: /\bi go yesterday\b/i, improved: 'I went yesterday', explanation: 'Avec « yesterday », utilise le passé de go.' },
  { pattern: /\bi am agree\b/i, improved: 'I agree', explanation: 'Agree est déjà un verbe. Retire « am ».' },
  { pattern: /\bi have (\d{1,2}) years old\b/i, improved: 'I am $1 years old', explanation: 'Pour donner ton âge, utilise le verbe to be.' },
  { pattern: /\bi want the salmon\b/i, improved: 'I’d like the salmon', explanation: 'Pour commander poliment, « I’d like » sonne plus naturel.' },
  { pattern: /\bhe go(?:es)? yesterday\b/i, improved: 'He went yesterday', explanation: 'Le passé de go est went pour toutes les personnes.' },
  { pattern: /\bwhere i can\b/i, improved: 'Where can I', explanation: 'Dans une question directe, place « can » avant « I ».' },
  { pattern: /\bpeople is\b/i, improved: 'people are', explanation: '« People » appelle généralement un verbe au pluriel.' },
]

export function demoReply(activity: Activity, input: string, turn: number, level: Level) {
  const rule = examples.find(example => example.pattern.test(input))
  const correction = rule ? {
    original: input.match(rule.pattern)![0],
    improved: input.match(rule.pattern)![0].replace(rule.pattern, rule.improved),
    explanation: rule.explanation,
  } : null
  const lines: Record<string, string[]> = {
    restaurant: ['Would you like anything to drink?', 'Would you like to see the dessert menu?', 'Of course. Would you like to pay by card?'],
    travel: ['May I have your name, please?', 'Of course. Would you prefer a room facing the courtyard?'],
    introductions: ['Nice to meet you! Now, what would you like to ask me?', 'I work from home. What do you enjoy doing outside work?'],
    questions: ['Of course. Now, how would you politely ask to move to another table?', 'Certainly. Is there anything else you’d like to ask?'],
    past: ['What happened next?', 'How did you feel about it?'],
    free: level === 'A1' || level === 'A2'
      ? ['What do you like about it?', 'When did that happen?', 'Can you tell me a little more?']
      : ['What makes that interesting to you?', 'How would you explain it to someone new to the topic?', 'Could you give me a concrete example?'],
  }
  const replies = activity.roleplay?.followUps ?? lines[activity.id] ?? lines.free
  const next = replies[(turn - 1) % replies.length]
  return {
    correction,
    text: correction ? `${correction.explanation} « ${correction.improved} ». ${next}` : next,
  }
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
