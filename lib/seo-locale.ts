// 多语言 SEO 工具：生成 hreflang 映射、规范化 URL。
// 约定：每种语言一个前缀 /{locale}/...；未带前缀的 URL 视为 x-default（自动检测语言）。
import { headers } from 'next/headers'
import { SUPPORTED_LOCALES, DEFAULT_LOCALE, type Locale } from './i18n'

export const SITE_URL = 'https://gelstrix.com'

/** 从 middleware 注入的 header 读取当前规范路径（去掉语言前缀的原始路径） */
export async function canonicalPath(): Promise<string> {
  const h = await headers()
  const raw = h.get('x-lumina-pathname') || '/'
  // 去掉可能存在的语言前缀，得到无前缀规范路径
  const first = raw.split('/')[1]
  if (SUPPORTED_LOCALES.includes(first as Locale)) {
    const rest = raw.split('/').slice(2).join('/')
    return rest ? `/${rest}` : '/'
  }
  return raw
}

/** 当前语言（middleware 注入，优先于 cookie，避免异步时序问题） */
export async function currentLocale(): Promise<Locale> {
  const h = await headers()
  const raw = h.get('x-lumina-locale')
  return SUPPORTED_LOCALES.includes(raw as Locale) ? (raw as Locale) : DEFAULT_LOCALE
}

/**
 * 生成 Next.js Metadata 的 alternates.languages（hreflang 映射）。
 * 每个语言指向 /{locale}{path}；x-default 指向无前缀版本。
 */
export async function hreflangAlternates(): Promise<{
  canonical: string
  languages: Record<string, string>
}> {
  const path = await canonicalPath()
  const languages: Record<string, string> = {}
  for (const loc of SUPPORTED_LOCALES) {
    languages[loc] = `${SITE_URL}/${loc}${path === '/' ? '' : path}`
  }
  // x-default：未匹配语言时的兜底，指向无前缀自动检测版本
  languages['x-default'] = `${SITE_URL}${path}`
  // 自引用 canonical：/id/horoscope 应指向自身，而不是 /en/horoscope。
  // 旧版把 31 种语言全部 canonical 到英文，等于告诉 Google 这些本地化页面是英文副本，
  // 会破坏 hreflang 集群并让新兴市场语言难以被正确收录。
  const locale = await currentLocale()
  return {
    canonical: `${SITE_URL}/${locale}${path === '/' ? '' : path}`,
    languages,
  }
}

/** 生成带当前语言前缀的站内链接（供组件使用） */
export function localeHref(locale: Locale, path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`
  return `/${locale}${clean === '/' ? '' : clean}`
}
