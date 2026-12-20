// 支付适配器工厂。加第二个支付商时：写一个适配器文件 + 在这里注册 + 往 prices/payment_methods 表加行。
// 业务代码只依赖 PaymentProvider 接口，不关心底层是谁。
import type { PaymentProvider } from './types'
import { airwallexProvider } from './airwallex'
import { demoProvider } from './demo'

export function airwallexConfigured(): boolean {
  return Boolean(
    process.env.AIRWALLEX_CLIENT_ID &&
    process.env.AIRWALLEX_API_KEY &&
    process.env.AIRWALLEX_LEGAL_ENTITY_ID &&
    process.env.AIRWALLEX_PAYMENT_ACCOUNT_ID
  )
}

/** 拿到当前启用的支付适配器。未配置账号时自动用演示适配器。 */
export function getProvider(name: string = 'airwallex'): PaymentProvider {
  if (name === 'airwallex' && airwallexConfigured()) return airwallexProvider
  // 未来：if (name === 'stripe' && stripeConfigured()) return stripeProvider
  return demoProvider
}

export function isDemoMode(): boolean {
  return !airwallexConfigured()
}

export * from './types'
