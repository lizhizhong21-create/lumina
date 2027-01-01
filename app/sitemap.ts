// 动态站点地图。Google/Bing 靠它发现所有页面。
// 每种语言一个独立 URL，并用 xhtml:link 声明 hreflang（Google 官方三种等效方式之一）。
import type { MetadataRoute } from 'next'
import { createClient } from '@supabase/supabase-js'
import { REPORTS } from '@/lib/reports/catalog'
import { SIGN_GUIDES } from '@/lib/content/sign-guides'
import { CORE_TOPICS } from '@/lib/content/astrology-core'
import { SUPPORTED_LOCALES, LEAN_LOCALES } from '@/lib/i18n'
import { ALL_STATIC_GUIDES } from '@/lib/content/seo-guides'

const BASE = 'https://gelstrix.com'

// 动态读 seo_pages：自动增长引擎写入新页后立刻进入 sitemap，无需重新部署
export const dynamic = 'force-dynamic'
export const revalidate = 0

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

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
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
  // 只收录「内容层真正本地化」的语言（LEAN_LOCALES = en/zh/id/ms/ar/sw）。
  // 此前写死 en/zh，导致重点市场语言的 168 个页面从未提交给搜索引擎；
  // 但也不能全量提交 —— 其余语言的内容仍 fallback 英文，提交会被判重复内容。
  const addLean = (path: string, priority: number) => {
    const languages: Record<string, string> = {}
    for (const loc of LEAN_LOCALES) languages[loc] = `${BASE}/${loc}${path}`
    languages['x-default'] = `${BASE}${path}`
    for (const loc of LEAN_LOCALES) {
      pages.push({ url: `${BASE}/${loc}${path}`, lastModified: now, changeFrequency: 'monthly', priority, alternates: { languages } })
    }
  }
  const signKeys = Object.keys(SIGN_GUIDES)
  for (const key of signKeys) {
    for (const y of [2026, 2027]) addLean(`/year/${key}/${y}`, 0.5)
    for (let m = 1; m <= 12; m++) addLean(`/month/${key}/${m}`, 0.4)
  }

  // 长尾 SEO 指南页：内置静态页 + seo_pages 表动态页，按 (locale, slug) 去重。
  // 只把实际存在的语言版本写进 hreflang，避免指向 404。
  const guideRows: Array<{ slug: string; locale: string; updated_at?: string }> = [...ALL_STATIC_GUIDES]
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (url && key) {
      // 禁用 Next.js Data Cache，确保自动增长写入的新页立刻出现在 sitemap
      const admin = createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false },
        global: { fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }) },
      })
      const { data } = await admin.from('seo_pages')
        .select('slug,locale,updated_at')
        .eq('status', 'published')
        .limit(2000)
      guideRows.push(...(data || []))
    }
  } catch {
    // 表尚未创建时忽略，静态页仍正常收录
  }
  const seen = new Set<string>()
  const uniqueGuides = guideRows.filter((r) => {
    const k = `${r.locale}/${r.slug}`
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })
  const bySlug = new Map<string, Record<string, string>>()
  for (const row of uniqueGuides) {
    const langs = bySlug.get(row.slug) || {}
    langs[row.locale] = `${BASE}/${row.locale}/guide/${row.slug}`
    bySlug.set(row.slug, langs)
  }
  for (const row of uniqueGuides) {
    const languages = { ...bySlug.get(row.slug) }
    if (languages.en) languages['x-default'] = languages.en
    pages.push({
      url: `${BASE}/${row.locale}/guide/${row.slug}`,
      lastModified: row.updated_at || now.toISOString(),
      changeFrequency: 'monthly',
      priority: 0.7,
      alternates: { languages },
    })
  }

  return pages
}
