import { asRecord } from './provider.ts'

export const correctionSchema = {
  anyOf: [{ type: 'null' }, {
    type: 'object', additionalProperties: false, required: ['original', 'improved', 'explanation'],
    properties: { original: { type: 'string' }, improved: { type: 'string' }, explanation: { type: 'string' } },
  }],
}

function normalizedExcerpt(text: string) {
  return text.normalize('NFKC').toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim()
}

export function parseCorrection(value: unknown, learner: string, coach: string) {
  if (value === null) return null
  const correction = asRecord(value)
  if (!correction) throw new Error('Invalid correction result')
  const { original, improved, explanation } = correction
  if (typeof original !== 'string' || typeof improved !== 'string' || typeof explanation !== 'string'
    || !original.trim() || !improved.trim() || !explanation.trim()
    || original.length > 320 || improved.length > 320 || explanation.length > 1200) {
    throw new Error('Invalid correction result')
  }
  const before = normalizedExcerpt(original)
  const after = normalizedExcerpt(improved)
  if (before === after || !normalizedExcerpt(learner).includes(before) || !normalizedExcerpt(coach).includes(after)) return null
  return { original: original.trim(), improved: improved.trim(), explanation: explanation.trim() }
}
