// Airwallex Webhook 接收：验签 → 幂等去重 → 记事件 → 授予权益 → 快速返回 200。
// 用原始 body 验签（不能在解析后再序列化）。
//
// 事件命名按 API 版本区分（官方文档 developer-tools/webhooks/listen-for-webhook-events/billing）：
//   - 2025-06-16 及之后（本项目 webhook 版本 2025-08-29 属于此列）：
//       一次性付款成功  payment_intent.succeeded
//       订阅扣款成功    invoice.payment.paid / billing_transaction.succeeded
//       订阅状态        subscription.created / in_trial / active / unpaid / modified / cancelled
//       结账完成        billing_checkout.completed
//       （注意：旧版 invoice.paid / invoice.payment_failed 在此版本已不存在）
//   - 2025-04-25 及之前：invoice.paid / subscription.updated 等旧命名，仍做兼容兜底。
import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { airwallexProvider } from '@/lib/payments/airwallex'
import { grantEntitlement } from '@/lib/payments/grant'

export const dynamic = 'force-dynamic'

function adminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
}

/**
 * 从事件 data 里挖出我们结账时写入的 metadata。
 * 不同事件的载体不同：payment_intent 事件 metadata 在 data 顶层；
 * 订阅/发票事件 metadata 藏在 subscription / invoice / billing_transaction 里。
 */
function pickMetadata(data: Record<string, unknown>): Record<string, string> {
  const top = (data.metadata as Record<string, string>) || {}
  if (top.checkout_session_id || top.user_id) return top

  for (const key of ['subscription', 'invoice', 'billing_transaction', 'payment_intent', 'billing_checkout']) {
    const nested = (data[key] as { metadata?: Record<string, string> } | undefined)?.metadata
    if (nested && (nested.checkout_session_id || nested.user_id)) return nested
  }
  return top
}

/** 从事件 data 里取各支付商 ID，做多层兜底（不同事件载体字段名不同）。 */
function pickProviderIds(data: Record<string, unknown>): {
  paymentId?: string
  subscriptionId?: string
} {
  const paymentId =
    (data.payment_intent_id as string | undefined) ||
    (data.payment_id as string | undefined) ||
    (data.id as string | undefined)
  const subscriptionId =
    (data.subscription_id as string | undefined) ||
    ((data.subscription as { id?: string } | undefined)?.id) ||
    ((data.subscription as { subscription_id?: string } | undefined)?.subscription_id)
  return { paymentId, subscriptionId }
}

