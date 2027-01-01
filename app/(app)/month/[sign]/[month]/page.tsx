import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { LocaleLink } from '@/components/layout/LocaleLink'
import { ReadingView } from '@/components/temporal/ReadingView'
import { getLocale } from '@/lib/locale-server'
import { monthlyReading, monthlyMeta, monthName } from '@/lib/content/temporal'
import { isValidSign, signName, ZODIAC_SIGNS } from '@/lib/astrology/signs'
import { currentLocale, SITE_URL } from '@/lib/seo-locale'
import { articleSchema } from '@/lib/seo/jsonld'
import { OG_LOCALE } from '@/lib/content/seo-meta'
import { LEAN_LOCALES } from '@/lib/i18n'

export const dynamic = 'force-dynamic'

function parseMonth(raw: string): number | null {
  const m = Number(raw)
  return Number.isInteger(m) && m >= 1 && m <= 12 ? m : null
}

// 页面内相关链接文案（与正文同语言，避免导航出现英文）
const RELATED: Record<string, { today: string; yearly: string; sign: string }> = {
  en: { today: 'Today’s reading', yearly: 'Yearly reading', sign: 'About this sign' },
  zh: { today: '看今日运势', yearly: '年度星运', sign: '星座百科' },
  id: { today: 'Bacaan hari ini', yearly: 'Bacaan tahunan', sign: 'Tentang zodiak ini' },
  ms: { today: 'Bacaan hari ini', yearly: 'Bacaan tahunan', sign: 'Mengenai zodiak ini' },
  ar: { today: 'قراءة اليوم', yearly: 'القراءة السنوية', sign: 'عن هذا البرج' },
  sw: { today: 'Usomaji wa leo', yearly: 'Usomaji wa mwaka', sign: 'Kuhusu zodiaki hii' },
}

export function generateStaticParams() {
  return ZODIAC_SIGNS.flatMap((s) =>
    Array.from({ length: 12 }, (_, i) => ({ sign: s.key, month: String(i + 1) }))
  )
}

export async function generateMetadata({ params }: { params: { sign: string; month: string } }): Promise<Metadata> {
  if (!isValidSign(params.sign)) return {}
  const m = parseMonth(params.month)
  if (!m) return {}
  const locale = await currentLocale()
  const { title, description } = monthlyMeta(params.sign, m - 1, locale)
  const url = `${SITE_URL}/${locale}/month/${params.sign}/${m}`
  const languages: Record<string, string> = {}
  for (const loc of LEAN_LOCALES) languages[loc] = `${SITE_URL}/${loc}/month/${params.sign}/${m}`
  languages['x-default'] = `${SITE_URL}/month/${params.sign}/${m}`
  return {
    title,
    description,
    keywords: [title, `${params.sign} horoscope`, 'monthly horoscope'],
    alternates: { canonical: url, languages },
    openGraph: { title, description, url, type: 'article', locale: OG_LOCALE[locale] || 'en_US' },
  }
}

export default async function CleanMonthPage({ params }: { params: { sign: string; month: string } }) {
  if (!isValidSign(params.sign)) notFound()
  const m = parseMonth(params.month)
  if (!m) notFound()
  const locale = await getLocale()
  const name = signName(params.sign, locale)
  const mName = monthName(m - 1, locale)
  const reading = monthlyReading(params.sign, m - 1, locale)
  const rel = RELATED[locale] || RELATED.en

  const jsonLd = {
    '@context': 'https://schema.org',
    ...articleSchema({
      headline: `${mName} · ${name}`,
      description: reading.sections.map((s) => s.body).join(' ').slice(0, 300),
      url: `${SITE_URL}/${locale}/month/${params.sign}/${m}`,
      locale,
      about: { '@type': 'Thing', name: `${name} monthly horoscope` },
    }),
  }

  return (
    <ReadingView
      reading={reading}
      locale={locale}
      jsonLd={jsonLd}
      switcher={Array.from({ length: 12 }, (_, i) => (
        <LocaleLink
          key={i}
          href={`/month/${params.sign}/${i + 1}`}
          className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
            i + 1 === m ? 'bg-brand-500 text-white' : 'bg-white text-muted hover:text-brand-600'
          }`}
        >
          {locale === 'zh' ? `${i + 1}月` : monthName(i, locale).slice(0, 3)}
        </LocaleLink>
      ))}
      related={[
        { href: `/horoscope?sign=${params.sign}`, label: rel.today },
        { href: `/year/${params.sign}`, label: rel.yearly },
        { href: `/sign/${params.sign}`, label: rel.sign },
      ]}
    />
  )
}
