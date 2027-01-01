import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { LocaleLink } from '@/components/layout/LocaleLink'
import { ReadingView } from '@/components/temporal/ReadingView'
import { getLocale } from '@/lib/locale-server'
import { yearlyReading, yearlyMeta } from '@/lib/content/temporal'
import { isValidSign, signName, ZODIAC_SIGNS } from '@/lib/astrology/signs'
import { currentLocale, SITE_URL } from '@/lib/seo-locale'
import { articleSchema } from '@/lib/seo/jsonld'
import { OG_LOCALE } from '@/lib/content/seo-meta'
import { LEAN_LOCALES } from '@/lib/i18n'

// 页面内相关链接文案（与正文同语言，避免导航出现英文）
const RELATED: Record<string, { today: string; monthly: string; sign: string }> = {
  en: { today: 'Today’s reading', monthly: 'Monthly reading', sign: 'About this sign' },
  zh: { today: '看今日运势', monthly: '月度星运', sign: '星座百科' },
  id: { today: 'Bacaan hari ini', monthly: 'Bacaan bulanan', sign: 'Tentang zodiak ini' },
  ms: { today: 'Bacaan hari ini', monthly: 'Bacaan bulanan', sign: 'Mengenai zodiak ini' },
  ar: { today: 'قراءة اليوم', monthly: 'القراءة الشهرية', sign: 'عن هذا البرج' },
  sw: { today: 'Usomaji wa leo', monthly: 'Usomaji wa mwezi', sign: 'Kuhusu zodiaki hii' },
}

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
  const { title, description } = yearlyMeta(params.sign, year, locale)
  const url = `${SITE_URL}/${locale}/year/${params.sign}/${year}`
  const languages: Record<string, string> = {}
  for (const loc of LEAN_LOCALES) languages[loc] = `${SITE_URL}/${loc}/year/${params.sign}/${year}`
  languages['x-default'] = `${SITE_URL}/year/${params.sign}/${year}`
  return {
    title, description,
    keywords: [title, `${params.sign} horoscope`, 'yearly horoscope'],
    alternates: { canonical: url, languages },
    openGraph: { title, description, url, type: 'article', locale: OG_LOCALE[locale] || 'en_US' },
  }
}

export default async function CleanYearPage({ params }: { params: { sign: string; year: string } }) {
  if (!isValidSign(params.sign)) notFound()
  const year = parseYear(params.year)
  if (!year) notFound()
  const locale = await getLocale()
  const name = signName(params.sign, locale)
  const reading = yearlyReading(params.sign, year, locale)
  const rel = RELATED[locale] || RELATED.en

  const jsonLd = {
    '@context': 'https://schema.org',
    ...articleSchema({
      headline: `${year} · ${name}`,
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
        { href: `/horoscope?sign=${params.sign}`, label: rel.today },
        { href: `/month/${params.sign}`, label: rel.monthly },
        { href: `/sign/${params.sign}`, label: rel.sign },
      ]}
    />
  )
}
