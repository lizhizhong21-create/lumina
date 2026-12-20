// 权益判定：判断当前用户是否为 Pro，供付费墙使用。
// 唯一真相是 entitlements 表（与支付商解耦）。未登录 / 未配置数据库一律按免费用户处理。
import { createClient } from './supabase/server'

export interface Entitlement {
  isPro: boolean
  source: string | null
  expiresAt: string | null
}

const FREE: Entitlement = { isPro: false, source: null, expiresAt: null }

function supabaseReady(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_URL !== 'https://placeholder.supabase.co' &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY !== 'placeholder-anon-key'
  )
}

/** 免费墙：免费用户能看的维度数量（6 个维度中的第 1 个 = 约 17%，即文档说的“前 20%”）。 */
export const FREE_DIMENSION_COUNT = 1

/** 取当前用户的 Pro 权益。任何异常都按免费处理，绝不误放行。 */
export async function getEntitlement(): Promise<Entitlement> {
  if (!supabaseReady()) return FREE
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return FREE

    const { data } = await supabase
      .from('entitlements')
      .select('source, expires_at')
      .eq('user_id', user.id)
      .eq('kind', 'pro')
      .or('expires_at.is.null,expires_at.gt.now()')
      .maybeSingle()

    if (!data) return FREE
    return {
      isPro: true,
      source: data.source,
      expiresAt: data.expires_at,
    }
  } catch {
    return FREE
  }
}

/** 判断某篇深度报告是否已购买（模块4会用到，先备好）。 */
export async function hasReportAccess(userId: string, slug: string): Promise<boolean> {
  if (!supabaseReady()) return false
  try {
    const supabase = await createClient()
    const { data } = await supabase
      .from('entitlements')
      .select('id')
      .eq('user_id', userId)
      .eq('kind', 'report')
      .eq('ref_id', slug)
      .or('expires_at.is.null,expires_at.gt.now()')
      .maybeSingle()
    return Boolean(data)
  } catch {
    return false
  }
}
