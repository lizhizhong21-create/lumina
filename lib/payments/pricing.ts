// 定价展示层：按国家/浏览器推断币种，展示对应价格。
// 重要：Airwallex 需按币种分别建 price，实际结算以配置的币种为准。
// 这里的换算只用于"展示"，不用于扣款——避免汇率误差对不上账。
export interface DisplayPlan {
  code: string
  months: string
  price: string
  unit: string
  badge?: string
  perMonth?: string
}

// 展示用参考汇率（1 USD = X 本地货币），仅用于页面呈现，不用于结算。
const RATES: Record<string, number> = {
  USD: 1, SGD: 1.34, AUD: 1.52, HKD: 7.8, IDR: 15800,
  AED: 3.67, EGP: 48, KES: 129, GBP: 0.79, EUR: 0.92, MYR: 4.4, PHP: 57,
}
const SYMBOLS: Record<string, string> = {
  USD: '$', SGD: 'S$', AUD: 'A$', HKD: 'HK$', IDR: 'Rp',
  AED: 'د.إ', EGP: 'E£', KES: 'KSh', GBP: '£', EUR: '€', MYR: 'RM', PHP: '₱',
}

const USD_CENTS: Record<string, number> = {
  trial_7d: 100,
  pro_monthly: 999,
  pro_yearly: 7999,
}

export function formatLocalPrice(usdCents: number, currency: string): string {
  const rate = RATES[currency] || 1
  const symbol = SYMBOLS[currency] || '$'
  const amount = (usdCents / 100) * rate
  const rounded = amount >= 1000 ? Math.round(amount) : Math.round(amount * 100) / 100
  return `${symbol}${rounded.toLocaleString('en-US')}`
}

export function displayPlans(currency: string): DisplayPlan[] {
  const c = currency || 'USD'
  const monthly = formatLocalPrice(USD_CENTS.pro_monthly, c)
  const yearly = formatLocalPrice(USD_CENTS.pro_yearly, c)
  const yearlyMonthly = formatLocalPrice(Math.round(USD_CENTS.pro_yearly / 12), c)
  const trial = formatLocalPrice(USD_CENTS.trial_7d, c)

  return [
    {
      code: 'trial_7d',
      months: '7 days',
      price: trial,
      unit: 'then ' + monthly + '/month',
      badge: 'Start here',
    },
    {
      code: 'pro_monthly',
      months: 'Monthly',
      price: monthly,
      unit: '/month',
    },
    {
      code: 'pro_yearly',
      months: 'Yearly',
      price: yearly,
      unit: '/year',
      badge: 'Best value',
      perMonth: yearlyMonthly + '/mo',
    },
  ]
}

// 从 cookie 读取币种（middleware 已写入），供服务端组件用。
import { cookies } from 'next/headers'
export async function getCurrency(): Promise<string> {
  const cookieStore = await cookies()
  return cookieStore.get('lumina_currency')?.value || 'USD'
}
