/** @type {import('next').NextConfig} */

// 安全响应头：基线防护 + 与现有技术栈对齐的 CSP。
// Next.js 14 App Router 需要 inline bootstrap 脚本，故 script-src 保留 'unsafe-inline'；
// 大版本迁移时可改用 middleware nonce 进一步收紧。
const supabaseOrigin = (() => {
  try {
    return process.env.NEXT_PUBLIC_SUPABASE_URL
      ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin
      : ''
  } catch {
    return ''
  }
})()

const connectSrc = ["'self'", 'https://vitals.vercel-insights.com', ...(supabaseOrigin ? [supabaseOrigin] : [])]
const scriptSrc = ["'self'", "'unsafe-inline'", ...(supabaseOrigin ? [supabaseOrigin] : [])]

const csp = [
  `default-src 'self'`,
  `script-src ${scriptSrc.join(' ')}`,
  // 字体已由 next/font 自托管到本站（/_next/static/media），不再需要 Google Fonts 域。
  // 这同时消除了中国大陆/伊朗等地区因 Google CDN 不可达导致的首屏阻塞。
  `style-src 'self' 'unsafe-inline'`,
  `font-src 'self' data:`,
  `img-src 'self' data: blob:`,
  `connect-src ${connectSrc.join(' ')}`,
  `frame-src 'self' https://*.airwallex.com`,
  `object-src 'none'`,
  `base-uri 'self'`,
  `form-action 'self' https://*.airwallex.com`,
  `frame-ancestors 'none'`,
  `upgrade-insecure-requests`,
].join('; ')

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(self "https://*.airwallex.com")' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
]

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }]
  },
}

export default nextConfig
