// 统一 JSON-LD 构造器：满足 schema.org Article 必填字段（datePublished / author / image），
// 并保证所有页面以 <script type="application/ld+json"> 正确输出（不能用 Metadata.other，
// 后者会被 Next.js 渲染成 <meta name="application/ld+json">，搜索引擎不识别）。
import { SITE_URL } from '@/lib/seo-locale'

export const AUTHOR_ASTRA = {
  '@type': 'Organization',
  name: 'Astra · Gelstrix',
  url: `${SITE_URL}/#astra`,
}

export const DEFAULT_IMAGE = `${SITE_URL}/opengraph-image`

export function articleSchema({
  headline,
  description,
  url,
  locale,
  datePublished,
  dateModified,
  about,
}: {
  headline: string
  description: string
  url: string
  locale: string
  datePublished?: string
  dateModified?: string
  about?: Record<string, unknown> | Array<Record<string, unknown>>
}) {
  const now = new Date().toISOString()
  return {
    '@type': 'Article',
    headline: headline.slice(0, 110),
    description: description.slice(0, 300),
    url,
    mainEntityOfPage: url,
    inLanguage: locale,
    datePublished: datePublished || now,
    dateModified: dateModified || datePublished || now,
    author: AUTHOR_ASTRA,
    publisher: { '@id': `${SITE_URL}/#organization` },
    image: DEFAULT_IMAGE,
    ...(about ? { about } : {}),
  }
}

export function faqSchema(items: Array<{ q: string; a: string }>) {
  return {
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  }
}

/** 订阅套餐结构化数据：让搜索引擎/AI 平台准确读取价格与试用条款（以 USD 结算） */
export function subscriptionOfferSchema() {
  const url = `${SITE_URL}/pricing`
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: 'Gelstrix Pro',
    description: 'AI astrology subscription by Astra: all six daily horoscope dimensions across 12 signs, daily AI tarot, and all 12 in-depth AI reports.',
    url,
    brand: { '@type': 'Brand', name: 'Gelstrix' },
    offers: [
      { '@type': 'Offer', name: '7-day trial', price: '1.00', priceCurrency: 'USD', url, availability: 'https://schema.org/InStock' },
      { '@type': 'Offer', name: 'Monthly Pro', price: '9.99', priceCurrency: 'USD', url, availability: 'https://schema.org/InStock' },
      { '@type': 'Offer', name: 'Yearly Pro', price: '79.99', priceCurrency: 'USD', url, availability: 'https://schema.org/InStock' },
    ],
  }
}

/** 供页面组件内联输出：避免 XSS 闭合标签，同时保持合法 JSON-LD */
export function safeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c')
}
