// 定价展示层：按国家/浏览器推断币种，给出本地货币的「约合」参考。
// 重要：当前 Airwallex 只配置了 USD price_id（15 个），实际扣款币种为 USD。
// 因此页面明确显示「以 USD 结算 · 约合本地货币」，而不是把换算价伪装成可扣款价格——
// 对信用卡普及率低、对在线扣款敏感的新兴市场用户，价格透明是转化的前提。
export interface DisplayPlan {
  code: string
  months: string
  price: string
  unit: string
  badge?: string
  perMonth?: string
  localApprox?: string
  usdPrice: string
}

// 展示用参考汇率（1 USD ≈ X 本地货币），仅用于页面呈现，绝不用于结算。
const RATES: Record<string, number> = {
  USD: 1,
  // 北美 / 欧洲 / 大洋洲
  CAD: 1.40, EUR: 0.92, GBP: 0.79, CHF: 0.88, AUD: 1.52, NZD: 1.70,
  SEK: 10.5, NOK: 11.0, DKK: 6.9, PLN: 4.0, CZK: 23.5, HUF: 370, RON: 4.6,
  UAH: 41, RUB: 95, TRY: 34.5, ILS: 3.7,
  // 东亚 / 东南亚
  CNY: 7.20, HKD: 7.80, JPY: 152, KRW: 1380, SGD: 1.34, TWD: 32.2,
  IDR: 15800, MYR: 4.40, THB: 34.5, VND: 25400, PHP: 57, KHR: 4050, MMK: 2100,
  // 南亚
  INR: 84.5, BDT: 120, PKR: 280, LKR: 295, NPR: 134, MVR: 15.4,
  // 中东 / 北非
  AED: 3.67, SAR: 3.75, QAR: 3.64, KWD: 0.31, BHD: 0.38, OMR: 0.385,
  EGP: 48, MAD: 9.9, DZD: 135, TND: 3.1, LYD: 4.85, IRR: 42000, IQD: 1310, SDG: 600,
  // 撒哈拉以南非洲
  NGN: 1450, GHS: 15.2, KES: 129, ZAR: 18.2, ETB: 122, TZS: 2650, UGX: 3700,
  RW: 1350, ZMW: 27, MWK: 1735, MZN: 64, AOA: 910,
  // 拉美
  BRL: 5.60, MXN: 20.2, ARS: 1050, CLP: 950, COP: 4100, PEN: 3.75,
  BOB: 6.90, UYU: 41, PYG: 7800, CRC: 510, PAB: 1, DOP: 62, GTQ: 7.7, VES: 55,
}

const SYMBOLS: Record<string, string> = {
  USD: '$', CAD: 'C$', EUR: '€', GBP: '£', CHF: 'CHF ', AUD: 'A$', NZD: 'NZ$',
  SEK: 'kr ', NOK: 'kr ', DKK: 'kr ', PLN: 'zł ', CZK: 'Kč ', HUF: 'Ft ',
  RON: 'lei ', UAH: '₴', RUB: '₽', TRY: '₺', ILS: '₪',
  CNY: '¥', HKD: 'HK$', JPY: '¥', KRW: '₩', SGD: 'S$', TWD: 'NT$',
  IDR: 'Rp ', MYR: 'RM ', THB: '฿', VND: '₫', PHP: '₱', KHR: '៛', MMK: 'K ',
  INR: '₹', BDT: '৳', PKR: '₨', LKR: 'Rs ', NPR: 'रू ', MVR: 'Rf ',
  AED: 'د.إ ', SAR: '﷼ ', QAR: 'QR ', KWD: 'KD ', BHD: 'BD ', OMR: 'OMR ',
  EGP: 'E£', MAD: 'MAD ', DZD: 'DA ', TND: 'DT ', LYD: 'LD ', IRR: '﷼ ', IQD: 'IQD ', SDG: 'SDG ',
  NGN: '₦', GHS: 'GH₵', KES: 'KSh ', ZAR: 'R ', ETB: 'Br ', TZS: 'TSh ', UGX: 'USh ',
  RW: 'FRw ', ZMW: 'ZK ', MWK: 'MK ', MZN: 'MT ', AOA: 'Kz ',
  BRL: 'R$', MXN: 'MX$', ARS: 'AR$', CLP: 'CLP$', COP: 'COL$', PEN: 'S/',
  BOB: 'Bs ', UYU: '$U', PYG: '₲', CRC: '₡', PAB: 'B/.', DOP: 'RD$', GTQ: 'Q', VES: 'Bs.S ',
}

const USD_CENTS: Record<string, number> = {
  trial_7d: 100,
  pro_monthly: 999,
  pro_yearly: 7999,
}

export function formatUsd(usdCents: number): string {
  return `$${(usdCents / 100).toFixed(2).replace(/\.00$/, '')}`
}

export function formatLocalPrice(usdCents: number, currency: string): string {
  const c = currency || 'USD'
  const rate = RATES[c]
  if (!rate) return formatUsd(usdCents)
  const symbol = SYMBOLS[c] || `${c} `
  const amount = (usdCents / 100) * rate
  const rounded = amount >= 1000 ? Math.round(amount) : Math.round(amount * 100) / 100
  return `${symbol}${rounded.toLocaleString('en-US')}`
}

/** 是否已知该币种的参考换算率 */
export function hasLocalRate(currency: string): boolean {
  return Boolean(currency && currency !== 'USD' && RATES[currency])
}

export function displayPlans(currency: string): DisplayPlan[] {
  const c = currency || 'USD'
  const monthly = formatUsd(USD_CENTS.pro_monthly)
  const yearly = formatUsd(USD_CENTS.pro_yearly)
  const yearlyMonthly = formatUsd(Math.round(USD_CENTS.pro_yearly / 12))
  const trial = formatUsd(USD_CENTS.trial_7d)
  const approx = (cents: number) => hasLocalRate(c) ? `≈ ${formatLocalPrice(cents, c)}` : undefined

  return [
    {
      code: 'trial_7d',
      months: '7 days',
      price: trial,
      unit: `then ${monthly}/month`,
      badge: 'Start here',
      usdPrice: trial,
      localApprox: approx(USD_CENTS.trial_7d),
    },
    {
      code: 'pro_monthly',
      months: 'Monthly',
      price: monthly,
      unit: '/month',
      usdPrice: monthly,
      localApprox: approx(USD_CENTS.pro_monthly),
    },
    {
      code: 'pro_yearly',
      months: 'Yearly',
      price: yearly,
      unit: '/year',
      badge: 'Best value',
      perMonth: `${yearlyMonthly}/mo`,
      usdPrice: yearly,
      localApprox: approx(USD_CENTS.pro_yearly),
    },
  ]
}

// 注意：本文件同时被客户端组件引用，禁止 import next/headers。
// 服务端读取币种见 lib/payments/pricing-server.ts。
