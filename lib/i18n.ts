// 语言唯一真相：支持语言、国家→语言、国家→币种、RTL、AI 生成用的语言名。
// 新增语言只改这一个文件；prompt / 报告目录 / 布局都从这里取，避免多处漏改。
// 自动生成于 2026-12-19，覆盖东南亚/中东/非洲/拉美/印度/东亚/欧洲。

export const SUPPORTED_LOCALES = ['en', 'zh', 'id', 'ms', 'ar', 'sw', 'th', 'vi', 'fil', 'km', 'my', 'fa', 'he', 'ur', 'am', 'ha', 'yo', 'zu', 'af', 'fr', 'es', 'pt', 'hi', 'bn', 'ta', 'ja', 'ko', 'de', 'ru', 'tr', 'it', 'nl'] as const


// 月运/年运长尾页（12 星座 × 12 月 + 12 星座 × 年度）收录进 sitemap 的语言。
// 只包含「内容层真正本地化」的语言：lib/content/temporal.ts 与 SIGN_TRAITS 已覆盖
// en/zh/id/ms/ar/sw。其他语言的内容仍会 fallback 到英文，若一并提交会被搜索引擎
// 判为重复内容，因此不放进 sitemap（页面本身仍可访问）。
export const LEAN_LOCALES = ['en', 'zh', 'id', 'ms', 'ar', 'sw'] as const

export type Locale = (typeof SUPPORTED_LOCALES)[number]
export const DEFAULT_LOCALE: Locale = 'en'

// 每日 Cron 预生成的"核心语言"：覆盖主力市场，控制成本。
// 其余语言由 horoscope 数据层在用户首次访问时按需生成并缓存（见 lib/horoscope.ts）。
// 可用环境变量 DAILY_CORE_LOCALES 覆盖（逗号分隔的语言码）。
export const DEFAULT_CORE_LOCALES: Locale[] = [
  'en', 'zh', 'id', 'ms', 'th', 'vi', 'ar', 'sw', 'hi', 'es', 'pt', 'fr',
]

export function getCoreLocales(): Locale[] {
  const raw = process.env.DAILY_CORE_LOCALES
  if (!raw) return DEFAULT_CORE_LOCALES
  const parsed = raw.split(',').map((s) => s.trim()).filter((s): s is Locale =>
    SUPPORTED_LOCALES.includes(s as Locale)
  )
  return parsed.length ? parsed : DEFAULT_CORE_LOCALES
}

// AI prompt 用的语言名（让模型用对应语言写作，已实测混元 hy4-flash 支持）
export const LANG_NAME: Record<Locale, string> = {
  en: 'English',
  zh: 'Simplified Chinese',
  id: 'Bahasa Indonesia',
  ms: 'Bahasa Melayu',
  ar: 'Arabic',
  sw: 'Swahili',
  th: 'Thai',
  vi: 'Vietnamese',
  fil: 'Filipino',
  km: 'Khmer',
  my: 'Burmese',
  fa: 'Persian (Farsi)',
  he: 'Hebrew',
  ur: 'Urdu',
  am: 'Amharic',
  ha: 'Hausa',
  yo: 'Yoruba',
  zu: 'Zulu',
  af: 'Afrikaans',
  fr: 'French',
  es: 'Spanish',
  pt: 'Portuguese',
  hi: 'Hindi',
  bn: 'Bengali',
  ta: 'Tamil',
  ja: 'Japanese',
  ko: 'Korean',
  de: 'German',
  ru: 'Russian',
  tr: 'Turkish',
  it: 'Italian',
  nl: 'Dutch',
}

// 展示用的中文名（后台/文档查阅）
export const LANG_LABEL_ZH: Record<Locale, string> = {
  en: '英语',
  zh: '简体中文',
  id: '印尼语',
  ms: '马来语',
  ar: '阿拉伯语',
  sw: '斯瓦希里语',
  th: '泰语',
  vi: '越南语',
  fil: '菲律宾语',
  km: '高棉语',
  my: '缅甸语',
  fa: '波斯语',
  he: '希伯来语',
  ur: '乌尔都语',
  am: '阿姆哈拉语',
  ha: '豪萨语',
  yo: '约鲁巴语',
  zu: '祖鲁语',
  af: '南非荷兰语',
  fr: '法语',
  es: '西班牙语',
  pt: '葡萄牙语',
  hi: '印地语',
  bn: '孟加拉语',
  ta: '泰米尔语',
  ja: '日语',
  ko: '韩语',
  de: '德语',
  ru: '俄语',
  tr: '土耳其语',
  it: '意大利语',
  nl: '荷兰语',
}

