import { dailyGoalOptions, isPracticeResult, isPracticeSpan } from '../../../lib/daily-practice.ts'
import { localStore } from '../../../lib/local-store.ts'
import { acceptsOrigin, asRecord, fail, json, jsonBody } from '../../../lib/provider.ts'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function allowed(request: Request) {
  try {
    const routeHost = new URL(request.url).hostname
    const host = request.headers.get('host')
    const browserHost = host ? new URL(`http://${host}`).hostname : routeHost
    return [routeHost, browserHost].every(value => ['127.0.0.1', 'localhost', '[::1]'].includes(value.toLowerCase()))
      && acceptsOrigin(request)
  } catch { return false }
}

function unavailable() {
  return fail('Les données locales de Parlé sont indisponibles.', 500)
}

export async function GET(request: Request) {
  if (!allowed(request)) return fail('Accès local requis.', 403)
  try { return json(localStore().snapshot()) }
  catch { return unavailable() }
}

export async function POST(request: Request) {
  if (!allowed(request)) return fail('Accès local requis.', 403)
  const body = await jsonBody(request, 10_000_000)
  if (!body || body.type !== 'bootstrap' || (body.profile !== null && typeof body.profile !== 'string')
    || (body.practice !== null && typeof body.practice !== 'string')) return fail('Données de reprise invalides.', 400)
  try { return json(localStore().bootstrap(body.profile, body.practice)) }
  catch { return unavailable() }
}

export async function PUT(request: Request) {
  if (!allowed(request)) return fail('Accès local requis.', 403)
  const body = await jsonBody(request, 10_000_000)
  const profile = asRecord(body?.profile)
  if (!profile || !['level', 'practice', 'full'].includes(String(profile.retention))) return fail('Profil invalide.', 400)
  try { return json(localStore().saveProfile(profile as Parameters<ReturnType<typeof localStore>['saveProfile']>[0])) }
  catch { return unavailable() }
}

export async function PATCH(request: Request) {
  if (!allowed(request)) return fail('Accès local requis.', 403)
  const body = await jsonBody(request)
  if (!body) return fail('Pratique invalide.', 400)
  try {
    if (body.type === 'reset') return json(localStore().updatePractice({ type: 'reset' }))
    if (body.type === 'goal' && dailyGoalOptions.some(value => value === body.minutes)) {
      return json(localStore().updatePractice({ type: 'goal', minutes: body.minutes as number }))
    }
    if (body.type === 'span' && isPracticeSpan(body.span) && body.span.end - body.span.start <= 2_500) {
      return json(localStore().updatePractice({ type: 'span', span: body.span }))
    }
    if (body.type === 'result' && isPracticeResult(body.result)) {
      return json(localStore().updatePractice({ type: 'result', result: body.result }))
    }
    return fail('Pratique invalide.', 400)
  } catch { return unavailable() }
}

export async function DELETE(request: Request) {
  if (!allowed(request)) return fail('Accès local requis.', 403)
  try { return json(localStore().erase()) }
  catch { return unavailable() }
}
