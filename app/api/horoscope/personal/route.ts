// AI 增强版个人日运（异步按需，绝不阻塞页面渲染）。
// 缓存键 (user_id, date, prompt_version:sign)：同一天同一星座同版本只调一次大模型，
// 切换星座时重新生成对应星座的专属补充解读；prompt 版本升级后自动重新生成。
import { createHash } from 'node:crypto'
import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { createClient as createServerClient } from '@/lib/supabase/server'
import { format } from 'date-fns'
import { getBirthProfile } from '@/lib/personalization/profile'
import { generatePersonalHoroscope, PROMPT_VERSION } from '@/lib/personalization/engine'
import { requestCountry } from '@/lib/ai/country'
import { isValidSign, type SignKey } from '@/lib/astrology/signs'
import type { Locale } from '@/lib/i18n'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  let sign: SignKey | undefined
  let localeHint: Locale | undefined
  try {
    const body = await req.json()
    if (isValidSign(body?.sign)) sign = body.sign as SignKey
    if (typeof body?.locale === 'string') localeHint = body.locale as Locale
  } catch {
    // 无 body 时按旧行为兼容
  }
  const profile = await getBirthProfile()
  if (!profile?.birth_date) {
    return NextResponse.json({ ok: false, error: 'birth_profile_required' }, { status: 200 })
  }
  // 把出生档案纳入缓存键：用户改了日期/时间/地点后，当天个性化解读自动重新生成，不会继续显示旧档案内容
  const profileHash = createHash('sha1')
    .update([profile.birth_date, profile.birth_time, profile.birth_place, profile.birth_tz].join('|'))
    .digest('hex').slice(0, 8)
  const promptKey = `${PROMPT_VERSION}:${sign || 'general'}:${profileHash}`
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    return NextResponse.json({ ok: false, error: 'supabase_not_configured' }, { status: 200 })
  }

  const admin = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }) },
  })
  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ ok: false, error: 'login_required' }, { status: 200 })
  const { data: proEnt } = await supabase.from('entitlements')
    .select('id').eq('user_id', user.id).eq('kind', 'pro')
    .or('expires_at.is.null,expires_at.gt.now()').maybeSingle()
  const isPro = Boolean(proEnt)
  // 付费内容服务端裁剪：免费用户响应体里绝不携带其余维度、塔罗牌与幸运指引
  const redact = (content: { dimensions: Array<{ key: string; body: string }>; ritualCard: { name: string; meaning: string }; luckySign: string }) =>
    isPro ? content : {
      dimensions: content.dimensions.slice(0, 1),
      ritualCard: { name: '', meaning: '' },
      luckySign: '',
    }
  const date = format(new Date(), 'yyyy-MM-dd')
  const locale = localeHint || (profile.locale || 'en') as Locale

  // 命中缓存直接返回（按星座分开缓存）
  const { data: cached } = await admin.from('personal_horoscopes')
    .select('content_json')
    .eq('user_id', user?.id || '')
    .eq('horoscope_date', date)
    .eq('prompt_version', promptKey)
    .maybeSingle()
  if (cached?.content_json) {
    return NextResponse.json({ ok: true, cached: true, content: redact(cached.content_json) })
  }

  // 成本防护：按用户限制 24h 内真实 AI 生成次数（缓存命中不受影响），避免恶意刷模型池
  const { count: recentCalls } = await admin.from('ai_call_logs')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .eq('purpose', 'personal_daily_horoscope')
    .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
  if ((recentCalls ?? 0) >= 30) {
    return NextResponse.json({ ok: false, error: 'rate_limit' }, { status: 429 })
  }

  const result = await generatePersonalHoroscope({
    profile, date, locale, userId: user?.id, viewingSign: sign,
    country: await requestCountry(),
  })
  if (!result.isAi) {
    return NextResponse.json({ ok: false, error: result.error || 'ai_unavailable', prompt_version: promptKey }, { status: 200 })
  }

  if (user?.id) {
    await admin.from('personal_horoscopes').upsert({
      user_id: user.id,
      horoscope_date: date,
      prompt_version: promptKey,
      content_json: result.object,
    }, { onConflict: 'user_id,horoscope_date,prompt_version' })
  }

  return NextResponse.json({ ok: true, cached: false, content: redact(result.object), prompt_version: promptKey })
}