// 语言切换器展示用的母语名称（面向全球用户，绝不能显示中文名）
export const LANG_LABEL_NATIVE: Record<Locale, string> = {
  en: 'English', zh: '中文', id: 'Bahasa Indonesia', ms: 'Bahasa Melayu',
  ar: 'العربية', sw: 'Kiswahili', th: 'ไทย', vi: 'Tiếng Việt',
  fil: 'Filipino', km: 'ខ្មែរ', my: 'မြန်မာ', fa: 'فارسی',
  he: 'עברית', ur: 'اردو', am: 'አማርኛ', ha: 'Hausa',
  yo: 'Yorùbá', zu: 'isiZulu', af: 'Afrikaans', fr: 'Français',
  es: 'Español', pt: 'Português', hi: 'हिन्दी', bn: 'বাংলা',
  ta: 'தமிழ்', ja: '日本語', ko: '한국어', de: 'Deutsch',
  ru: 'Русский', tr: 'Türkçe', it: 'Italiano', nl: 'Nederlands',
}

// 优先展示的语言：按新兴市场 + 主力市场分组，移动端不至于在 32 项里翻找
export const PRIORITY_LOCALES: Locale[] = [
  'en', 'id', 'hi', 'es', 'pt', 'fr', 'ms', 'vi', 'th', 'fil',
  'ar', 'sw', 'bn', 'ur', 'zh', 'de', 'tr', 'ja',
]

export const LOCALE_REGIONS: Array<{ label: string; locales: Locale[] }> = [
  { label: 'Popular', locales: PRIORITY_LOCALES },
  { label: 'More languages', locales: SUPPORTED_LOCALES.filter((l) => !PRIORITY_LOCALES.includes(l)) },
]

function fromBrowserLang(lang: string): Locale | null {
  const base = lang.toLowerCase().split('-')[0]
  return SUPPORTED_LOCALES.includes(base as Locale) ? (base as Locale) : null
}

// ISO 国家码 → 推荐语言（IP 推断兜底）
const COUNTRY_TO_LOCALE: Record<string, Locale> = {
  AE: 'ar',
  AR: 'es',
  AT: 'de',
  AU: 'en',
  BD: 'bn',
  BE: 'fr',
  BH: 'ar',
  BR: 'pt',
  CA: 'en',
  CD: 'fr',
  CH: 'de',
  CI: 'fr',
  CL: 'es',
  CM: 'fr',
  CN: 'zh',
  CO: 'es',
  DE: 'de',
  DZ: 'ar',
  EG: 'ar',
  ES: 'es',
  ET: 'am',
  FR: 'fr',
  GB: 'en',
  HK: 'zh',
  ID: 'id',
  IL: 'he',
  IN: 'hi',
  IQ: 'ar',
  IR: 'fa',
  IT: 'it',
  JO: 'ar',
  JP: 'ja',
  KE: 'sw',
  KH: 'km',
  KR: 'ko',
  KW: 'ar',
  KZ: 'ru',
  LB: 'ar',
  LK: 'ta',
  MA: 'ar',
  MG: 'fr',
  MM: 'my',
  MX: 'es',
  MY: 'ms',
  NG: 'en', // 尼日利亚通用英语；豪萨语仍可在语言切换器手动选择
  GH: 'en',
  ZA: 'en', // 南非默认英语，祖鲁语/南非荷兰语可手动切换
  ZW: 'en',
  ZM: 'en',
  MW: 'en',
  NL: 'nl',
  NZ: 'en',
  OM: 'ar',
  PE: 'es',
  PH: 'fil',
  PK: 'ur',
  PT: 'pt',
  QA: 'ar',
  RU: 'ru',
  RW: 'sw',
  SA: 'ar',
  SG: 'ms',
  SN: 'fr',
  TH: 'th',
  TN: 'ar',
  TR: 'tr',
  TW: 'zh',
  TZ: 'sw',
  UG: 'sw',
  US: 'en',
  VN: 'vi',
  YE: 'ar',
  NP: 'hi',
  MV: 'en',
  LA: 'km',
  BO: 'es',
  EC: 'es',
  UY: 'es',
  PY: 'es',
  CR: 'es',
  PA: 'es',
  DO: 'es',
  GT: 'es',
  VE: 'es',
  MZ: 'pt',
  AO: 'pt',
  LY: 'ar',
  SD: 'ar',
}

