import { activities } from '../../../lib/catalog.ts'
import { codexFailure, codexIsLocal, codexStructured } from '../../../lib/codex.ts'
import { isLevel, sessionConfig } from '../../../lib/contracts.ts'
import { correctionSchema, parseCorrection } from '../../../lib/correction.ts'
import { acceptsOrigin, asRecord, fail, json, jsonBody } from '../../../lib/provider.ts'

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
    'The opening is already shown. Reply directly to the latest learner message using the earlier dialogue for context. Use plain text in the text field.',
    data.saveCorrection
      ? 'If text gives a correction, fill correction with the exact original excerpt from the latest learner message, improved excerpt from text, and a short French explanation. Otherwise set correction to null.'
      : 'Set correction to null.',
  ].join('\n')
  try {
    const result = await codexStructured(request, instructions, { history, latest: data.text.trim() }, {
      type: 'object', additionalProperties: false, required: ['text', 'correction'],
      properties: { text: { type: 'string' }, correction: correctionSchema },
    })
    if (typeof result.text !== 'string' || !result.text.trim() || result.text.length > 2800) throw new Error('Invalid response')
    let correction = null
    if (data.saveCorrection) {
      try { correction = parseCorrection(result.correction, data.text, result.text) } catch { /* The reply is still usable. */ }
    }
    return json({ text: result.text.trim(), correction })
  } catch (error) {
    return codexFailure(error, 'La réponse de Codex est indisponible. Réessaie dans un instant.')
  }
}
