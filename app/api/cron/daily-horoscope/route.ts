// 每日运势生成任务：由 Vercel Cron 每天 UTC 00:10 触发。
// 受 Vercel 单次执行时长上限约束，改为按天轮转：每天优先生成 2 个星座 × 核心语言，
// 约 6 天覆盖一轮；预算有余时继续补齐其他星座的缺失条目。
// 已存在的 (sign,date,locale) 会跳过，避免重复调用浪费 token。
import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { generateDailyHoroscope } from '@/lib/ai/generate'
import { ZODIAC_SIGNS, type SignKey } from '@/lib/astrology/signs'
import { getCoreLocales } from '@/lib/i18n'
import { PROMPT_VERSION } from '@/lib/ai/generate'
import { format } from 'date-fns'

export const dynamic = 'force-dynamic'
export const maxDuration = 300 // Vercel Pro 可设更长；免费档受 10s 限制，见文档说明

function authorized(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET
  // 生产环境必须配置 CRON_SECRET，否则拒绝（防止任何人触发烧 token 的生成任务）
  if (!secret) return process.env.NODE_ENV !== 'production'
  const header = req.headers.get('authorization')
  return header === `Bearer ${secret}`
}

export async function GET(req: NextRequest) {
  if (!authorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceKey) {
    return NextResponse.json(
      { error: 'Supabase not configured. Nothing to generate.', hint: 'Pages will use mock data.' },
      { status: 200 }
    )
  }

  const date = format(new Date(), 'yyyy-MM-dd')
  const coreLocales = getCoreLocales()
  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  // 查出今天已生成的组合，跳过它们。
  // 关键：先验证数据库连通性。若连不上，直接返回，绝不能进入下面的生成循环空烧 token。
  const { data: existing, error: readError } = await supabase
    .from('horoscopes')
    .select('sign, locale')
    .eq('horoscope_date', date)
  if (readError) {
    return NextResponse.json({
      date,
      aborted: true,
      reason: 'database_unreachable',
      error: readError.message,
      created: 0,
    }, { status: 200 })
  }
  const done = new Set((existing || []).map((r) => `${r.sign}:${r.locale}`))
  const coveredBySign = new Map<string, number>()
  for (const r of existing || []) {
    coveredBySign.set(r.sign, (coveredBySign.get(r.sign) || 0) + 1)
  }

  // 按 UTC 日期确定轮转起点：每天优先 2 个星座，6 天覆盖全部 12 星座。
  // 可通过 DAILY_SIGN_BATCH（1-4）调整每天星座数，DAILY_CRON_BUDGET_MS 调整时间预算。
  const [y, m, d] = date.split('-').map(Number)
  const dayOfYear = Math.floor((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 86400000)
  const batchSize = Math.max(1, Math.min(4, Number(process.env.DAILY_SIGN_BATCH || 2) || 2))
  const batch = Array.from({ length: batchSize }, (_, i) =>
    ZODIAC_SIGNS[(dayOfYear + i) % ZODIAC_SIGNS.length]
  )
  const batchKeys = new Set(batch.map((s) => s.key))
  const budgetMs = Math.max(60000, Number(process.env.DAILY_CRON_BUDGET_MS || 275000) || 275000)
  const runStartedAt = Date.now()

  // 任务顺序：先轮转批次，再按「已有覆盖最多」优先补齐其余星座，
  // 避免某天熔断后留下的半截星座长期没人补。
  const primary: Array<{ sign: (typeof ZODIAC_SIGNS)[number]; locale: string }> = []
  const extra: Array<{ sign: (typeof ZODIAC_SIGNS)[number]; locale: string }> = []
  let skipped = 0
  for (const sign of ZODIAC_SIGNS) {
    for (const locale of coreLocales) {
      if (done.has(`${sign.key}:${locale}`)) {
        skipped++
        continue
      }
      if (batchKeys.has(sign.key)) primary.push({ sign, locale })
      else extra.push({ sign, locale })
    }
  }
  extra.sort((a, b) =>
    (coveredBySign.get(b.sign.key) || 0) - (coveredBySign.get(a.sign.key) || 0)
  )
  const tasks = [...primary, ...extra]

  let created = 0
  let failed = 0
  let consecutiveFails = 0
  const errors: string[] = []

  for (const { sign, locale } of tasks) {
    // 时间预算保护：在 Vercel 300s 函数上限前主动收尾，保证响应可正常返回
    if (Date.now() - runStartedAt > budgetMs) {
      return NextResponse.json({
        date,
        dayOfYear,
        batch: batch.map((s) => s.key),
        aborted: true,
        reason: 'time_budget',
        created,
        skipped,
        failed,
        remaining: tasks.length - created - failed,
        errors: errors.slice(0, 10),
      }, { status: 200 })
    }

    // 连续 3 次写库失败 → 判定数据库不可用，立即熔断，避免继续空烧 token
    if (consecutiveFails >= 3) {
      return NextResponse.json({
        date,
        dayOfYear,
        batch: batch.map((s) => s.key),
        aborted: true,
        reason: 'consecutive_write_failures',
        created,
        skipped,
        failed,
        errors: errors.slice(0, 10),
      }, { status: 200 })
    }

    const key = `${sign.key}:${locale}`
    const startedAt = Date.now()
    try {
      const result = await generateDailyHoroscope({
        sign: sign.key as SignKey,
        date,
        locale,
      })
      // 把大模型真实成功/失败与耗时沉淀到 ai_call_logs，避免只能靠 model 字段反推
      await supabase.from('ai_call_logs').insert({
        purpose: 'daily_horoscope',
        prompt_version: PROMPT_VERSION,
        model: result.model,
        success: !result.isMock,
        latency_ms: Date.now() - startedAt,
        error: result.error ? result.error.slice(0, 500) : null,
      })
      const c = result.object
      const { error } = await supabase.from('horoscopes').upsert({
        sign: sign.key,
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
        failed++
        consecutiveFails++
        errors.push(`${key}: ${error.message}`)
      } else {
        created++
        consecutiveFails = 0
      }
    } catch (err) {
      failed++
      consecutiveFails++
      errors.push(`${key}: ${err instanceof Error ? err.message : String(err)}`)
    }
  }

  return NextResponse.json({
    date,
    dayOfYear,
    batch: batch.map((s) => s.key),
    created,
    skipped,
    failed,
    total: ZODIAC_SIGNS.length * coreLocales.length,
    locales: coreLocales,
    errors: errors.slice(0, 10),
  })
}
