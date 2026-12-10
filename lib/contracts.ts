import { activities, levels, type Level } from './catalog.ts'
import { cefrLevels } from './cefr.ts'

export const coachSpeed = 0.95

export function placementAnswers(input: unknown): string[] | null {
  if (!Array.isArray(input) || input.length !== 4 || !input.every(answer =>
    typeof answer === 'string' && answer.trim() && answer.length <= 2800)) return null
  return input.map(answer => answer.trim())
}

export function isLevel(level: unknown): level is Level {
  return levels.some(candidate => candidate === level)
}

export function sessionConfig(activityId: string, level: Level, start = false) {
  const placement = activityId === 'placement'
  const activity = activities.find(item => item.id === activityId)
  const instructions = placement ? 'This session is used only to capture English practice responses.' : [
    'You are Parlé, a friendly English conversation coach for a French-speaking learner.',
    `The learner is CEFR ${level}. Adapt vocabulary, pace and complexity, and ask one question at a time.`,
    `Activity: ${activity?.title}. Objective: ${activity?.objective}`,
    activity?.kind === 'lesson' ? `Selected CEFR oral outcome (French summary): ${cefrLevels[level].oral.summary} Focus on what the learner communicates. Accept any natural wording that achieves the task.` : '',
    start && activity ? `Open once with: ${activity.opening}` : '',
    activity?.kind === 'scenario' ? 'Stay in character and work toward the scene objective.' : '',
    activity?.roleplay ? `${activity.roleplay.coach} Use natural professional English appropriate to the learner’s level.` : '',
    activity?.prompts ? `Guide the learner through these exercises, in order: 1. ${activity.prompts[0]} 2. ${activity.prompts[1]} Then continue with a short conversation to practise both skills.` : '',
    'Speak English by default. After each learner turn, correct at most one meaningful grammar or vocabulary issue, if present.',
    'Respond to the learner’s latest answer before asking a relevant follow-up. Vary the wording and topic as the exchange develops; do not repeat a previous question unless the learner asks you to.',
    'Begin any correction with a short, natural French explanation and model the corrected phrase in English, then continue the exchange naturally.',
    'Acknowledge correct responses naturally and never invent an error or diagnose pronunciation. Keep responses to 2–3 short sentences.',
    'If the learner switches to French to ask for help, answer briefly in French before returning to English.',
  ].filter(Boolean).join('\n')
  return {
    type: 'realtime',
    model: 'gpt-realtime-2.1',
    instructions,
    output_modalities: ['audio'],
    audio: {
      input: {
        transcription: { model: 'gpt-transcribe' },
        noise_reduction: { type: 'near_field' },
        turn_detection: { type: 'semantic_vad', eagerness: 'low', create_response: !placement, interrupt_response: true },
      },
      output: { voice: 'marin', speed: coachSpeed },
    },
  }
}
