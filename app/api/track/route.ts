// 轻量访问统计写入接口。
// Vercel 边缘网络会在请求头注入 visitor 的国家/地区/城市，无需第三方 IP 库、不存 IP 原文。
// 只写一张 visits 表，用 service_role 绕过 RLS（前端无法伪造或读取）。
// 任何异常都静默返回 200，绝不影响页面体验。
import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { createHash } from 'crypto'

export const dynamic = 'force-dynamic'

const BOT_RE = /bot|crawler|spider|slurp|curl|wget|headless|playwright|puppeteer|lighthouse|uptime|monitor|preview|facebookexternalhit|whatsapp|telegrambot|discordbot|python-requests|go-http-client|okhttp/i

// 漏斗事件白名单：防止任意字符串写入统计表
const ALLOWED_EVENTS = new Set([
  'landing_view', 'birth_date_entered', 'sign_result_shown', 'profile_saved',
  'auth_start', 'paywall_view', 'pricing_view', 'checkout_start',
  'checkout_success', 'report_generate', 'report_unlock', 'subscription_cancel',
])

// 本站合法路由白名单（见 app/(app)、app/(auth)、app/(legal)、app/checkout）。
// 用白名单而非黑名单：已出现过其他站点的 Shopify 路径（/products/*、/blogs/news、
// /collections/frontpage、/web-pixels@*、/customer_authentication/redirect 等）污染统计，
// 且路径里带 @ 或文件扩展名的请求一律不是本站页面。
const SUPPORTED_LOCALES = new Set([
  'en', 'zh', 'id', 'ms', 'ar', 'sw', 'th', 'vi', 'fil', 'km', 'my', 'fa', 'he', 'ur',
  'am', 'ha', 'yo', 'zu', 'af', 'fr', 'es', 'pt', 'hi', 'bn', 'ta', 'ja', 'ko', 'de',
  'ru', 'tr', 'it', 'nl',
])
const ALLOWED_SEGMENTS = new Set([
  '', 'about', 'account', 'astrology', 'compatibility', 'faq', 'guide', 'horoscope', 'month',
  'onboarding', 'pricing', 'reports', 'sign', 'year', 'login', 'signup', 'privacy',
  'refund', 'terms', 'checkout', 'auth',
])

function isSitePath(path: string): boolean {
  if (!path.startsWith('/')) return false
  if (path.length > 200 || path.includes('@') || /\.[a-z0-9]{2,5}$/i.test(path)) return false
  const parts = path.split('/').filter(Boolean)
  if (parts.length === 0) return true // 首页
  const first = parts[0].toLowerCase()
  const idx = SUPPORTED_LOCALES.has(first) ? 1 : 0
  const segment = (parts[idx] || '').toLowerCase()
  return ALLOWED_SEGMENTS.has(segment)
}

function safeDecode(s: string | null): string | null {
  if (!s) return null
  try {
    return decodeURIComponent(s).slice(0, 100)
  } catch {
    return s.slice(0, 100)
  }
}

function deviceOf(ua: string): string {
  if (/ipad|tablet/i.test(ua)) return 'tablet'
  if (/mobile|android|iphone|ipod/i.test(ua)) return 'mobile'
  return 'desktop'
}

/**
 * 解析外部来源域名。
 *
 * 关键点：不能用服务端请求头里的 `referer`。前端 fetch('/api/track') 是同源请求，
 * 浏览器带上的 Referer 永远是「发起请求的那个页面」（也就是本站自己），
 * 因此服务端看到的永远是站内地址 → 全部被记成 direct，外部来源彻底丢失。
 * 正确做法是由前端在进站那一刻把 document.referrer 传过来（见 components/TrackingPing.tsx）。
 */
function externalHost(raw: string | null | undefined, selfHost: string | null): string {
  if (!raw) return 'direct'
  try {
    const h = new URL(raw).hostname.toLowerCase()
    if (!h) return 'direct'
    const self = (selfHost || '').toLowerCase()
    if (self && (h === self || h.endsWith('.' + self))) return 'direct'
    if (h.includes('gelstrix.com') || h.includes('vercel.app')) return 'direct'
    return h.slice(0, 120)
  } catch {
    return 'direct'
  }
}

