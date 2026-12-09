import { codexReady } from '../../../lib/codex.ts'
import { json, providerStatus } from '../../../lib/provider.ts'

export async function GET(request: Request) {
  return json({ ...providerStatus(), codex: await codexReady(request) })
}
