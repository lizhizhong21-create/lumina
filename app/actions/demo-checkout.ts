'use server'

// 演示收银台的确认动作：模拟支付成功并开通权益。
// 有 Supabase 时写真实权益；无 Supabase 时仅返回成功（用于纯前端验收）。
import { grantEntitlement } from '@/lib/payments/grant'

const PLAN_DAYS: Record<string, number> = { trial_7d: 7, pro_monthly: 30, pro_yearly: 365 }

export async function confirmDemoPayment(input: {
  session: string
  purpose: string
  product: string
}): Promise<{ ok: boolean; error?: string }> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const configured = url && url !== 'https://placeholder.supabase.co'

  if (!configured) {
    // 纯演示：无数据库，不做任何写入，直接成功
    return { ok: true }
  }

  // 需要拿到当前用户 ID —— 从演示会话反查
  const { createClient } = await import('@supabase/supabase-js')
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!key) return { ok: false, error: 'Service key missing' }
  const admin = createClient(url!, key, { auth: { persistSession: false, autoRefreshToken: false } })

  const { data: session } = await admin.from('checkout_sessions')
    .select('user_id, currency, amount_cents, status')
    .eq('id', input.session)
    .maybeSingle()

  if (!session) return { ok: false, error: 'Checkout session not found' }

  // 幂等：已完成的会话不再重复授权
  if (session.status === 'completed') return { ok: true }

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
