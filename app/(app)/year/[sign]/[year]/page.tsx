import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { LocaleLink } from '@/components/layout/LocaleLink'
import { ReadingView } from '@/components/temporal/ReadingView'
import { getLocale } from '@/lib/locale-server'
import { yearlyReading } from '@/lib/content/temporal'
import { isValidSign, signName, ZODIAC_SIGNS } from '@/lib/astrology/signs'
import { currentLocale, SITE_URL } from '@/lib/seo-locale'
import { articleSchema } from '@/lib/seo/jsonld'

export const dynamic = 'force-dynamic'

const YEARS = [2026, 2027]

export function generateStaticParams() {
  return ZODIAC_SIGNS.flatMap((s) => YEARS.map((y) => ({ sign: s.key, year: String(y) })))
}

function parseYear(raw: string): number | null {
  const y = Number(raw)
  return Number.isInteger(y) && y >= 2020 && y <= 2035 ? y : null
}

export async function generateMetadata({ params }: { params: { sign: string; year: string } }): Promise<Metadata> {
  if (!isValidSign(params.sign)) return {}
  const year = parseYear(params.year)
  if (!year) return {}
  const locale = await currentLocale()
  const zh = locale === 'zh'
  const name = signName(params.sign, locale)
  const title = zh
    ? `${year}年${name}年度运势`
    : `${year} ${name} Horoscope — Yearly Reading`
  const description = zh
    ? `${year}年${name}年度星运：爱情、事业、成长与好运全面解读。仅供娱乐与自我反思。`
    : `${year} yearly horoscope for ${name}: love, career, growth and luck. A gentle companion for self-reflection.`
  const url = `${SITE_URL}/${locale}/year/${params.sign}/${year}`
  const languages = { en: `${SITE_URL}/en/year/${params.sign}/${year}`, zh: `${SITE_URL}/zh/year/${params.sign}/${year}`, 'x-default': `${SITE_URL}/year/${params.sign}/${year}` }
  return {
    title, description,
    keywords: zh ? [`${year}年${name}运势`, name, '年度运势'] : [`${year} horoscope`, `${params.sign} horoscope`, 'yearly horoscope'],
    alternates: { canonical: url, languages },
    openGraph: { title, description, url, type: 'article', locale: zh ? 'zh_CN' : 'en_US' },
  }
}

export default async function CleanYearPage({ params }: { params: { sign: string; year: string } }) {
  if (!isValidSign(params.sign)) notFound()
  const year = parseYear(params.year)
  if (!year) notFound()
  const locale = await getLocale()
  const zh = locale === 'zh'
  const name = signName(params.sign, locale)
  const reading = yearlyReading(params.sign, year, locale)

  const jsonLd = {
    '@context': 'https://schema.org',
    ...articleSchema({
      headline: `${year} ${name} Horoscope`,
      description: reading.sections.map((s) => s.body).join(' ').slice(0, 300),
      url: `${SITE_URL}/${locale}/year/${params.sign}/${year}`,
      locale,
      about: { '@type': 'Thing', name: `${name} yearly horoscope` },
    }),
  }

  return (
    <ReadingView
      reading={reading}
      locale={locale}
      jsonLd={jsonLd}
      switcher={[year - 1, year, year + 1].map((y) => (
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
      related={[
        { href: `/horoscope?sign=${params.sign}`, label: zh ? '看今日运势' : 'Today’s reading' },
        { href: `/month/${params.sign}`, label: zh ? '本月运势' : 'Monthly reading' },
        { href: `/sign/${params.sign}`, label: zh ? '星座百科' : 'About this sign' },
      ]}
    />
  )
}
