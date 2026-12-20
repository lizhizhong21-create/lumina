// 动态站点地图。Google/Bing 靠它发现所有页面。
// 每种语言一个独立 URL，并用 xhtml:link 声明 hreflang（Google 官方三种等效方式之一）。
import type { MetadataRoute } from 'next'
import { REPORTS } from '@/lib/reports/catalog'
import { SIGN_GUIDES } from '@/lib/content/sign-guides'
import { CORE_TOPICS } from '@/lib/content/astrology-core'
import { SUPPORTED_LOCALES } from '@/lib/i18n'

const BASE = 'https://gelstrix.com'

// 核心可索引页面（不含登录/账户/结账等私有页）
const CORE_PATHS = [
  { path: '/', changeFrequency: 'daily' as const, priority: 1 },
  { path: '/horoscope', changeFrequency: 'daily' as const, priority: 0.9 },
  { path: '/reports', changeFrequency: 'weekly' as const, priority: 0.8 },
  { path: '/compatibility', changeFrequency: 'monthly' as const, priority: 0.7 },
  { path: '/pricing', changeFrequency: 'monthly' as const, priority: 0.6 },
  { path: '/faq', changeFrequency: 'monthly' as const, priority: 0.5 },
  { path: '/about', changeFrequency: 'monthly' as const, priority: 0.4 },
  { path: '/astrology', changeFrequency: 'weekly' as const, priority: 0.7 },
]

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()
  const pages: MetadataRoute.Sitemap = []

  // 为每个语言生成 URL + hreflang 映射（含 x-default）
  const addLocalized = (path: string, changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'], priority: number) => {
    const suffix = path === '/' ? '' : path
    const languages: Record<string, string> = {}
    for (const loc of SUPPORTED_LOCALES) {
      languages[loc] = `${BASE}/${loc}${suffix}`
    }
    languages['x-default'] = `${BASE}${suffix}`

    for (const loc of SUPPORTED_LOCALES) {
      pages.push({
        url: `${BASE}/${loc}${suffix}`,
        lastModified: now,
        changeFrequency,
        priority,
        alternates: {
          languages,
        },
      })
    }
  }

  for (const p of CORE_PATHS) addLocalized(p.path, p.changeFrequency, p.priority)

  // 12 个报告详情页（每种语言一版）
  for (const report of REPORTS) {
    addLocalized(`/reports/${report.slug}`, 'monthly', 0.6)
  }

  // 12 个星座百科页：承接「星座 + 性格/爱情/事业/健康/转运」内容词（每种语言一版）
  for (const key of Object.keys(SIGN_GUIDES)) {
    addLocalized(`/sign/${key}`, 'monthly', 0.7)
  }

  // 5 个占星内核百科页：承接「占星基础/本命盘/宫位/相位」源头术语词（每种语言一版）
  for (const topic of CORE_TOPICS) {
    addLocalized(`/astrology/${topic.slug}`, 'monthly', 0.6)
  }

  // 时间关键词长尾页：12 星座 × 12 月 + 12 星座 × 年度。
  // 数量较大（144 + 12），只收录 en/zh 两个主力语言 + x-default，控制体积。
  const addLean = (path: string, priority: number) => {
    const languages: Record<string, string> = { en: `${BASE}/en${path}`, zh: `${BASE}/zh${path}`, 'x-default': `${BASE}${path}` }
    for (const loc of ['en', 'zh']) {
      pages.push({ url: `${BASE}/${loc}${path}`, lastModified: now, changeFrequency: 'monthly', priority, alternates: { languages } })
    }
  }
  const signKeys = Object.keys(SIGN_GUIDES)
  for (const key of signKeys) {
    addLean(`/year/${key}`, 0.5)
    for (let m = 1; m <= 12; m++) addLean(`/month/${key}?month=${m}`, 0.4)
  }

  return pages
}
