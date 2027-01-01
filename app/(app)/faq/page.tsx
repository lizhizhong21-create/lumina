import type { Metadata } from 'next'
import { LocaleLink } from '@/components/layout/LocaleLink'
import { getLocale } from '@/lib/locale-server'
import { faqCopy } from '@/lib/content/faq'
import { SITE_URL } from '@/lib/seo-locale'

export const dynamic = 'force-dynamic'

import { pageMetadata } from '@/lib/content/seo-meta'

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('faq')
}

export default async function FaqPage() {
  const locale = await getLocale()
  const copy = faqCopy(locale)

  // FAQPage 结构化数据：让 Google 富摘要与 AI 引擎更容易抓取并引用问答。
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${SITE_URL}/faq#faq`,
    inLanguage: locale,
    mainEntity: copy.items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  }

  return (
    <main className="min-h-screen bg-canvas pb-28">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="mx-auto max-w-2xl px-5 pt-10">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-brand-500">
          {copy.eyebrow}
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold text-ink">{copy.title}</h1>
        <p className="mt-3 text-sm leading-7 text-muted">{copy.intro}</p>

        <div className="mt-8 space-y-3">
          {copy.items.map((item, i) => (
            <details
              key={i}
              className="group rounded-2xl border border-brand-100 bg-white/70 p-5 open:bg-white"
            >
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-display text-lg text-ink marker:hidden">
                <span>{item.q}</span>
                <span className="shrink-0 text-brand-500 transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm leading-7 text-ink/80">{item.a}</p>
            </details>
          ))}
        </div>

        <div className="mt-10 rounded-2xl bg-brand-50 p-6 text-center">
          <p className="font-display text-xl text-ink">{copy.stillCurious}</p>
          <p className="mt-2 text-sm leading-7 text-muted">{copy.contactUs}</p>
          <LocaleLink href="/support" className="btn-gradient mt-4">
            {locale === 'zh' ? '联系客服 →' : 'Contact support →'}
          </LocaleLink>
        </div>
      </div>
    </main>
  )
}
