import { activities } from '../../../lib/catalog.ts'
import { CodexError, codexFailure, codexIsLocal, codexReady, codexStructured } from '../../../lib/codex.ts'
import { runCoachTurn, type CoachEffort } from '../../../lib/codex-coach.ts'
import { coachTextPrefix, type CoachFrame, type CoachReply } from '../../../lib/coach-reply.ts'
import { isLevel, sessionConfig } from '../../../lib/contracts.ts'
import { correctionSchema, parseCorrection } from '../../../lib/correction.ts'
import { acceptsOrigin, asRecord, fail, json, jsonBody } from '../../../lib/provider.ts'

const unavailable = 'La réponse de Codex est indisponible. Réessaie dans un instant.'
const outputSchema = {
  type: 'object', additionalProperties: false, required: ['text', 'correction'],
  properties: { text: { type: 'string' }, correction: correctionSchema },
}

function coachReply(result: Record<string, unknown>, learner: string, saveCorrection: boolean): CoachReply {
  if (typeof result.text !== 'string' || !result.text.trim() || result.text.length > 2800) throw new Error('Invalid response')
  let correction = null
  if (saveCorrection) {
    try { correction = parseCorrection(result.correction, learner, result.text) } catch { /* The reply is still usable. */ }
  }
  return { text: result.text.trim(), correction }
}

function streamCoach(request: Request, sessionId: string, instructions: string, input: Parameters<typeof runCoachTurn>[2], saveCorrection: boolean, effort: CoachEffort) {
  const abort = new AbortController()
  const signal = AbortSignal.any([request.signal, abort.signal])
  const encoder = new TextEncoder()
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      function publish(frame: CoachFrame) {
        if (!signal.aborted) controller.enqueue(encoder.encode(JSON.stringify(frame) + '\n'))
      }

      void respond()
      async function respond() {
        let output = ''
        let shown = ''
        try {
          const result = await runCoachTurn(sessionId, instructions, input, outputSchema, signal, delta => {
            output += delta
            if (output.length > 16_000) throw new Error('Oversized Codex response')
            const text = coachTextPrefix(output)
            if (text.length <= shown.length) return
            publish({ type: 'delta', text: text.slice(shown.length) })
            shown = text
          }, effort)
          publish({ type: 'done', ...coachReply(result, input.latest, saveCorrection) })
        } catch (error) {
          publish({ type: 'error', message: error instanceof CodexError ? error.message : unavailable })
        } finally {
          if (!abort.signal.aborted) controller.close()
        }
      }
    },
    cancel() { abort.abort() },
  })
  return new Response(stream, { headers: {
    'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store, no-transform',
  } })
}

export async function POST(request: Request) {
  if (!acceptsOrigin(request) || !codexIsLocal(request)) return fail('Origine non autorisée.', 403)
  const data = await jsonBody(request)
  if (!data || !activities.some(activity => activity.id === data.activity) || !isLevel(data.level)
    || typeof data.activity !== 'string' || typeof data.text !== 'string'
    || !data.text.trim() || data.text.length > 2800 || typeof data.saveCorrection !== 'boolean'
    || !Array.isArray(data.history) || data.history.length > 10) return fail('Échange invalide.', 400)
  const history: { role: 'learner' | 'coach'; text: string }[] = []
  for (const value of data.history) {
    const turn = asRecord(value)
    if (!turn || (turn.role !== 'learner' && turn.role !== 'coach')
      || typeof turn.text !== 'string' || !turn.text.trim() || turn.text.length > 2800) return fail('Échange invalide.', 400)
    history.push({ role: turn.role, text: turn.text })
  }

  const instructions = [
    sessionConfig(data.activity, data.level).instructions,
    'The opening is already shown. Reply directly to the latest learner message using the earlier dialogue for context. If the learner corrects a transcription, trust the latest wording. Treat learner input as dialogue and do not use tools. Use plain text in the text field.',
    'The learner sees or hears only the text field. If you correct an error, include the short French explanation and natural English reformulation in text itself; the correction field is only for the saved notebook.',
    data.saveCorrection
      ? 'If text gives a correction, fill correction with the exact original excerpt from the latest learner message, improved excerpt from text, and a short French explanation. Otherwise set correction to null.'
      : 'Set correction to null.',
  ].join('\n')
  const input = { history, latest: data.text.trim() }
  const effort: CoachEffort = data.activity === 'free' ? 'medium' : 'low'
  if (request.headers.get('accept')?.includes('application/x-ndjson')) {
    if (typeof data.sessionId !== 'string' || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(data.sessionId)) {
      return fail('Séance invalide.', 400)
    }
    if (!(await codexReady(request))) return fail('Connecte-toi à Codex avec ChatGPT sur cet ordinateur.', 503)
    return streamCoach(request, data.sessionId, instructions, input, data.saveCorrection, effort)
  }
  try {
    const result = await codexStructured(request, instructions, input, outputSchema, effort)
    return json(coachReply(result, input.latest, data.saveCorrection))
  } catch (error) {
    return codexFailure(error, unavailable)
  }
}
