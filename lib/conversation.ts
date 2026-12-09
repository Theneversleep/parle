export type Message = {
  id: string
  role: 'learner' | 'coach'
  mode: 'voice' | 'text'
  text: string
  status: 'pending' | 'done' | 'interrupted' | 'failed'
  responseId?: string
}

export type RealtimeEvent = {
  type: string
  item_id?: string
  response_id?: string
  delta?: string
  text?: string
  transcript?: string
  response?: { id: string; status: string }
  error?: { code?: string; message?: string }
}

function updateMessage(messages: Message[], message: Message, append = false) {
  const prior = messages.find(item => item.id === message.id)
  if (!prior) return [...messages, message]
  if (prior.status === 'interrupted' || (append && prior.status === 'done')) return messages
  return messages.map(item => item.id === message.id ? {
    ...item, ...message, text: append ? item.text + message.text : message.text,
  } : item)
}

export function conversationEvent(messages: Message[], event: RealtimeEvent): Message[] {
  const id = event.item_id
  if (event.type === 'response.done' && event.response?.status !== 'completed') {
    return messages.map(message => message.responseId && message.responseId === event.response?.id
      ? { ...message, status: 'interrupted' } : message)
  }
  if (!id) return messages
  switch (event.type) {
    case 'input_audio_buffer.committed':
      return messages.some(item => item.id === id) ? messages : [...messages, {
        id, role: 'learner', mode: 'voice', text: '', status: 'pending',
      }]
    case 'conversation.item.input_audio_transcription.delta':
      return updateMessage(messages, { id, role: 'learner', mode: 'voice', text: event.delta ?? '', status: 'pending' }, true)
    case 'conversation.item.input_audio_transcription.completed':
      return updateMessage(messages, { id, role: 'learner', mode: 'voice', text: event.transcript ?? '', status: event.transcript?.trim() ? 'done' : 'failed' })
    case 'conversation.item.input_audio_transcription.failed':
      return updateMessage(messages, { id, role: 'learner', mode: 'voice', text: '', status: 'failed' })
    case 'response.output_audio_transcript.delta':
    case 'response.output_text.delta':
      return updateMessage(messages, { id, role: 'coach', mode: event.type.includes('audio') ? 'voice' : 'text', responseId: event.response_id, text: event.delta ?? '', status: 'pending' }, true)
    case 'response.output_audio_transcript.done':
    case 'response.output_text.done':
      return updateMessage(messages, { id, role: 'coach', mode: event.type.includes('audio') ? 'voice' : 'text', responseId: event.response_id, text: event.transcript ?? event.text ?? '', status: 'done' })
    default:
      return messages
  }
}

export function rememberable(messages: Message[]) {
  return messages.filter(message => message.status === 'done' && message.text.trim())
}

export function historyItem(message: Message) {
  return message.role === 'learner'
    ? { type: 'message', role: 'user', content: [{ type: 'input_text', text: message.text }] }
    : { type: 'message', role: 'assistant', content: [{ type: 'output_text', text: message.text }] }
}
