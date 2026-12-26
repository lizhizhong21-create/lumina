import type { Metadata } from 'next'
import { BottomNav } from '@/components/layout/BottomNav'
import { Footer } from '@/components/layout/Footer'
import { LocaleSwitcher } from '@/components/layout/LocaleSwitcher'
import TrackingInit from '@/components/TrackingInit'
import TrackingPing from '@/components/TrackingPing'
import { Analytics } from '@vercel/analytics/next'
import { isRTL, type Locale } from '@/lib/i18n'
import { currentLocale, hreflangAlternates, SITE_URL } from '@/lib/seo-locale'
import './globals.css'

const SITE_NAME = 'Gelstrix'

// 动态 metadata：为每种语言生成 hreflang + canonical，让 Google/AI 识别多语言版本。
export async function generateMetadata(): Promise<Metadata> {
  const alt = await hreflangAlternates()
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: `${SITE_NAME} — Your stars, gently explained`,
      template: `%s | ${SITE_NAME}`,
    },
    description:
      'Daily horoscopes, AI-crafted tarot readings and cosmic insights for quiet moments of self-reflection. A companion, never a prediction.',
    applicationName: SITE_NAME,
    keywords: [
      'daily horoscope', 'astro', 'tarot reading', 'birth chart', 'compatibility',
      'zodiac signs', 'AI horoscope', 'self reflection',
    ],
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      url: SITE_URL,
      locale: 'en_US',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${SITE_NAME} — Your stars, gently explained`,
      description: 'Daily horoscopes and AI tarot for quiet moments of self-reflection.',
    },
    alternates: {
      canonical: alt.canonical,
      languages: alt.languages,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
    },
  }
}

// 全站结构化数据：WebSite + Organization，帮助搜索引擎理解站点。
const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      description: 'Daily horoscopes and AI-crafted tarot readings.',
      publisher: { '@id': `${SITE_URL}/#organization` },
      inLanguage: 'en',
    },
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/icon.svg`,
      },
    },
  ],
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // 语言来自 middleware 注入的 header（优先于 cookie，避免异步时序问题）
  const locale: Locale = await currentLocale()
  const dir = isRTL(locale) ? 'rtl' : 'ltr'

  return (
    <html lang={locale} dir={dir}>
      <body>
        <TrackingInit />
        <TrackingPing />
        <Analytics />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <header className="sticky top-0 z-40 border-b border-brand-100 bg-canvas/90 backdrop-blur">
          <div className="mx-auto flex max-w-2xl items-center justify-between px-5 py-3">
            <a href="/" className="font-display text-xl text-ink">✦ Gelstrix</a>
            <LocaleSwitcher />
          </div>
        </header>
        {children}
        <Footer />
        <BottomNav />
      </body>
    </html>
  )
}
