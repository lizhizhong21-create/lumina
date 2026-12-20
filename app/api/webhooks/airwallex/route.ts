// Airwallex Webhook 接收：验签 → 幂等去重 → 记事件 → 授予权益 → 快速返回 200。
// 用原始 body 验签（不能在解析后再序列化）。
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

  // 4. 识别成功的事件类型并授予权益
  // Airwallex 事件名示例：billing_checkout.completed / payment_intent.succeeded / subscription.*.
  // 具体以你后台 API 版本为准；这里兼容常见命名。
  const name = event.name.toLowerCase()
  const isSuccess =
    name.includes('billing_checkout') && (name.includes('completed') || name.includes('paid')) ||
    name.includes('payment_intent') && name.includes('succeeded') ||
    name.includes('invoice') && name.includes('paid')

  if (isSuccess) {
    // 从 metadata 取我们写入的会话信息；不同事件中结构可能不同，做多层兜底
    const metadata = (event.data as { metadata?: Record<string, string> }).metadata || {}
    const checkoutSessionId = metadata.checkout_session_id
    const userId = metadata.user_id
    const purpose = metadata.purpose as 'plan' | 'report' | undefined
    const productCode = metadata.product_code

    if (checkoutSessionId && userId) {
      // 关键安全校验：只信我们自己库里的结账会话记录，不直接信事件里的 metadata。
      // metadata 仅用于定位是哪一会话；用户、商品、金额都以库内真相为准，
      // 防止有人在 Airwallex 后台构造事件给任意用户开通任意套餐。
      const { data: session } = await admin.from('checkout_sessions')
        .select('user_id, purpose, product_code, amount_cents, currency, status')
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
        providerPaymentId: (event.data as { payment_intent_id?: string }).payment_intent_id,
        providerSubscriptionId: (event.data as { subscription_id?: string }).subscription_id,
        eventId: event.id,
      })
      if (!result.ok) console.error('[Webhook] grant failed:', result.error)
    } else {
      console.warn('[Webhook] success event missing metadata, manual reconciliation needed:', event.id)
    }
  }

  // 5. 标记已处理
  await admin.from('webhook_events').update({
    processed_at: new Date().toISOString(),
  }).eq('id', inserted.id)

  // 6. 立即返回 200（防止 Airwallex 超时重试）
  return NextResponse.json({ received: true })
}
