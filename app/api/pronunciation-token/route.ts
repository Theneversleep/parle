import { acceptsOrigin, callProvider, fail, json, providerFailure, speechConfig } from '../../../lib/provider.ts'

export async function POST(request: Request) {
  if (!acceptsOrigin(request)) return fail('Origine non autorisée.', 403)
  const config = speechConfig()
  if (!config) return fail('Configure Azure Speech pour obtenir un retour sur ta prononciation.', 503)
  try {
    const response = await callProvider(`https://${config.region}.api.cognitive.microsoft.com/sts/v1.0/issueToken`, request, 10_000, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': config.key,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: '',
    })
    const token = (await response.text()).trim()
    if (!/^[\w.-]{1,8192}$/.test(token)) throw new Error('Invalid Speech token')
    return json({ token, region: config.region })
  } catch (error) {
    return providerFailure(error, 'Azure Speech', 'Azure Speech est indisponible. Tu peux toujours écouter la phrase.')
  }
}
