// 多语言 SEO 指南页：承接长尾关键词。
// 内容来源优先级：内置静态数据（随代码上线）→ Supabase seo_pages 表（自动增长引擎持续写入）。
// GEO 友好：前 100 词直接回答关键词 + FAQPage / Article 结构化数据 + 清晰内链。
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { createClient } from '@supabase/supabase-js'
import { LocaleLink } from '@/components/layout/LocaleLink'
import { currentLocale, SITE_URL } from '@/lib/seo-locale'
import { STATIC_GUIDES, STATIC_GUIDE_MAP } from '@/lib/content/seo-guides'

export const dynamic = 'force-dynamic'

type SeoPage = (typeof STATIC_GUIDES)[number]

function adminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
}

async function loadPage(slug: string, locale: string): Promise<SeoPage | null> {
  const builtIn = STATIC_GUIDE_MAP.get(`${locale}/${slug}`)
  if (builtIn) return builtIn
  const admin = adminClient()
  if (!admin) return null
  const { data } = await admin.from('seo_pages')
    .select('slug,locale,country,primary_keyword,title,meta_description,h1,lead,sections,faq,updated_at')
    .eq('slug', slug)
    .eq('locale', locale)
    .eq('status', 'published')
    .maybeSingle()
  return (data as SeoPage | null) || null
}

async function availableLocales(slug: string): Promise<string[]> {
  const locales = new Set(STATIC_GUIDES.filter((g) => g.slug === slug).map((g) => g.locale))
  const admin = adminClient()
  if (admin) {
    const { data } = await admin.from('seo_pages')
      .select('locale')
      .eq('slug', slug)
      .eq('status', 'published')
    for (const r of data || []) locales.add(r.locale)
  }
  return [...locales]
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const locale = await currentLocale()
  const page = await loadPage(params.slug, locale)
  if (!page) return {}
  const langs: Record<string, string> = {}
  for (const loc of await availableLocales(page.slug)) {
    langs[loc] = `${SITE_URL}/${loc}/guide/${page.slug}`
  }
  if (langs.en) langs['x-default'] = langs.en
  const languages = Object.keys(langs).length ? langs : { [locale]: `${SITE_URL}/${locale}/guide/${page.slug}` }
  const url = `${SITE_URL}/${locale}/guide/${page.slug}`

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: page.h1,
        description: page.meta_description,
        url,
        inLanguage: locale,
        dateModified: page.updated_at,
        publisher: { '@id': `${SITE_URL}/#organization` },
        mainEntityOfPage: url,
        about: { '@type': 'Thing', name: page.primary_keyword },
      },
      ...(page.faq?.length
        ? [{
            '@type': 'FAQPage',
            mainEntity: page.faq.map((item) => ({
              '@type': 'Question',
              name: item.q,
              acceptedAnswer: { '@type': 'Answer', text: item.a },
            })),
          }]
        : []),
    ],
  }

  return {
    title: page.title,
    description: page.meta_description,
    keywords: [page.primary_keyword],
    alternates: { canonical: url, languages },
    openGraph: { title: page.title, description: page.meta_description, url, type: 'article', locale },
    other: { 'application/ld+json': JSON.stringify(jsonLd) },
  }
}

export default async function GuidePage({ params }: { params: { slug: string } }) {
  const locale = await currentLocale()
  const page = await loadPage(params.slug, locale)
  if (!page) notFound()
  const zh = locale === 'zh'

  return (
    <main className="min-h-screen bg-canvas pb-28">
      <article className="mx-auto max-w-3xl px-5 pt-12">
        <LocaleLink href="/astrology" className="text-sm text-brand-600 hover:underline">
          ← {zh ? '占星入门' : 'Astrology & tarot guides'}
        </LocaleLink>

        <p className="mt-8 font-mono text-xs uppercase tracking-[0.3em] text-brand-600">
          ✧ {zh ? '星象指南' : 'Gelstrix Guide'}
        </p>
        <h1 className="mt-3 font-display text-3xl font-semibold leading-tight text-ink md:text-4xl">
          {page.h1}
        </h1>
        {/* GEO 核心：第一段直接、清晰地回答主关键词，便于 AI 搜索引用 */}
        <p className="mt-5 text-base leading-8 text-ink/90">{page.lead}</p>

        <div className="mt-10 space-y-8">
          {(page.sections || []).map((s, i) => (
            <section key={i}>
              <h2 className="font-display text-xl font-semibold text-ink">{s.heading}</h2>
              <p className="mt-3 text-sm leading-8 text-ink/80">{s.body}</p>
            </section>
          ))}
        </div>

        {page.faq?.length ? (
          <section className="mt-12">
            <h2 className="font-display text-xl font-semibold text-ink">
              {zh ? '常见问题' : 'Frequently asked questions'}
            </h2>
            <div className="mt-5 space-y-3">
              {page.faq.map((item, i) => (
                <details key={i} className="card-soft p-5" open={i === 0}>
                  <summary className="cursor-pointer font-medium text-ink">{item.q}</summary>
                  <p className="mt-3 text-sm leading-7 text-ink/80">{item.a}</p>
                </details>
              ))}
            </div>
          </section>
        ) : null}

        <div className="mt-10 flex flex-wrap gap-3 border-t border-brand-100 pt-6">
          <LocaleLink href="/horoscope" className="btn-gradient">
            {zh ? '看看我的今日运势 ✦' : 'Explore your daily guide ✦'}
          </LocaleLink>
          <LocaleLink href="/reports" className="btn-ghost">
            {zh ? '浏览全部报告' : 'Browse all reports'}
          </LocaleLink>
          <LocaleLink href="/compatibility" className="btn-ghost">
            {zh ? '星座配对' : 'Zodiac compatibility'}
          </LocaleLink>
        </div>

        <p className="mt-8 text-xs leading-6 text-muted">
          {zh
            ? '以上内容仅供自我觉察与娱乐参考，不构成预测、医疗、法律或财务建议。'
            : 'For self-reflection and entertainment only — not a prediction, or medical, legal or financial advice.'}
        </p>
      </article>
    </main>
  )
}
