import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  agentRules: false,
  experimental: { agentUpgrade: false },
}

export default nextConfig
