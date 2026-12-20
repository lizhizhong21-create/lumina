// 每日运势数据访问层。
// 优先读 Supabase 已生成的运势；未配置数据库 / 尚未生成时，降级到确定性 mock。
// 这样在用户还没注册 Supabase 之前，页面也能完整跑起来验收。
import { createClient } from './supabase/server'
import { createClient as createAdminClient } from '@supabase/supabase-js'
import { generateDailyHoroscope } from './ai/generate'
import { PROMPT_VERSION } from './ai/generate'
import { mockHoroscope } from './ai/mock'
import type { HoroscopeObject } from './ai/schema'
import { isValidSign, type SignKey } from './astrology/signs'
import { aiConfigured } from './ai/model'

export interface DailyHoroscopeResult {
  content: HoroscopeObject
  source: 'database' | 'mock'
}

function supabaseReady(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_URL !== 'https://placeholder.supabase.co' &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY !== 'placeholder-anon-key'
  )
}

/**
 * 取某星座某天某语言的运势。
 * @param date YYYY-MM-DD
 */
export async function getDailyHoroscope(
  sign: string,
  date: string,
  locale: string
): Promise<DailyHoroscopeResult> {
  const validSign = isValidSign(sign) ? sign : ('aries' as SignKey)

  if (supabaseReady()) {
    try {
      const supabase = await createClient()
      const { data } = await supabase
        .from('horoscopes')
        .select('content_json, ritual_card, ritual_sign, model, created_at')
        .eq('sign', validSign)
        .eq('horoscope_date', date)
        .eq('locale', locale)
        .maybeSingle()

      if (data?.content_json) {
        const cj = data.content_json as Record<string, unknown>
        // 兼容两种存储格式：完整 HoroscopeObject 或只有 dimensions 数组
        const dimensions = Array.isArray(cj.dimensions)
          ? cj.dimensions
          : Array.isArray(cj)
            ? cj
            : []
        if (dimensions.length >= 1) {
          return {
            content: {
              dimensions: dimensions as HoroscopeObject['dimensions'],
              ritualCard:
                (cj.ritualCard as HoroscopeObject['ritualCard']) ||
                (data.ritual_card
                  ? { name: data.ritual_card, meaning: data.ritual_sign || '' }
                  : { name: '', meaning: '' }),
              luckySign: (cj.luckySign as string) || data.ritual_sign || '',
            },
            source: 'database',
          }
        }
      }
    } catch {
      // 数据库查询失败（表未建/网络问题）→ 静默降级
    }
  }

  // 按需生成：数据库没有该语言内容时（尤其长尾语言），实时调 AI 生成并写库缓存，
  // 让全部 32 种语言都能拿到本地语言内容，而不必每天预生成所有组合。
  if (supabaseReady() && aiConfigured()) {
    try {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
      const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
      if (serviceKey) {
        const admin = createAdminClient(url, serviceKey, {
          auth: { persistSession: false, autoRefreshToken: false },
        })
        const result = await generateDailyHoroscope({
          sign: validSign as SignKey,
          date,
          locale,
        })
        if (!result.isMock) {
          const c = result.object
          // 写库缓存；失败不影响本次返回（upsert 冲突时忽略）
          await admin.from('horoscopes').upsert({
            sign: validSign,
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
          return { content: c, source: 'database' }
        }
      }
    } catch {
      // 按需生成失败 → 静默降级到 mock，保证页面永不空白
    }
  }

  return { content: mockHoroscope(validSign, date, locale), source: 'mock' }
}
