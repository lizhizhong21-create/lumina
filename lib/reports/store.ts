// 读取当前用户某类报告的最近实例，用于详情页恢复等待/已就绪状态。
// 未登录 / 未配置数据库返回 null（详情页从介绍阶段开始）。
import { createClient } from '@/lib/supabase/server'
import type { GeneratedReport } from '@/lib/ai/generate-report'

export interface UserReportState {
  id: string
  status: string
  deliverAt: string | null
  content: GeneratedReport | null
  ready: boolean
}

function supabaseReady(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_URL !== 'https://placeholder.supabase.co' &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY !== 'placeholder-anon-key'
  )
}

export async function getLatestUserReport(slug: string): Promise<UserReportState | null> {
  if (!supabaseReady()) return null
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null

    const { data } = await supabase
      .from('reports')
      .select('id, status, deliver_at, content_json')
      .eq('user_id', user.id)
      .eq('catalog_slug', slug)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (!data) return null

    const deliverMs = data.deliver_at ? new Date(data.deliver_at).getTime() : Infinity
    const ready = data.status === 'ready' || data.status === 'delivered' || deliverMs <= Date.now()

    return {
      id: data.id,
      status: data.status,
      deliverAt: data.deliver_at,
      content: (data.content_json as GeneratedReport) || null,
      ready,
    }
  } catch {
    return null
  }
}

/** 按 reports.id 精确读取用户自己的某一份报告（账户历史「查看」使用）。 */
export async function getUserReportById(reportId: string, slug: string): Promise<UserReportState | null> {
  if (!supabaseReady() || !/^[0-9a-f-]{36}$/i.test(reportId)) return null
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null

    const { data } = await supabase
      .from('reports')
      .select('id, catalog_slug, status, deliver_at, content_json')
      .eq('user_id', user.id)
      .eq('id', reportId)
      .eq('catalog_slug', slug)
      .maybeSingle()
    if (!data) return null

    const deliverMs = data.deliver_at ? new Date(data.deliver_at).getTime() : Infinity
    return {
      id: data.id,
      status: data.status,
      deliverAt: data.deliver_at,
      content: (data.content_json as GeneratedReport) || null,
      ready: data.status === 'ready' || data.status === 'delivered' || deliverMs <= Date.now(),
    }
  } catch {
    return null
  }
}

export async function isLoggedIn(): Promise<boolean> {
  if (!supabaseReady()) return false
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    return Boolean(user)
  } catch {
    return false
  }
}
