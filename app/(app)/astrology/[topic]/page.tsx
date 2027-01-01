import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { LocaleLink } from '@/components/layout/LocaleLink'
import ShareButtons from '@/components/ShareButtons'
import { getLocale } from '@/lib/locale-server'
import { CORE_TOPICS, getCoreTopic } from '@/lib/content/astrology-core'
import { hreflangAlternates, currentLocale, SITE_URL } from '@/lib/seo-locale'
import { articleSchema, safeJsonLd } from '@/lib/seo/jsonld'

export const dynamic = 'force-dynamic'

export function generateStaticParams() {
  return CORE_TOPICS.map((t) => ({ topic: t.slug }))
}

export async function generateMetadata({ params }: { params: { topic: string } }): Promise<Metadata> {
  const topic = getCoreTopic(params.topic)
  if (!topic) return {}
  const locale = await currentLocale()
  const zh = locale === 'zh'
  const title = zh ? topic.title : topic.titleEn
  const description = zh ? topic.intro : topic.introEn
  const alt = await hreflangAlternates()
  const url = `${SITE_URL}/${locale}/astrology/${topic.slug}`
  return {
    title,
    description,
    keywords: zh
      ? ['占星', topic.title, '占星基础', '本命盘', '星座', '自我反思']
      : ['astrology', topic.titleEn, 'astrology basics', 'birth chart', 'zodiac', 'self-reflection'],
    alternates: { canonical: url, languages: alt.languages },
    openGraph: { title, description, url, type: 'article', locale },
  }
}

function topicJsonLd(slug: string, locale: string) {
  const topic = getCoreTopic(slug)
  if (!topic) return null
  const zh = locale === 'zh'
  return {
    '@context': 'https://schema.org',
    ...articleSchema({
      headline: zh ? topic.title : topic.titleEn,
      description: zh ? topic.intro : topic.introEn,
      url: `${SITE_URL}/${locale}/astrology/${topic.slug}`,
      locale,
      about: { '@type': 'Thing', name: zh ? topic.title : topic.titleEn },
    }),
  }
}

export default async function AstrologyTopicPage({ params }: { params: { topic: string } }) {
  const topic = getCoreTopic(params.topic)
  if (!topic) notFound()
  const locale = await getLocale()
  const zh = locale === 'zh'

  return (
    <main className="min-h-screen bg-canvas pb-28">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(topicJsonLd(params.topic, locale)) }}
      />
      <article className="mx-auto max-w-3xl px-5 pt-12">
        <LocaleLink href="/astrology" className="text-sm text-brand-600 hover:underline">
          ← {zh ? '占星入门' : 'Astrology basics'}
        </LocaleLink>

        <p className="mt-8 font-mono text-xs uppercase tracking-[0.3em] text-brand-600">
          {zh ? topic.eyebrow : topic.eyebrowEn}
        </p>
        <h1 className="mt-3 font-display text-3xl font-semibold leading-tight text-ink md:text-4xl">
          {zh ? topic.title : topic.titleEn}
        </h1>
        <p className="mt-5 text-base leading-8 text-muted">{zh ? topic.intro : topic.introEn}</p>

        <div className="mt-10 space-y-4">
          {topic.items.map((item, i) => (
            <div key={i} className="card-soft flex gap-4 p-5">
              <div className="flex w-16 shrink-0 flex-col items-center justify-center border-r border-brand-100 pr-4">
                <span className="font-display text-2xl text-brand-500">{item.symbol}</span>
              </div>
              <div>
                <h2 className="font-display text-lg text-ink">{zh ? item.name : item.nameEn}</h2>
                <p className="mt-1 text-sm leading-7 text-ink/80">{zh ? item.body : item.bodyEn}</p>
              </div>
            </div>
          ))}
        </div>

        {/* 东方视角点缀：不改变占星内核 */}
        <div className="mt-8 rounded-card border border-accent-500/20 bg-accent-500/5 p-5">
          <p className="mb-2 font-mono text-xs uppercase tracking-widest text-accent-600">
            ✧ {zh ? '东方视角' : 'An Eastern lens'}
          </p>
          <p className="text-sm leading-7 text-ink/80">{zh ? topic.easternNote : topic.easternNoteEn}</p>
        </div>

        <div className="mt-10 flex flex-wrap gap-3 border-t border-brand-100 pt-6">
          <LocaleLink href="/horoscope" className="btn-gradient">{zh ? '看看我的今日运势 ✦' : 'Explore your daily guide ✦'}</LocaleLink>
          <LocaleLink href="/astrology" className="rounded-full border border-brand-200 px-6 py-3 text-sm text-brand-700 hover:bg-brand-50">
            {zh ? '返回占星入门' : 'Back to astrology basics'}
          </LocaleLink>
        </div>

        <ShareButtons locale={locale} title={`${zh ? topic.title : topic.titleEn} ✦ Gelstrix`} />

        <p className="mt-6 text-center text-xs leading-relaxed text-muted">
          {zh
            ? '本内容仅供娱乐与自我反思，不构成预测或专业建议。'
            : 'For entertainment and self-reflection only—never prediction or professional advice.'}
        </p>
      </article>
    </main>
  )
}
