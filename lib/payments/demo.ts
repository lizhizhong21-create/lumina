// 演示支付适配器：未配置 Airwallex 账号时使用，让订阅/单买/退订全流程可验收。
// 不产生任何真实扣款，跳转到一个本地"模拟收银台"页面完成确认。
import type { PaymentProvider, CheckoutRequest, CheckoutResult, WebhookEvent } from './types'

export const demoProvider: PaymentProvider = {
  name: 'demo',

  async createCheckout(req: CheckoutRequest): Promise<CheckoutResult> {
    // 跳转到站内模拟收银台，带上会话信息
    const params = new URLSearchParams({
      session: req.checkoutSessionId,
      purpose: req.purpose,
      product: req.productCode,
      amount: String(req.amountCents),
      currency: req.currency,
    })
    return {
      provider: 'demo',
      providerCheckoutId: `demo_${req.checkoutSessionId}`,
      redirectUrl: `/checkout/demo?${params.toString()}`,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    }
  },

  verifyWebhook(_rawBody: string, _headers): WebhookEvent | null {
    // 演示模式 webhook 由模拟收银台直接调用内部逻辑，不走签名验证
    return null
  },

  async cancelSubscription(_id: string, _atPeriodEnd: boolean): Promise<void> {
    // 无需调用外部 API
  },

  async refund(_id: string, _amount?: number): Promise<void> {
    // 无需调用外部 API
  },
}