export async function POST(req: NextRequest) {
  // 1. 读原始 body（验签必须用原始字符串）
  const rawBody = await req.text()
  const headers: Record<string, string | string[] | undefined> = {
    'x-timestamp': req.headers.get('x-timestamp') || undefined,
    'x-signature': req.headers.get('x-signature') || undefined,
  }

  // 2. 验签
  const event = airwallexProvider.verifyWebhook(rawBody, headers)
  if (!event) {
    // 未配置 secret 时无法验签 —— 出于安全一律拒绝，绝不处理未验签事件
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  const admin = adminClient()
  if (!admin) {
    // 没配数据库：先返回 200 避免 Airwallex 重试，但记下日志
    console.error('[Webhook] received but Supabase not configured:', event.name)
    return NextResponse.json({ received: true, warning: 'not configured' })
  }

  // 3. 幂等去重：唯一约束 (provider, event_id)，重复事件直接返回 200
  const { data: inserted, error: insertErr } = await admin.from('webhook_events').upsert({
    provider: 'airwallex',
    event_id: event.id,
    event_type: event.name,
    payload: JSON.parse(rawBody),
    signature_valid: true,
  }, { onConflict: 'provider,event_id', ignoreDuplicates: true }).select('id').maybeSingle()

  if (insertErr) {
    console.error('[Webhook] failed to record event:', insertErr.message)
  }

  // ignoreDuplicates 时 inserted 为 null → 已处理过，直接返回
  if (!inserted) {
    return NextResponse.json({ received: true, duplicate: true })
  }

  // 4. 识别「履约成功」事件（会授予权益）
  const name = event.name.toLowerCase()
  const isSuccess =
    name === 'payment_intent.succeeded' ||
    name === 'invoice.payment.paid' ||
    name === 'billing_transaction.succeeded' ||
    name === 'billing_checkout.completed' ||
    // 旧版本命名兜底（2025-04-25 及之前）
    name === 'invoice.paid' ||
    (name.includes('payment_intent') && name.includes('succeeded'))

  // 5. 非成功但需要记录状态的订阅事件（只落库，不改权益）
  const isSubscriptionStatus =
    name === 'subscription.cancelled' ||
    name === 'subscription.unpaid' ||
    name === 'subscription.active' ||
    name === 'subscription.in_trial' ||
    name === 'subscription.modified'

  if (isSuccess) {
    const metadata = pickMetadata(event.data)
    const checkoutSessionId = metadata.checkout_session_id
    const userId = metadata.user_id
    const { paymentId, subscriptionId } = pickProviderIds(event.data)

    if (checkoutSessionId && userId) {
      // 关键安全校验：只信我们自己库里的结账会话记录，不直接信事件里的 metadata。
      // metadata 仅用于定位是哪一会话；用户、商品、金额都以库内真相为准，
      // 防止有人在 Airwallex 后台构造事件给任意用户开通任意套餐。
      const { data: session } = await admin.from('checkout_sessions')
        .select('user_id, purpose, product_code, amount_cents, currency, status, metadata')
        .eq('id', checkoutSessionId)
        .maybeSingle()

      if (!session) {
        console.error('[Webhook] checkout session not found:', checkoutSessionId)
        await admin.from('webhook_events').update({
          processed_at: new Date().toISOString(),
          last_error: 'checkout_session_not_found',
        }).eq('id', inserted.id)
        return NextResponse.json({ received: true, warning: 'session_not_found' })
      }

      if (session.user_id !== userId) {
        console.error('[Webhook] user_id mismatch — possible forged event:', event.id)
        await admin.from('webhook_events').update({
          processed_at: new Date().toISOString(),
          last_error: 'user_id_mismatch',
        }).eq('id', inserted.id)
        return NextResponse.json({ received: true, warning: 'user_mismatch' })
      }

      const result = await grantEntitlement({
        checkoutSessionId,
        userId: session.user_id,
        purpose: session.purpose as 'plan' | 'report',
        productCode: session.product_code,
        amountCents: session.amount_cents,
        currency: session.currency,
        provider: 'airwallex',
        providerPaymentId: paymentId,
        providerSubscriptionId: subscriptionId,
        eventId: event.id,
        reportId: typeof session.metadata?.report_id === 'string'
          ? session.metadata.report_id
          : undefined,
      })
      if (!result.ok) {
        console.error('[Webhook] grant failed:', result.error)
        // 把授权限失败原因落库，线上无需翻日志即可定位（如外键/枚举/网络问题）
        await admin.from('webhook_events').update({
          last_error: `grant_failed: ${result.error}`.slice(0, 500),
        }).eq('id', inserted.id)
      }
    } else {
      console.warn('[Webhook] success event missing metadata, manual reconciliation needed:', event.id)
      await admin.from('webhook_events').update({
        last_error: 'missing_metadata',
      }).eq('id', inserted.id)
    }
  } else {
    await admin.from('webhook_events').update({
      last_error: `non_fulfilment_event:${name}`,
    }).eq('id', inserted.id)
  }

  // 6. 订阅状态事件：记录到 webhook_events 的 last_error 字段便于排查（不直接改权益，
  //    权益以 entitlements.expires_at 到期时间自然失效，取消/欠费由定时任务或对账处理）
  if (isSubscriptionStatus) {
    await admin.from('webhook_events').update({
      last_error: `subscription_status:${name}`,
    }).eq('id', inserted.id)
  }

  // 7. 标记已处理
  await admin.from('webhook_events').update({
    processed_at: new Date().toISOString(),
  }).eq('id', inserted.id)

  // 8. 立即返回 200（防止 Airwallex 超时重试）
  return NextResponse.json({ received: true })
}
