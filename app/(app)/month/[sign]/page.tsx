import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { LocaleLink } from '@/components/layout/LocaleLink'
import { getLocale } from '@/lib/locale-server'
import { monthlyReading } from '@/lib/content/temporal'
import { isValidSign, signName, ZODIAC_SIGNS } from '@/lib/astrology/signs'
import { currentLocale, SITE_URL } from '@/lib/seo-locale'
import { articleSchema, safeJsonLd } from '@/lib/seo/jsonld'

export const dynamic = 'force-dynamic'

const MONTHS_EN = ['January','February','March','April','May','June','July','August','September','October','November','December']
const MONTHS_ZH = ['一月','二月','三月','四月','五月','六月','七月','八月','九月','十月','十一月','十二月']

export function generateStaticParams() {
  return ZODIAC_SIGNS.map((s) => ({ sign: s.key }))
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: { sign: string }
  searchParams: { month?: string }
}): Promise<Metadata> {
  if (!isValidSign(params.sign)) return {}
  const locale = await currentLocale()
  const zh = locale === 'zh'
  const m = Math.max(1, Math.min(12, Number(searchParams.month) || new Date().getMonth() + 1))
  const name = signName(params.sign as never, locale)
  const monthName = zh ? MONTHS_ZH[m - 1] : MONTHS_EN[m - 1]
  const title = zh
    ? `${m}月${name}运势解读`
    : `${monthName} ${name} Horoscope — Love, Career & Luck`
  const description = zh
    ? `${monthName}${name}的月度星运：爱情、事业、财运与身心能量提示。仅供娱乐与自我反思。`
    : `${monthName} horoscope for ${name}: love, career, money and wellbeing vibes. A gentle monthly companion for self-reflection.`
  // 规范 URL 指向对应的干净月份路径，避免 ?month= 与 /month/[sign]/[month] 双份重复内容
  const canonical = `${SITE_URL}/${locale}/month/${params.sign}/${m}`
  const languages = { en: `${SITE_URL}/en/month/${params.sign}/${m}`, zh: `${SITE_URL}/zh/month/${params.sign}/${m}`, 'x-default': `${SITE_URL}/month/${params.sign}/${m}` }
  return {
    title, description,
    keywords: zh ? [`${m}月${name}运势`, name, '月度运势', '爱情运势', '事业运势'] : [`${monthName.toLowerCase()} horoscope`, `${params.sign} horoscope`, 'monthly horoscope', 'love', 'career'],
    alternates: { canonical, languages },
    openGraph: { title, description, url: canonical, type: 'article' },
  }
}

export default async function MonthPage({
  params,
  searchParams,
}: {
  params: { sign: string }
  searchParams: { month?: string }
}) {
  if (!isValidSign(params.sign)) notFound()
  const locale = await getLocale()
  const zh = locale === 'zh'
  const nowMonth = new Date().getMonth() + 1
  const month = Math.max(1, Math.min(12, Number(searchParams.month) || nowMonth))
  const name = signName(params.sign as never, locale)
  const reading = monthlyReading(params.sign as never, month - 1, locale)
  const monthName = zh ? MONTHS_ZH[month - 1] : MONTHS_EN[month - 1]

  const jsonLd = {
    '@context': 'https://schema.org',
    ...articleSchema({
      headline: reading.headline,
      description: reading.sections.map((s) => s.body).join(' ').slice(0, 300),
      url: `${SITE_URL}/${locale}/month/${params.sign}/${month}`,
      locale,
      about: { '@type': 'Thing', name: `${name} monthly horoscope` },
    }),
  }

  return (
    <main className="min-h-screen bg-canvas pb-28">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }} />
      <div className="mx-auto max-w-2xl px-5 pt-10">
        <LocaleLink href="/" className="text-xs text-muted hover:text-brand-600">← {zh ? '首页' : 'Home'}</LocaleLink>

        <header className="dream-panel mt-6 px-6 py-8 text-center">
          <p className="sparkle text-2xl">✧</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-ink">{reading.headline}</h1>
          <p className="mt-2 text-sm text-accent-600">{reading.energy}</p>
        </header>

        {/* 月份切换 */}
        <div className="mt-6 flex flex-wrap gap-2">
          {MONTHS_EN.map((mn, i) => (
            <LocaleLink
              key={mn}
              href={`/month/${params.sign}/${i + 1}`}
              className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
                i + 1 === month ? 'bg-brand-500 text-white' : 'bg-white text-muted hover:text-brand-600'
              }`}
            >
              {zh ? `${i + 1}月` : mn.slice(0, 3)}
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
          <LocaleLink href={`/year/${params.sign}`} className="text-brand-600 hover:underline">
            {zh ? '年度星运' : 'Yearly reading'}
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
