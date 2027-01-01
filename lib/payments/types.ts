// 支付适配层接口：第一期实现 Airwallex，后续加 Stripe/Paddle 只需新增一个适配器文件并在工厂注册。
// 核心设计：自有 subscriptions/entitlements 是权益真相，支付商只是收钱通道。

export type PlanCode = 'pro_monthly' | 'pro_yearly' | 'trial_7d'
export type CheckoutPurpose = 'plan' | 'report'

export interface CheckoutRequest {
  userId: string
  email: string
  purpose: CheckoutPurpose
  productCode: string        // plan code 或 report slug
  amountCents: number
  currency: string
  locale: string
  successUrl: string
  cancelUrl: string
  checkoutSessionId: string  // 我们自己的会话 ID，写进 metadata 便于 webhook 对账
  reportId?: string          // 单买报告时对应的 reports.id，严格按「每份查询」授权
}

export interface CheckoutResult {
  provider: string
  providerCheckoutId: string
  redirectUrl: string
  expiresAt: string
}

export interface WebhookEvent {
  id: string
  name: string
  data: Record<string, unknown>
  raw: string
}

export interface PaymentProvider {
  readonly name: string
  createCheckout(req: CheckoutRequest): Promise<CheckoutResult>
  verifyWebhook(rawBody: string, headers: Record<string, string | string[] | undefined>): WebhookEvent | null
  cancelSubscription(providerSubscriptionId: string, atPeriodEnd: boolean): Promise<void>
  refund(providerPaymentId: string, amountCents?: number): Promise<void>
}
