import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { LocaleLink } from '@/components/layout/LocaleLink'
import { getLocale } from '@/lib/locale-server'
import { yearlyReading } from '@/lib/content/temporal'
import { isValidSign, signName, ZODIAC_SIGNS } from '@/lib/astrology/signs'
import { currentLocale, SITE_URL } from '@/lib/seo-locale'
import { articleSchema, safeJsonLd } from '@/lib/seo/jsonld'

export const dynamic = 'force-dynamic'

export function generateStaticParams() {
  return ZODIAC_SIGNS.map((s) => ({ sign: s.key }))
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: { sign: string }
  searchParams: { year?: string }
}): Promise<Metadata> {
  if (!isValidSign(params.sign)) return {}
  const locale = await currentLocale()
  const zh = locale === 'zh'
  const year = Number(searchParams.year) || new Date().getFullYear()
  const name = signName(params.sign as never, locale)
  const title = zh
    ? `${year}年${name}年度运势`
    : `${year} ${name} Horoscope — Yearly Reading`
  const description = zh
    ? `${year}年${name}年度星运：爱情、事业、成长与好运全面解读。仅供娱乐与自我反思。`
    : `${year} yearly horoscope for ${name}: love, career, growth and luck. A gentle companion for self-reflection.`
  const canonical = `${SITE_URL}/${locale}/year/${params.sign}/${year}`
  const languages = { en: `${SITE_URL}/en/year/${params.sign}/${year}`, zh: `${SITE_URL}/zh/year/${params.sign}/${year}`, 'x-default': `${SITE_URL}/year/${params.sign}/${year}` }
  return {
    title, description,
    keywords: zh ? [`${year}年${name}运势`, name, '年度运势', '星座年运'] : [`${year} horoscope`, `${params.sign} horoscope`, 'yearly horoscope', 'love', 'career'],
    alternates: { canonical, languages },
    openGraph: { title, description, url: canonical, type: 'article' },
  }
}

export default async function YearPage({
  params,
  searchParams,
}: {
  params: { sign: string }
  searchParams: { year?: string }
}) {
  if (!isValidSign(params.sign)) notFound()
  const locale = await getLocale()
  const zh = locale === 'zh'
  const year = Number(searchParams.year) || new Date().getFullYear()
  const name = signName(params.sign as never, locale)
  const reading = yearlyReading(params.sign as never, year, locale)

  const jsonLd = {
    '@context': 'https://schema.org',
    ...articleSchema({
      headline: reading.headline,
      description: reading.sections.map((s) => s.body).join(' ').slice(0, 300),
      url: `${SITE_URL}/${locale}/year/${params.sign}/${year}`,
      locale,
      about: { '@type': 'Thing', name: `${name} yearly horoscope` },
    }),
  }

  return (
    <main className="min-h-screen bg-canvas pb-28">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }} />
      <div className="mx-auto max-w-2xl px-5 pt-10">
        <LocaleLink href="/" className="text-xs text-muted hover:text-brand-600">← {zh ? '首页' : 'Home'}</LocaleLink>

        <header className="dream-panel mt-6 px-6 py-8 text-center">
          <p className="sparkle text-2xl">✦</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-ink">{reading.headline}</h1>
          <p className="mt-2 text-sm text-accent-600">{reading.energy}</p>
        </header>

        <div className="mt-6 flex justify-center gap-2">
          {[year - 1, year, year + 1].map((y) => (
            <LocaleLink
              key={y}
              href={`/year/${params.sign}/${y}`}
              className={`rounded-full px-4 py-1.5 text-xs transition-colors ${
                y === year ? 'bg-brand-500 text-white' : 'bg-white text-muted hover:text-brand-600'
              }`}
            >
              {y}
            </LocaleLink>
          ))}
        </div>

        <div className="mt-6 space-y-4">
          {reading.sections.map((s, i) => (
            <section key={i} className="card-soft p-5">
              <h2 className="font-display text-xl text-ink">{s.label}</h2>
              <p className="mt-2 text-sm leading-7 text-ink/85">{s.body}</p>
            </section>
          ))}
        </div>

        <div className="dream-panel mt-6 p-5 text-center">
          <p className="font-display text-lg text-ink">{reading.lucky}</p>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3 text-sm">
          <LocaleLink href={`/horoscope?sign=${params.sign}`} className="text-brand-600 hover:underline">
            {zh ? '看今日运势' : 'Today’s reading'}
          </LocaleLink>
          <LocaleLink href={`/month/${params.sign}`} className="text-brand-600 hover:underline">
            {zh ? '本月运势' : 'Monthly reading'}
          </LocaleLink>
          <LocaleLink href={`/sign/${params.sign}`} className="text-brand-600 hover:underline">
            {zh ? '星座百科' : 'About this sign'}
          </LocaleLink>
        </div>

        <p className="mt-8 text-center text-xs leading-6 text-muted">
          {zh ? '仅供娱乐与自我反思，不构成预测或专业建议。' : 'For entertainment and self-reflection only — never a prediction.'}
        </p>
      </div>
    </main>
  )
}
