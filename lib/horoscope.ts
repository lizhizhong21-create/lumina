// 每日运势数据访问层。
// 关键原则：页面渲染路径上绝不调用大模型（会阻塞十几秒，导致页面卡死）。
// - 有数据库缓存 → 读缓存
// - 没有 → 立即返回确定性 mock，页面秒开
// 真实内容由客户端异步触发 /api/horoscope/ensure 生成并写库，下次访问即命中缓存。
import { createClient } from './supabase/server'
import { mockHoroscope } from './ai/mock'
import type { HoroscopeObject } from './ai/schema'
import { isValidSign, type SignKey } from './astrology/signs'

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
 * 取某星座某天某语言的运势。绝不阻塞在 AI 上。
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
      // 数据库查询失败 → 静默降级到 mock，保证页面永不空白、永不卡死
    }
  }

  // 没有缓存时立即返回 mock（毫秒级），页面秒开。
  // 真实内容由前端异步调用 /api/horoscope/ensure 后台生成并写库。
  return { content: mockHoroscope(validSign, date, locale), source: 'mock' }
}
