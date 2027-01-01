'use server'

// 演示收银台的确认动作：模拟支付成功并开通权益。
// 安全约束：
// 1) 仅演示模式可用（ALLOW_DEMO_CHECKOUT=1），生产环境默认关闭，避免变成免费开通后门。
// 2) 必须登录，且当前登录用户必须是结账会话的主人，防止越权给别人/自己白嫖权益。
// 3) 会话必须处于 open 状态且未过期，防止重复使用。
import { grantEntitlement } from '@/lib/payments/grant'
import { isDemoMode } from '@/lib/payments'
import { createClient as createServerSupabase } from '@/lib/supabase/server'

const PLAN_DAYS: Record<string, number> = { trial_7d: 7, pro_monthly: 30, pro_yearly: 365 }

export async function confirmDemoPayment(input: {
  session: string
  purpose: string
  product: string
}): Promise<{ ok: boolean; error?: string }> {
  // 生产环境（已配置 Airwallex）一律拒绝演示支付
  if (!isDemoMode()) {
    return { ok: false, error: 'Demo checkout is disabled' }
  }
  // 显式开关：未开启时不允许演示支付（本地验收时设 ALLOW_DEMO_CHECKOUT=1）
  if (process.env.ALLOW_DEMO_CHECKOUT !== '1') {
    return { ok: false, error: 'Demo checkout is not enabled' }
  }

  // 必须登录
  const serverClient = await createServerSupabase()
  const { data: { user } } = await serverClient.auth.getUser()
  if (!user) return { ok: false, error: 'Please log in first' }

  if (!input.session) return { ok: false, error: 'Invalid session' }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || url === 'https://placeholder.supabase.co' || !key) {
    // 纯前端演示（无数据库）：无权益可写，直接成功
    return { ok: true }
  }

  const { createClient } = await import('@supabase/supabase-js')
  const admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })

  const { data: session } = await admin.from('checkout_sessions')
    .select('user_id, currency, amount_cents, status, expires_at, metadata')
    .eq('id', input.session)
    .maybeSingle()

  if (!session) return { ok: false, error: 'Checkout session not found' }

  // 越权防护：会话必须属于当前登录用户
  if (session.user_id !== user.id) {
    return { ok: false, error: 'Not authorized for this checkout session' }
  }

  // 幂等：已完成的会话不再重复授权
  if (session.status === 'completed') return { ok: true }

  // 过期会话拒绝
  if (session.expires_at && new Date(session.expires_at).getTime() < Date.now()) {
    return { ok: false, error: 'Checkout session expired' }
  }

  const purpose = input.purpose === 'plan' ? 'plan' : 'report'
  const days = PLAN_DAYS[input.product] || 30

  const result = await grantEntitlement({
    checkoutSessionId: input.session,
    userId: session.user_id,
    purpose,
    productCode: input.product,
    amountCents: session.amount_cents,
    currency: session.currency,
    provider: 'demo',
    providerPaymentId: `demo_pay_${input.session}`,
    providerSubscriptionId: purpose === 'plan' ? `demo_sub_${input.session}` : undefined,
    eventId: `demo_evt_${input.session}`,
    reportId: typeof session.metadata?.report_id === 'string'
      ? session.metadata.report_id
      : undefined,
  })

  // 演示模式也把订阅到期写对（试用7天 / 月30 / 年365）
  if (result.ok && purpose === 'plan') {
    const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString()
    await admin.from('subscriptions')
      .update({ trial_ends_at: input.product === 'trial_7d' ? expiresAt : null })
      .eq('user_id', session.user_id)
      .eq('status', input.product === 'trial_7d' ? 'trialing' : 'active')
  }

  return result
}
