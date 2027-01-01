// 按需生成单条运势（后台异步，供前端页面加载后调用）。
// 设计目的：把耗时的大模型调用从页面渲染路径上移走，页面永远秒开。
// 前端拿到 mock 后异步请求本接口；生成成功写库，下次访问即命中缓存。
import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { generateDailyHoroscope, PROMPT_VERSION } from '@/lib/ai/generate'
import { requestCountry } from '@/lib/ai/country'
import { isValidSign, type SignKey } from '@/lib/astrology/signs'
import { format } from 'date-fns'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  let sign = ''
  let locale = 'en'
  try {
    const body = await req.json()
    sign = String(body.sign || '')
    locale = String(body.locale || 'en')
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid body' }, { status: 400 })
  }

  if (!isValidSign(sign)) {
    return NextResponse.json({ ok: false, error: 'invalid sign' }, { status: 400 })
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceKey) {
    return NextResponse.json({ ok: false, error: 'supabase not configured' }, { status: 200 })
  }

  const date = format(new Date(), 'yyyy-MM-dd')
  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  // 已有缓存直接返回，避免重复烧 token
  const { data: existing } = await supabase
    .from('horoscopes')
    .select('content_json')
    .eq('sign', sign)
    .eq('horoscope_date', date)
    .eq('locale', locale)
    .maybeSingle()
  if (existing?.content_json) {
    return NextResponse.json({ ok: true, cached: true })
  }

  const startedAt = Date.now()
  const result = await generateDailyHoroscope({
    sign: sign as SignKey,
    date,
    locale,
    country: await requestCountry(),
  })

  // 观测：记录按需生成的大模型成功/失败与耗时（日志失败不影响主链路）
  void supabase.from('ai_call_logs').insert({
    purpose: 'daily_horoscope_ensure',
    prompt_version: PROMPT_VERSION,
    model: result.model,
    success: !result.isMock,
    latency_ms: Date.now() - startedAt,
    error: result.error ? result.error.slice(0, 500) : null,
  })

  if (result.isMock) {
    return NextResponse.json({ ok: false, error: result.error || 'generation failed' }, { status: 200 })
  }

  const c = result.object
  const { error } = await supabase.from('horoscopes').upsert({
    sign,
    horoscope_date: date,
    locale,
    content_json: {
      dimensions: c.dimensions,
      ritualCard: c.ritualCard,
      luckySign: c.luckySign,
    },
    ritual_card: c.ritualCard.name,
    ritual_sign: c.luckySign,
    model: result.model,
    prompt_version: PROMPT_VERSION,
  }, { onConflict: 'sign,horoscope_date,locale' })

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 200 })
  }

  return NextResponse.json({ ok: true, cached: false, model: result.model })
}
