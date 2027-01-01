// 支付成功后的权益授予：Webhook 与演示收银台共用的唯一入口。
// 所有写操作用 service_role 绕过 RLS（前端无写权限，防篡改）。
import { createClient } from '@supabase/supabase-js'
import type { CheckoutPurpose } from './types'

function adminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
}

const PLAN_DAYS: Record<string, number> = {
  trial_7d: 7,
  pro_monthly: 30,
  pro_yearly: 365,
}

/**
 * 支付成功后授予权益。幂等：靠 provider 事件 ID / checkout session 去重。
 */
export async function grantEntitlement(opts: {
  checkoutSessionId: string
  userId: string
  purpose: CheckoutPurpose
  productCode: string
  amountCents: number
  currency: string
  provider: string
  providerPaymentId?: string
  providerSubscriptionId?: string
  eventId?: string
  reportId?: string       // 严格按份计费时，把权益绑定到具体 reports.id
}): Promise<{ ok: boolean; error?: string }> {
  const admin = adminClient()
  if (!admin) return { ok: false, error: 'Supabase not configured' }

  try {
    // 1. 把结账会话标记完成（检查错误，绝不静默吞掉写失败）
    const { error: sessionErr } = await admin.from('checkout_sessions')
      .update({ status: 'completed' })
      .eq('id', opts.checkoutSessionId)
    if (sessionErr) return { ok: false, error: `checkout_sessions: ${sessionErr.message}` }

    // 2. 记一笔支付流水（provider+payment_id 唯一，重复回调不会重复记）
    if (opts.providerPaymentId) {
      // payments 表的唯一索引是「provider, provider_payment_id 非空」的部分索引，
      // Postgrest upsert(onConflict) 无法匹配部分索引，故改为先查后插保证幂等。
      const { data: existingPay } = await admin.from('payments')
        .select('id')
        .eq('provider', opts.provider)
        .eq('provider_payment_id', opts.providerPaymentId)
        .maybeSingle()
      if (!existingPay) {
        const { error: payErr } = await admin.from('payments').insert({
          user_id: opts.userId,
          provider: opts.provider,
          provider_payment_id: opts.providerPaymentId,
          checkout_session_id: opts.checkoutSessionId,
          purpose: opts.purpose,
          product_code: opts.productCode,
          amount_cents: opts.amountCents,
          currency: opts.currency,
          status: 'succeeded',
          payload: { event_id: opts.eventId || null },
        })
        if (payErr) return { ok: false, error: `payments: ${payErr.message}` }
      }
    }

    // 3. 授予权益
    if (opts.purpose === 'plan') {
      const days = PLAN_DAYS[opts.productCode] || 30
      const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString()

      //  upsert 订阅（自有真相）
      const { data: sub } = await admin.from('subscriptions')
        .upsert({
          user_id: opts.userId,
          plan_code: opts.productCode,
          status: opts.productCode === 'trial_7d' ? 'trialing' : 'active',
          provider: opts.provider,
          provider_subscription_id: opts.providerSubscriptionId || null,
          currency: opts.currency,
          current_period_start: new Date().toISOString(),
          current_period_end: expiresAt,
          trial_ends_at: opts.productCode === 'trial_7d' ? expiresAt : null,
        }, { onConflict: 'provider,provider_subscription_id', ignoreDuplicates: true })
        .select('id')
        .maybeSingle()

      // 写 Pro 权益（entitlements 是判断能不能用的唯一真相）
      const { error: entErr } = await admin.from('entitlements').insert({
        user_id: opts.userId,
        kind: 'pro',
        source: 'subscription',
        source_ref: opts.providerSubscriptionId || opts.eventId || opts.checkoutSessionId,
        expires_at: expiresAt,
      })
      if (entErr) return { ok: false, error: `entitlements(pro): ${entErr.message}` }
      void sub
    } else {
      // 单买报告：权益绑定到这一份查询实例（reports.id），换日期再查需单独付费；
      // 老数据无 reportId 时回退到 productCode，保持兼容。
      const targetReportId = opts.reportId || opts.productCode
      const { error: reportEntErr } = await admin.from('entitlements').insert({
        user_id: opts.userId,
        kind: 'report',
        ref_id: targetReportId,
        source: 'purchase',
        source_ref: opts.providerPaymentId || opts.checkoutSessionId,
        expires_at: null,
      })
      if (reportEntErr) return { ok: false, error: `entitlements(report): ${reportEntErr.message}` }
      // 校验归属后把支付流水关联到报告实例，便于对账
      if (opts.reportId) {
        await admin.from('reports')
          .update({ is_purchased: true })
          .eq('id', opts.reportId)
          .eq('user_id', opts.userId)
      }
    }

    return { ok: true }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) }
  }
}
