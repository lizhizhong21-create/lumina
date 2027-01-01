'use server'

// 站内客服工单：退款/账单/账号/报告问题的真实联系渠道（无需登录也能提交，避免被锁在门外）。
import { createClient } from '@supabase/supabase-js'
import { createClient as createServerClient } from '@/lib/supabase/server'

export type SupportErrorCode =
  | 'invalid_email'
  | 'too_short'
  | 'too_long'
  | 'unavailable'
  | 'rate_limited'
  | 'failed'

export type SupportResult = { ok?: boolean; error?: SupportErrorCode }

const TOPICS = new Set(['refund', 'billing', 'account', 'report', 'general'])

function adminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
}

export async function submitSupportTicket(formData: FormData): Promise<SupportResult> {
  const email = String(formData.get('email') || '').trim()
  const topicRaw = String(formData.get('topic') || 'general')
  const topic = TOPICS.has(topicRaw) ? topicRaw : 'general'
  const message = String(formData.get('message') || '').trim()
  const locale = String(formData.get('locale') || 'en').slice(0, 8)

  // 蜜罐：真实用户看不到这个字段，机器人填了就直接判定为垃圾提交
  if (String(formData.get('website') || '').trim()) return { ok: true }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: 'invalid_email' }
  if (message.length < 10) return { error: 'too_short' }
  if (message.length > 2000) return { error: 'too_long' }

  const admin = adminClient()
  if (!admin) return { error: 'unavailable' }

  // 简单防滥用：同一邮箱 24h 内最多 5 张工单
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  const { count } = await admin.from('support_tickets')
    .select('id', { count: 'exact', head: true })
    .eq('email', email)
    .gte('created_at', since)
  if ((count ?? 0) >= 5) {
    return { error: 'rate_limited' }
  }

  // 若已登录则附带 user_id，方便核对订单
  let userId: string | null = null
  try {
    const supabase = await createServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    userId = user?.id || null
  } catch { /* 未登录也允许提交 */ }

  const { error } = await admin.from('support_tickets').insert({
    email, topic, message, locale, user_id: userId,
  })
  if (error) return { error: 'failed' }
  return { ok: true }
}
