// Airwallex 空中云汇适配器（服务端专用）。
// 实现依据 Airwallex 官方文档 + 2026-12-25 对真实 API 的逐层实测：
// - 认证：POST /api/v1/authentication/login，header x-api-key + x-client-id → token（30 分钟有效）
// - 结账：POST /api/v1/billing/billing_checkouts/create → 返回 url（1 小时有效）
//   实测必填校验顺序：① line_items[].price_id 须为 pri_ 前缀
//     ② mode=PAYMENT 时须带 invoice_data（否则 validation_error）
//     ③ 卖家有多个法律实体时 legal_entity_id 必填（否则报 "since the seller has multiple entities"）
//   mode=SUBSCRIPTION 不校验 invoice_data，但传了也无害，故两种模式统一传。
// - 验签：HMAC-SHA256(x-timestamp + 原始body, webhook_secret) 比对 x-signature
// - 取消：POST /api/v1/billing/subscriptions/{id}/update 设 cancel_at_period_end
// 权限注意：Scoped 密钥无 Admin，查询类接口（payment_accounts/legal_entities 等）一律 401，
//   legal_entity_id 与 payment account id 只能从后台界面取，环境变量人工填写。
// 所有密钥只在服务端使用，绝不进前端。
import { createHmac, timingSafeEqual } from 'node:crypto'
import type {
  PaymentProvider, CheckoutRequest, CheckoutResult, WebhookEvent,
} from './types'

const BASE = () => process.env.AIRWALLEX_ENV === 'production'
  ? 'https://api.airwallex.com'
  : 'https://api.sandbox.airwallex.com'

// access token 30 分钟有效，进程内缓存避免每次请求都换 token
let cachedToken: { token: string; expiresAt: number } | null = null

async function getAccessToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) {
    return cachedToken.token
  }
  const clientId = process.env.AIRWALLEX_CLIENT_ID
  const apiKey = process.env.AIRWALLEX_API_KEY
  if (!clientId || !apiKey) throw new Error('Airwallex credentials not configured')

  const res = await fetch(`${BASE()}/api/v1/authentication/login`, {
    method: 'POST',
    headers: { 'x-api-key': apiKey, 'x-client-id': clientId },
  })
  if (!res.ok) throw new Error(`Airwallex auth failed: ${res.status} ${await res.text()}`)
  const data = await res.json() as { token: string; expires_at: string }
  cachedToken = {
    token: data.token,
    expiresAt: new Date(data.expires_at).getTime(),
  }
  return data.token
}

async function api<T = Record<string, unknown>>(
  path: string,
  body: Record<string, unknown>
): Promise<T> {
  const token = await getAccessToken()
  const res = await fetch(`${BASE()}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ request_id: crypto.randomUUID(), ...body }),
  })
  if (!res.ok) throw new Error(`Airwallex API ${path} failed: ${res.status} ${await res.text()}`)
  return res.json() as Promise<T>
}

/** 把产品映射到 Airwallex price_id。价格 ID 在 Airwallex 后台建好后填进环境变量。 */
function priceIdFor(req: CheckoutRequest): string {
  // slug 里的连字符统一转成下划线，和 .env 及接入指南的变量名保持一致
  // 例：soulmate-portrait -> AW_PRICE_REPORT_SOULMATE_PORTRAIT_USD
  const productKey = req.productCode.toUpperCase().replace(/-/g, '_')
  const key = `AW_PRICE_${req.purpose.toUpperCase()}_${productKey}_${req.currency.toUpperCase()}`
  const id = process.env[key]
  if (!id) throw new Error(`Missing Airwallex price id: ${key}. Configure it in Airwallex dashboard and .env.local`)
  return id
}

export const airwallexProvider: PaymentProvider = {
  name: 'airwallex',

  async createCheckout(req: CheckoutRequest): Promise<CheckoutResult> {
    const legalEntityId = process.env.AIRWALLEX_LEGAL_ENTITY_ID
    const paymentAccountId = process.env.AIRWALLEX_PAYMENT_ACCOUNT_ID
    if (!legalEntityId || !paymentAccountId) {
      throw new Error('Airwallex legal entity / payment account not configured')
    }

    const mode = req.purpose === 'plan' ? 'SUBSCRIPTION' : 'PAYMENT'
    const result = await api<{ id: string; url: string; status: string }>(
      '/api/v1/billing/billing_checkouts/create',
      {
        mode,
        legal_entity_id: legalEntityId,
        linked_payment_account_id: paymentAccountId,
        success_url: req.successUrl,
        back_url: req.cancelUrl,
        // PAYMENT 模式必须带 invoice_data（实测：缺失会返回 validation_error）
        invoice_data: {
          name: req.email || 'Gelstrix Customer',
          email: req.email || undefined,
        },
        line_items: [{ price_id: priceIdFor(req), quantity: 1 }],
        metadata: {
          checkout_session_id: req.checkoutSessionId,
          user_id: req.userId,
          purpose: req.purpose,
          product_code: req.productCode,
          ...(req.reportId ? { report_id: req.reportId } : {}),
        },
      }
    )

    return {
      provider: 'airwallex',
      providerCheckoutId: result.id,
      redirectUrl: result.url,
      // Billing Checkout 固定 1 小时过期
      expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    }
  },

  verifyWebhook(rawBody: string, headers): WebhookEvent | null {
    const secret = process.env.AIRWALLEX_WEBHOOK_SECRET
    if (!secret) return null
    const ts = headers['x-timestamp']
    const sig = headers['x-signature']
    if (typeof ts !== 'string' || typeof sig !== 'string') return null

    // 防重放：时间戳必须是有效的毫秒 Unix 时间戳，且落在 5 分钟容差内。
    // 注意：官方文档明确 x-timestamp 为毫秒时间戳；无效/缺失一律拒绝，绝不跳过检查。
    const tsMs = Number(ts)
    if (!ts || !Number.isFinite(tsMs) || tsMs <= 0) return null
    if (Math.abs(Date.now() - tsMs) > 5 * 60 * 1000) return null

    const expected = createHmac('sha256', secret).update(ts + rawBody).digest('hex')
    const expectedBuf = Buffer.from(expected, 'utf8')
    const sigBuf = Buffer.from(sig, 'utf8')
    if (expectedBuf.length !== sigBuf.length || !timingSafeEqual(expectedBuf, sigBuf)) {
      return null
    }

    try {
      const payload = JSON.parse(rawBody) as {
        id: string; name: string; data?: { object?: Record<string, unknown> }
      }
      if (!payload.id || !payload.name) return null
      return {
        id: payload.id,
        name: payload.name,
        data: payload.data?.object || {},
        raw: rawBody,
      }
    } catch {
      return null
    }
  },

  async cancelSubscription(providerSubscriptionId: string, atPeriodEnd: boolean): Promise<void> {
    if (atPeriodEnd) {
      // 周期末取消（推荐，符合"退订后用到期末"的预期，不退款）
      await api(`/api/v1/billing/subscriptions/${encodeURIComponent(providerSubscriptionId)}/update`, {
        cancel_at_period_end: true,
      })
    } else {
      // 立即取消，不按比例退款
      await api(`/api/v1/billing/subscriptions/${encodeURIComponent(providerSubscriptionId)}/cancel`, {
        proration_behavior: 'NONE',
      })
    }
  },

  async refund(providerPaymentId: string, amountCents?: number): Promise<void> {
    await api('/api/v1/payments/refunds/create', {
      payment_id: providerPaymentId,
      ...(amountCents ? { amount: amountCents / 100 } : {}),
      reason: 'REQUESTED_BY_CUSTOMER',
    })
  },
}
