import { json } from '../../../lib/provider.ts'

export const dynamic = 'force-dynamic'

export function GET() {
  return json({ app: 'parle', mode: process.env.NODE_ENV })
}
