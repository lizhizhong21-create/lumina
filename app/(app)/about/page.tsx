import type { Metadata } from 'next'
import { LocaleLink } from '@/components/layout/LocaleLink'
import { getLocale } from '@/lib/locale-server'
import { aboutCopy } from '@/lib/content/about'
import { SITE_URL } from '@/lib/seo-locale'
import MasterGuide from '@/components/brand/MasterGuide'

export const dynamic = 'force-dynamic'

import { pageMetadata } from '@/lib/content/seo-meta'

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('about')
}

export default async function AboutPage() {
  const locale = await getLocale()
  const copy = aboutCopy(locale)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    '@id': `${SITE_URL}/about#about`,
    inLanguage: locale,
    name: copy.title,
    description: copy.lead,
    about: { '@id': `${SITE_URL}/#organization` },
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
        <p className="mt-3 font-display text-xl italic leading-8 text-brand-600">
          {copy.lead}
        </p>

        <section className="mt-10">
          <h2 className="font-display text-2xl text-ink">{copy.storyTitle}</h2>
          <div className="mt-4 space-y-4 text-sm leading-7 text-ink/85">
            {copy.story.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <h2 className="font-display text-2xl text-ink">{copy.beliefTitle}</h2>
          <div className="mt-4 space-y-3">
            {copy.values.map((v, i) => (
              <div key={i} className="rounded-2xl border border-brand-100 bg-white/70 p-5">
                <h3 className="font-display text-lg text-ink">{v.title}</h3>
                <p className="mt-2 text-sm leading-7 text-ink/80">{v.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-10 rounded-2xl bg-brand-50 p-6">
          <h2 className="font-display text-xl text-ink">{copy.promiseTitle}</h2>
          <p className="mt-2 text-sm leading-7 text-ink/80">{copy.promise}</p>
        </section>

        <section className="mt-10 border-t border-brand-100 pt-6">
          <h2 className="font-display text-xl text-ink">{copy.contactTitle}</h2>
          <p className="mt-2 text-sm leading-7 text-muted">{copy.contact}</p>
          <LocaleLink href="/support" className="btn-ghost mt-4">
            {locale === 'zh' ? '联系客服 →' : 'Contact support →'}
          </LocaleLink>
        </section>
      </div>

      <MasterGuide locale={locale} />
    </main>
  )
}
