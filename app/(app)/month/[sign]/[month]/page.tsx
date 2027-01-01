import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { LocaleLink } from '@/components/layout/LocaleLink'
import { ReadingView } from '@/components/temporal/ReadingView'
import { getLocale } from '@/lib/locale-server'
import { monthlyReading } from '@/lib/content/temporal'
import { isValidSign, signName, ZODIAC_SIGNS } from '@/lib/astrology/signs'
import { currentLocale, SITE_URL } from '@/lib/seo-locale'
import { articleSchema } from '@/lib/seo/jsonld'

export const dynamic = 'force-dynamic'

const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const MONTHS_ZH = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月']

function parseMonth(raw: string): number | null {
  const m = Number(raw)
  return Number.isInteger(m) && m >= 1 && m <= 12 ? m : null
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
  const zh = locale === 'zh'
  const name = signName(params.sign, locale)
  const monthName = zh ? MONTHS_ZH[m - 1] : MONTHS_EN[m - 1]
  const title = zh
    ? `${monthName}${name}运势解读`
    : `${monthName} ${name} Horoscope — Love, Career & Luck`
  const description = zh
    ? `${monthName}${name}的月度星运：爱情、事业、财运与身心能量提示。仅供娱乐与自我反思。`
    : `${monthName} horoscope for ${name}: love, career, money and wellbeing vibes. A gentle monthly companion for self-reflection.`
  const url = `${SITE_URL}/${locale}/month/${params.sign}/${m}`
  const languages: Record<string, string> = { en: `${SITE_URL}/en/month/${params.sign}/${m}`, zh: `${SITE_URL}/zh/month/${params.sign}/${m}`, 'x-default': `${SITE_URL}/month/${params.sign}/${m}` }
  return {
    title,
    description,
    keywords: zh ? [`${m}月${name}运势`, name, '月度运势'] : [`${monthName.toLowerCase()} horoscope`, `${params.sign} horoscope`, 'monthly horoscope'],
    alternates: { canonical: url, languages },
    openGraph: { title, description, url, type: 'article', locale: zh ? 'zh_CN' : 'en_US' },
  }
}

export default async function CleanMonthPage({ params }: { params: { sign: string; month: string } }) {
  if (!isValidSign(params.sign)) notFound()
  const m = parseMonth(params.month)
  if (!m) notFound()
  const locale = await getLocale()
  const zh = locale === 'zh'
  const name = signName(params.sign, locale)
  const monthName = zh ? MONTHS_ZH[m - 1] : MONTHS_EN[m - 1]
  const reading = monthlyReading(params.sign, m - 1, locale)

  const jsonLd = {
    '@context': 'https://schema.org',
    ...articleSchema({
      headline: `${monthName} ${name} Horoscope`,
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
      switcher={MONTHS_EN.map((mn, i) => (
        <LocaleLink
          key={mn}
          href={`/month/${params.sign}/${i + 1}`}
          className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
            i + 1 === m ? 'bg-brand-500 text-white' : 'bg-white text-muted hover:text-brand-600'
          }`}
        >
          {zh ? `${i + 1}月` : mn.slice(0, 3)}
        </LocaleLink>
      ))}
      related={[
        { href: `/horoscope?sign=${params.sign}`, label: zh ? '看今日运势' : 'Today’s reading' },
        { href: `/year/${params.sign}`, label: zh ? '年度星运' : 'Yearly reading' },
        { href: `/sign/${params.sign}`, label: zh ? '星座百科' : 'About this sign' },
      ]}
    />
  )
}
