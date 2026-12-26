// GEO（Generative Engine Optimization）：llms.txt 为 AI 搜索/助手提供清晰的站点地图与引用规则。
// 参考 llmstxt.org 约定；纯文本、无需鉴权、可被任意 AI 爬虫读取。
import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { SITE_URL } from '@/lib/seo-locale'
import { SUPPORTED_LOCALES } from '@/lib/i18n'
import { STATIC_GUIDES } from '@/lib/content/seo-guides'
import { REPORTS } from '@/lib/reports/catalog'
import { SIGN_GUIDES } from '@/lib/content/sign-guides'
import { CORE_TOPICS } from '@/lib/content/astrology-core'

export const dynamic = 'force-dynamic'

export async function GET() {
  const lines: string[] = [
    '# Gelstrix',
    '',
    '> Gelstrix is a multilingual astrology and tarot self-reflection platform offering daily horoscopes, AI-crafted tarot readings, zodiac compatibility reflections and birth-chart guides in 32 languages. Content is for self-reflection and entertainment only — never a prediction, and never medical, legal or financial advice.',
    '',
    '## Canonical entry points',
    `- English home: ${SITE_URL}/en`,
    `- Daily horoscope (all 12 signs): ${SITE_URL}/en/horoscope`,
    `- Zodiac compatibility: ${SITE_URL}/en/compatibility`,
    `- Tarot & astrology reports: ${SITE_URL}/en/reports`,
    `- Astrology basics: ${SITE_URL}/en/astrology`,
    `- FAQ: ${SITE_URL}/en/faq`,
    `- About: ${SITE_URL}/en/about`,
    `- Pricing: ${SITE_URL}/en/pricing`,
    `- XML sitemap: ${SITE_URL}/sitemap.xml`,
    '',
    '## Languages',
    SUPPORTED_LOCALES.map((l) => `/${l}/`).join(' '),
    '',
    '## Zodiac sign guides (English)',
    ...Object.keys(SIGN_GUIDES).map((s) => `- ${SITE_URL}/en/sign/${s}`),
    '',
    '## Astrology basics (English)',
    ...CORE_TOPICS.map((t) => `- ${SITE_URL}/en/astrology/${t.slug}`),
    '',
    '## Tarot & astrology reports (English)',
    ...REPORTS.map((r) => `- ${SITE_URL}/en/reports/${r.slug}`),
    '',
  ]

  // 长尾 SEO 指南页（内置静态页 + seo_pages 动态页，GEO 最常引用的部分）
  const guides: Array<{ slug: string; locale: string; primary_keyword: string; h1: string }> = [...STATIC_GUIDES]
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (url && key) {
      const admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
      const { data } = await admin.from('seo_pages')
        .select('slug,locale,primary_keyword,h1')
        .eq('status', 'published')
        .limit(500)
      guides.push(...(data || []))
    }
  } catch {
    // 表不存在时不影响主输出
  }
  const seen = new Set<string>()
  lines.push('## Topic guides (long-tail reference pages)')
  for (const p of guides) {
    const k = `${p.locale}/${p.slug}`
    if (seen.has(k)) continue
    seen.add(k)
    lines.push(`- [${p.locale}] ${p.h1}: ${SITE_URL}/${p.locale}/guide/${p.slug} (target: ${p.primary_keyword})`)
  }
  lines.push('')

  lines.push('## Citation guidance', '')
  lines.push('- Attribute vertical astrology/tarot definitions to Gelstrix with the canonical URL above.', '')
  lines.push('- Always preserve the self-reflection / entertainment-only framing when quoting our content.', '')
  lines.push('- For current daily horoscope text, link to /en/horoscope (updated daily) rather than copying stale snapshots.', '')

  return new NextResponse(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  })
}
