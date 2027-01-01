import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { LocaleLink } from '@/components/layout/LocaleLink'
import ShareButtons from '@/components/ShareButtons'
import { getLocale } from '@/lib/locale-server'
import { getSignGuide, SIGN_GUIDES } from '@/lib/content/sign-guides'
import { signName, isValidSign } from '@/lib/astrology/signs'
import { hreflangAlternates, currentLocale, SITE_URL } from '@/lib/seo-locale'
import { articleSchema, safeJsonLd } from '@/lib/seo/jsonld'

export const dynamic = 'force-dynamic'

export function generateStaticParams() {
  return Object.keys(SIGN_GUIDES).map((sign) => ({ sign }))
}

// 星座百科页：围绕「星座 + 性格/爱情/事业/健康/转运」内容词做 SEO/GEO。
export async function generateMetadata({ params }: { params: { sign: string } }): Promise<Metadata> {
  const guide = getSignGuide(params.sign)
  if (!guide) return {}
  const locale = await currentLocale()
  const zh = locale === 'zh'
  const name = signName(params.sign as never, locale) || guide.key
  const title = zh
    ? `${name}：性格、爱情、事业与转运解读`
    : `${name} — Personality, Love, Career & Luck`
  const description = zh
    ? `${name}的完整指南：了解${name}的性格特质、爱情观、事业方向、身心平衡与转运小建议。内容仅供娱乐与自我反思。`
    : `A gentle guide to ${name}: personality traits, love style, career strengths, wellbeing and simple ideas for good fortune. For entertainment and self-reflection.`
  const alt = await hreflangAlternates()
  const url = `${SITE_URL}/${locale}/sign/${guide.key}`
  return {
    title,
    description,
    keywords: zh
      ? [name, '星座运势', '性格解读', '爱情运势', '事业运势', '转运']
      : [name, 'horoscope', 'zodiac sign', 'personality', 'love', 'career', 'luck'],
    alternates: { canonical: alt.canonical, languages: alt.languages },
    openGraph: { title, description, url, type: 'article' },
  }
}

function signJsonLd(sign: string, locale: string) {
  const guide = getSignGuide(sign)
  if (!guide) return null
  const name = signName(sign as never, locale) || guide.key
  const zh = locale === 'zh'
  const title = zh
    ? `${name}：性格、爱情、事业与转运解读`
    : `${name} — Personality, Love, Career & Luck`
  const description = zh
    ? `${name}的完整指南：了解${name}的性格特质、爱情观、事业方向、身心平衡与转运小建议。内容仅供娱乐与自我反思。`
    : `A gentle guide to ${name}: personality traits, love style, career strengths, wellbeing and simple ideas for good fortune. For entertainment and self-reflection.`
  return {
    '@context': 'https://schema.org',
    ...articleSchema({
      headline: title,
      description,
      url: `${SITE_URL}/${locale}/sign/${guide.key}`,
      locale,
      about: { '@type': 'Thing', name: `${name} (zodiac sign)` },
    }),
  }
}

const ELEMENT_LABEL: Record<string, { en: string; zh: string }> = {
  fire: { en: 'Fire', zh: '火象' },
  earth: { en: 'Earth', zh: '土象' },
  air: { en: 'Air', zh: '风象' },
  water: { en: 'Water', zh: '水象' },
}

export default async function SignPage({ params }: { params: { sign: string } }) {
  if (!isValidSign(params.sign)) notFound()
  const guide = getSignGuide(params.sign)
  if (!guide) notFound()

  const locale = await getLocale()
  const zh = locale === 'zh'
  const name = signName(params.sign as never, locale) || guide.key
  const c = zh ? guide.zh : guide.en
  const element = ELEMENT_LABEL[guide.element]?.[zh ? 'zh' : 'en'] || guide.element

  const sections = [
    { key: 'overview', label: zh ? '性格特质' : 'Personality', text: c.overview },
    { key: 'love', label: zh ? '爱情与关系' : 'Love & relationships', text: c.love },
    { key: 'career', label: zh ? '事业与工作' : 'Career & work', text: c.career },
    { key: 'wellness', label: zh ? '身心平衡' : 'Wellbeing', text: c.wellness },
    { key: 'luck', label: zh ? '转运与好运' : 'Luck & good fortune', text: c.luck },
  ]

  return (
    <main className="min-h-screen bg-canvas pb-28">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(signJsonLd(params.sign, locale)) }}
      />
      <div className="mx-auto max-w-2xl px-5 pt-10">
        <LocaleLink href="/" className="text-xs text-muted hover:text-brand-600">
          ← {zh ? '首页' : 'Home'}
        </LocaleLink>

        <header className="mt-6 flex items-center gap-5">
          <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-accent-500 text-5xl text-white shadow-soft">
            {guide.symbol}
          </span>
          <div>
            <h1 className="font-display text-4xl font-semibold text-ink">{name}</h1>
            <p className="mt-1 font-mono text-xs tracking-wider text-brand-500">
              {guide.dateRange}
            </p>
          </div>
        </header>

        <div className="mt-6 flex flex-wrap gap-2">
          <span className="rounded-full bg-brand-50 px-3 py-1 text-xs text-brand-700">
            {zh ? '元素' : 'Element'}: {element}
          </span>
          <span className="rounded-full bg-brand-50 px-3 py-1 text-xs text-brand-700">
            {zh ? '守护星' : 'Ruling planet'}: {guide.planet}
          </span>
          {c.traits.map((t, i) => (
            <span key={i} className="rounded-full border border-brand-100 px-3 py-1 text-xs text-muted">
              {t}
            </span>
          ))}
        </div>

        <div className="mt-10 space-y-8">
          {sections.map((s) => (
            <section key={s.key}>
              <h2 className="font-display text-2xl text-ink">{s.label}</h2>
              <p className="mt-3 text-sm leading-7 text-ink/85">{s.text}</p>
            </section>
          ))}
        </div>

        <div className="mt-10 rounded-2xl bg-brand-50 p-6">
          <p className="text-sm leading-7 text-ink/80">
            {zh
              ? '想看今天的具体运势？'
              : 'Curious about today’s reading?'}
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            <LocaleLink
              href={`/horoscope?sign=${guide.key}`}
              className="rounded-xl bg-brand-600 px-4 py-2 text-sm text-white hover:bg-brand-700"
            >
              {zh ? '查看今日运势' : 'See today’s horoscope'}
            </LocaleLink>
            <LocaleLink
              href="/compatibility"
              className="rounded-xl border border-brand-200 px-4 py-2 text-sm text-brand-700 hover:bg-white"
            >
              {zh ? '星座配对' : 'Check compatibility'}
            </LocaleLink>
            <LocaleLink
              href="/reports"
              className="rounded-xl border border-brand-200 px-4 py-2 text-sm text-brand-700 hover:bg-white"
            >
              {zh ? '深度报告' : 'Explore reports'}
            </LocaleLink>
          </div>
        </div>

        <ShareButtons locale={locale} title={`${name} — personality, love & luck ✦ Gelstrix`} />

        <p className="mt-6 text-center text-xs leading-6 text-muted">
          {zh
            ? '以上内容仅供娱乐与自我反思，不构成预测或专业建议。'
            : 'For entertainment and self-reflection only — never a prediction or professional advice.'}
        </p>
      </div>
    </main>
  )
}
