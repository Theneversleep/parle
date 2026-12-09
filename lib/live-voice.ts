import type { Message } from './conversation.ts'

export type CodexVoiceFrame =
  | { type: 'sdp'; sdp: string }
  | { type: 'delta' | 'done'; role: Message['role']; text: string }
  | { type: 'error'; message: string }

export function voiceTranscript(messages: Message[], frame: Extract<CodexVoiceFrame, { role: Message['role'] }>, nextId: () => string): Message[] {
  const previous = messages.find(message => message.mode === 'voice' && message.role === frame.role && message.status === 'pending')
  const text = frame.type === 'delta' ? (previous?.text ?? '') + frame.text : frame.text.trim() || previous?.text.trim() || ''
  const status = frame.type === 'delta' ? 'pending' : 'done'
  if (!previous && !text.trim()) return messages
  if (!previous) return [...messages, { id: nextId(), role: frame.role, mode: 'voice', text, status }]
  return messages.map(message => message === previous ? { ...message, text, status } : message)
}
