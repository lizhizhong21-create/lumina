// 每日运势生成任务：由 Vercel Cron 每天 UTC 00:10 触发。
// 为 12 星座 × 6 语言生成当天运势，写入 horoscopes 表（service_role 绕过 RLS）。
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

  let created = 0
  let skipped = 0
  let failed = 0
  let consecutiveFails = 0
  const errors: string[] = []

  for (const sign of ZODIAC_SIGNS) {
    for (const locale of coreLocales) {
      // 连续 3 次写库失败 → 判定数据库不可用，立即熔断，避免继续空烧 token
      if (consecutiveFails >= 3) {
        return NextResponse.json({
          date,
          aborted: true,
          reason: 'consecutive_write_failures',
          created,
          skipped,
          failed,
          errors: errors.slice(0, 10),
        }, { status: 200 })
      }
      const key = `${sign.key}:${locale}`
      if (done.has(key)) {
        skipped++
        continue
      }
      try {
        const result = await generateDailyHoroscope({
          sign: sign.key as SignKey,
          date,
          locale,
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
  }

  return NextResponse.json({
    date,
    created,
    skipped,
    failed,
    total: ZODIAC_SIGNS.length * coreLocales.length,
    locales: coreLocales,
    errors: errors.slice(0, 10),
  })
}