export function detectLocale(opts: {
  userLocale?: string | null
  localeLocked?: boolean
  acceptLanguage?: string | null
  countryCode?: string | null
}): Locale {
  if (opts.localeLocked && opts.userLocale && SUPPORTED_LOCALES.includes(opts.userLocale as Locale)) {
    return opts.userLocale as Locale
  }
  if (opts.acceptLanguage) {
    for (const part of opts.acceptLanguage.split(',')) {
      const lang = part.split(';')[0].trim()
      const hit = fromBrowserLang(lang)
      if (hit) return hit
    }
  }
  if (opts.countryCode && COUNTRY_TO_LOCALE[opts.countryCode]) {
    return COUNTRY_TO_LOCALE[opts.countryCode]
  }
  return DEFAULT_LOCALE
}

// 国家码 → 展示币种（仅展示，真实结算以 Airwallex price_id 为准）
const COUNTRY_TO_CURRENCY: Record<string, string> = {
  AE: 'AED',
  AR: 'ARS',
  AT: 'EUR',
  AU: 'AUD',
  BD: 'BDT',
  BE: 'EUR',
  BH: 'BHD',
  BR: 'BRL',
  CA: 'CAD',
  CL: 'CLP',
  CN: 'CNY',
  CO: 'COP',
  DE: 'EUR',
  DZ: 'DZD',
  EG: 'EGP',
  ES: 'EUR',
  ET: 'ETB',
  FR: 'EUR',
  GB: 'GBP',
  HK: 'HKD',
  ID: 'IDR',
  IL: 'ILS',
  IN: 'INR',
  IR: 'IRR',
  IT: 'EUR',
  JP: 'JPY',
  KE: 'KES',
  KH: 'KHR',
  KR: 'KRW',
  KW: 'KWD',
  KZ: 'KZT',
  LK: 'LKR',
  MA: 'MAD',
  MM: 'MMK',
  MX: 'MXN',
  MY: 'MYR',
  NG: 'NGN',
  NL: 'EUR',
  NZ: 'NZD',
  OM: 'OMR',
  PE: 'PEN',
  PH: 'PHP',
  PK: 'PKR',
  PT: 'EUR',
  QA: 'QAR',
  RU: 'RUB',
  SA: 'SAR',
  SG: 'SGD',
  TH: 'THB',
  TN: 'TND',
  TR: 'TRY',
  TZ: 'TZS',
  UG: 'UGX',
  VN: 'VND',
  ZA: 'ZAR',
  GH: 'GHS',
  ZM: 'ZMW',
  MW: 'MWK',
  ZW: 'USD',
  NP: 'NPR',
  MV: 'MVR',
  LA: 'LAK',
  BO: 'BOB',
  EC: 'USD',
  UY: 'UYU',
  PY: 'PYG',
  CR: 'CRC',
  PA: 'PAB',
  DO: 'DOP',
  GT: 'GTQ',
  VE: 'VES',
  MZ: 'MZN',
  AO: 'AOA',
  LY: 'LYD',
  SD: 'SDG',
}

export function detectCurrency(countryCode?: string | null): string {
  return (countryCode && COUNTRY_TO_CURRENCY[countryCode]) || 'USD'
}

// RTL 语言（从右往左排版）
const RTL_LOCALES = ['ar', 'fa', 'he', 'ur']
export function isRTL(locale: Locale): boolean {
  return RTL_LOCALES.includes(locale)
}

