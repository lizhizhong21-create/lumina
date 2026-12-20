'use server'

// 支付相关 Server Actions：发起结账、取消订阅、退款申请。
import { createClient } from '@supabase/supabase-js'
import { createClient as createServerSupabase } from '@/lib/supabase/server'
import { getProvider } from '@/lib/payments'
import { getReport } from '@/lib/reports/catalog'
import type { CheckoutPurpose } from '@/lib/payments'

export interface CheckoutActionResult {
  ok: boolean
  redirectUrl?: string
  error?: string
  errorCode?: 'need_login'
}

const PLAN_PRICES: Record<string, number> = {
  trial_7d: 100,
  pro_monthly: 999,
  pro_yearly: 7999,
}

function adminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
}

/** 发起结账。purpose=plan 传 planCode；purpose=report 传 reportSlug。 */
export async function startCheckout(input: {
  purpose: CheckoutPurpose
  productCode: string
  currency?: string
  locale?: string
}): Promise<CheckoutActionResult> {
  const serverClient = await createServerSupabase()
  const { data: { user } } = await serverClient.auth.getUser()
  if (!user) return { ok: false, error: 'Please log in first', errorCode: 'need_login' }

  // 算金额
  let amountCents = 0
  if (input.purpose === 'plan') {
    amountCents = PLAN_PRICES[input.productCode] || 0
  } else {
    const report = getReport(input.productCode)
    amountCents = report?.priceUsdCents || 0
  }
  if (!amountCents) return { ok: false, error: 'Unknown product' }

  const admin = adminClient()
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  const sessionId = crypto.randomUUID()

  // 未配置 Supabase：直接跳演示收银台（占位流程，不建库记录）
  if (!admin) {
    const provider = getProvider()
    const result = await provider.createCheckout({
      userId: user?.id || 'demo-user',
      email: user?.email || 'demo@example.com',
      purpose: input.purpose,
      productCode: input.productCode,
      amountCents,
      currency: input.currency || 'USD',
      locale: input.locale || 'en',
      successUrl: `${siteUrl}/account?checkout=success`,
      cancelUrl: `${siteUrl}/account?checkout=cancelled`,
      checkoutSessionId: sessionId,
    })
    return { ok: true, redirectUrl: result.redirectUrl }
  }

  // 建结账会话
  const { error: sessionErr } = await admin.from('checkout_sessions').insert({
    id: sessionId,
    user_id: user.id,
    provider: 'airwallex',
    purpose: input.purpose,
    product_code: input.productCode,
    currency: input.currency || 'USD',
    amount_cents: amountCents,
    status: 'open',
    metadata: { locale: input.locale || 'en' },
  })
  if (sessionErr) return { ok: false, error: sessionErr.message }

  try {
    const provider = getProvider()
    const result = await provider.createCheckout({
      userId: user.id,
      email: user.email || '',
      purpose: input.purpose,
      productCode: input.productCode,
      amountCents,
      currency: input.currency || 'USD',
      locale: input.locale || 'en',
      successUrl: `${siteUrl}/account?checkout=success`,
      cancelUrl: `${siteUrl}/account?checkout=cancelled`,
      checkoutSessionId: sessionId,
    })

    await admin.from('checkout_sessions').update({
      provider_checkout_id: result.providerCheckoutId,
      expires_at: result.expiresAt,
    }).eq('id', sessionId)

    return { ok: true, redirectUrl: result.redirectUrl }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) }
  }
}

/** 一键退订：周期末取消（用户用到期末，不退款）。 */
export async function cancelSubscription(): Promise<{ ok: boolean; error?: string }> {
  const serverClient = await createServerSupabase()
  const { data: { user } } = await serverClient.auth.getUser()
  if (!user) return { ok: false, error: 'Not logged in' }

  const admin = adminClient()
  if (!admin) return { ok: false, error: 'Supabase not configured' }

  const { data: sub } = await admin.from('subscriptions')
    .select('id, provider, provider_subscription_id')
    .eq('user_id', user.id)
    .in('status', ['active', 'trialing', 'cancel_at_period_end'])
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (!sub) return { ok: false, error: 'No active subscription' }

  try {
    // 调支付商取消（周期末）
    if (sub.provider_subscription_id) {
      const provider = getProvider(sub.provider)
      await provider.cancelSubscription(sub.provider_subscription_id, true)
    }
    // 更新自有状态
    await admin.from('subscriptions').update({
      status: 'cancel_at_period_end',
      cancel_at_period_end: true,
      cancelled_at: new Date().toISOString(),
    }).eq('id', sub.id)
    return { ok: true }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) }
  }
}