export async function POST(req: NextRequest) {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!url || !serviceKey) return NextResponse.json({ ok: false }, { status: 200 })

    const h = req.headers
    const ua = (h.get('user-agent') || '').slice(0, 400)
    const isBot = BOT_RE.test(ua)
    const host = h.get('host')

    let path = '/'
    let locale: string | null = null
    let event: string | null = null
    let sessionId: string | null = null
    let externalReferrer: string | null = null
    let props: Record<string, unknown> = {}
    try {
      const body = await req.json()
      if (typeof body.path === 'string' && body.path.startsWith('/') && body.path.length <= 200) {
        path = body.path.split('?')[0].split('#')[0]
      }
      if (typeof body.locale === 'string' && body.locale.length <= 12) {
        locale = body.locale
      }
      if (typeof body.event === 'string' && ALLOWED_EVENTS.has(body.event)) {
        event = body.event
      }
      if (typeof body.sessionId === 'string' && /^[a-zA-Z0-9._-]{16,80}$/.test(body.sessionId)) {
        sessionId = body.sessionId
      }
      if (typeof body.externalReferrer === 'string' && body.externalReferrer.length <= 500) {
        externalReferrer = body.externalReferrer
      }
      if (body.props && typeof body.props === 'object' && !Array.isArray(body.props)) {
        const clean: Record<string, unknown> = {}
        for (const [k, v] of Object.entries(body.props).slice(0, 10)) {
          if (!/^[a-zA-Z0-9_]{1,32}$/.test(k)) continue
          if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean' || v === null) {
            clean[k] = typeof v === 'string' ? v.slice(0, 80) : v
          }
        }
        props = clean
      }
    } catch {
      // 空 body 也允许，按首页计
    }

    // 非本站路径不落库（静默 200，避免前端重试）
    if (!isSitePath(path)) return NextResponse.json({ ok: true, skipped: 'invalid_path' }, { status: 200 })

    const supabase = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })

    // 漏斗事件：机器人不统计；表尚未创建或写入失败时，不提前返回，
    // 继续走下面的 visits 兜底，避免漏斗表未就绪期间访问统计一起漏记。
    if (event && !isBot && sessionId) {
      const { error: eventError } = await supabase.from('funnel_events').insert({
        session_id: sessionId,
        event_name: event,
        locale,
        country_code: (h.get('x-vercel-ip-country') || '').toUpperCase() || null,
        path,
        props,
      })
      if (!eventError) return NextResponse.json({ ok: true }, { status: 200 })
    }

    const ip = (h.get('x-forwarded-for') || '').split(',')[0].trim() || h.get('x-real-ip') || ''
    const today = new Date().toISOString().slice(0, 10)
    const salt = process.env.CRON_SECRET || 'lumina-visits-salt'
    const visitorHash = createHash('sha256')
      .update(`${ip}|${ua}|${today}|${salt}`)
      .digest('hex')
      .slice(0, 32)

    // 声明为宽类型：session_id 是 0014 才加的列，未执行迁移时线上表里没有这一列，
    // 用宽类型避免 TS 按当前字面量推断出「多余属性」而报错。
    const row: Record<string, unknown> = {
      visit_date: today,
      country_code: (h.get('x-vercel-ip-country') || '').toUpperCase() || null,
      country_region: safeDecode(h.get('x-vercel-ip-country-region')),
      city: safeDecode(h.get('x-vercel-ip-city')),
      path,
      locale,
      referrer_host: externalHost(externalReferrer, host),
      device: deviceOf(ua),
      is_bot: isBot,
      visitor_hash: visitorHash,
    }

    // session_id 来自 0014 迁移。若线上还没执行该迁移，带 session_id 的写入会报错，
    // 这里自动退回不带 session_id 的写入，保证统计不会因为漏跑迁移而整体断掉。
    let { error } = await supabase
      .from('visits')
      .insert(sessionId ? { ...row, session_id: sessionId } : row)
    if (error && sessionId) {
      const retry = await supabase.from('visits').insert(row)
      error = retry.error
    }

    if (error) return NextResponse.json({ ok: false }, { status: 200 })
    return NextResponse.json({ ok: true }, { status: 200 })
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 })
  }
}
