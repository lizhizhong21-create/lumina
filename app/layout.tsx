import type { Metadata } from 'next'
import { Cormorant_Garamond, Inter, JetBrains_Mono } from 'next/font/google'
import { cookies } from 'next/headers'
import { BottomNav } from '@/components/layout/BottomNav'
import { Footer } from '@/components/layout/Footer'
import { LocaleLink } from '@/components/layout/LocaleLink'
import { LocaleSwitcher } from '@/components/layout/LocaleSwitcher'
import TrackingInit from '@/components/TrackingInit'
import TrackingPing from '@/components/TrackingPing'
import { Analytics } from '@vercel/analytics/next'
import { isRTL, type Locale } from '@/lib/i18n'
import { currentLocale, hreflangAlternates, SITE_URL } from '@/lib/seo-locale'
import { LEGAL_ENTITY_NAME } from '@/lib/content/legal'
import { navLabels } from '@/lib/content/ui'
import './globals.css'

const SITE_NAME = 'Gelstrix'

// 字体在构建时自托管到本站（next/font），零第三方请求：
// - 中国大陆：fonts.googleapis.com 被墙，原 @import 会让整页卡住
// - 印尼 / 埃及 / 伊朗等新兴市场：Google CDN 延迟高且不稳定
// - 低端机 + 3G/4G 流量：@import 是渲染阻塞资源，首屏白屏数秒
// display: 'swap' 保证字体下载期间先用系统字体渲染文字，不出现不可见文本。
const fontDisplay = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
})
const fontSans = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
})
const fontMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
})

// 动态 metadata：为每种语言生成 hreflang + canonical，让 Google/AI 识别多语言版本。
export async function generateMetadata(): Promise<Metadata> {
  const alt = await hreflangAlternates()
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: `${SITE_NAME} — Find Your Sun Sign & AI Daily Horoscope`,
      template: `%s | ${SITE_NAME}`,
    },
    description:
      'Enter your birth date to find your Sun sign and read a personal AI daily horoscope written by Astra. AI tarot, compatibility and in-depth birth-chart reports — for self-reflection, never a prediction.',
    applicationName: SITE_NAME,
    keywords: [
      'AI horoscope', 'AI astrologer', 'AI tarot reading', 'AI birth chart',
      'daily horoscope', 'astro', 'tarot reading', 'birth chart', 'compatibility',
      'zodiac signs', 'self reflection',
    ],
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      url: SITE_URL,
      locale: 'en_US',
      title: `${SITE_NAME} — Your AI Astrologer, Gently Explained`,
      description:
        'Meet Astra, Gelstrix’s AI astrologer. Personal AI horoscopes, AI tarot readings and birth-chart reflections written for you — for self-reflection, never a prediction.',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${SITE_NAME} — Your AI Astrologer, Gently Explained`,
      description:
        'Ask Astra, Gelstrix’s AI astrologer, for a daily horoscope or tarot reading shaped by your real chart. For self-reflection — never a prediction.',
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
    // 站长工具验证（可选）：只输出设置了值的项，避免渲染空 content 的 meta。
    // Google 目前已用 DNS TXT 验证，无需 meta；Yandex 与 Bing 留给日后在各自后台验证时填。
    verification: {
      ...(process.env.GOOGLE_SITE_VERIFICATION
        ? { google: process.env.GOOGLE_SITE_VERIFICATION }
        : {}),
      ...(process.env.YANDEX_VERIFICATION
        ? { yandex: process.env.YANDEX_VERIFICATION }
        : {}),
      ...(process.env.BING_VERIFICATION
        ? { other: { 'msvalidate.01': process.env.BING_VERIFICATION } }
        : {}),
    },
  }
}

// 全站结构化数据：WebSite + Organization + Astra（AI 占星师）实体在多语言下保持一致，
// inLanguage 与 Astra 链接跟随当前页面语言，避免所有语言页面都声明 inLanguage: 'en'。
function structuredData(locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        description:
          'Gelstrix is an AI astrology platform powered by Astra, your AI astrologer, for personal AI horoscopes, AI tarot readings and birth-chart reflections.',
        keywords: 'AI astrologer, AI horoscope, AI tarot reading, AI birth chart, daily horoscope',
        publisher: { '@id': `${SITE_URL}/#organization` },
        inLanguage: locale,
      },
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: SITE_NAME,
        legalName: LEGAL_ENTITY_NAME,
        url: SITE_URL,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_URL}/icon.svg`,
        },
      },
      {
        '@type': 'Thing',
        '@id': `${SITE_URL}/#astra`,
        name: 'Astra',
        description:
          'Astra is Gelstrix’s AI astrologer — an AI character that interprets Western astrological symbols and tarot spreads into personal readings for self-reflection, never prediction.',
        url: `${SITE_URL}/${locale}#astra`,
        isPartOf: { '@id': `${SITE_URL}/#website` },
      },
    ],
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // 语言来自 middleware 注入的 header（优先于 cookie，避免异步时序问题）
  const locale: Locale = await currentLocale()
  const dir = isRTL(locale) ? 'rtl' : 'ltr'
  // Supabase SSR session cookie 存在时显示「账户」，否则显示「登录」；无需额外请求 Auth 服务
  const cookieStore = await cookies()
  const hasSession = cookieStore.getAll().some(
    (c) => c.name.startsWith('sb-') && c.name.endsWith('-auth-token') && c.value.length > 20
  )

  return (
    <html
      lang={locale}
      dir={dir}
      className={`${fontDisplay.variable} ${fontSans.variable} ${fontMono.variable}`}
    >
      <body>
        <TrackingInit />
        <TrackingPing />
        <Analytics />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData(locale)) }}
        />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:text-brand-700 focus:shadow-lift"
        >
          {locale === 'zh' ? '跳至主内容' : 'Skip to main content'}
        </a>
        <header className="sticky top-0 z-40 border-b border-brand-100 bg-canvas/90 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-2">
            <a href="/" className="flex min-h-11 items-center gap-2 font-display text-xl text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
              ✦ Gelstrix
              <span className="hidden rounded-full bg-brand-50 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-brand-600 sm:inline-block">
                AI astrology
              </span>
            </a>
            {(() => {
              const nav = navLabels(locale)
              return (
                <nav
                  aria-label={locale === 'zh' ? '主导航' : 'Primary navigation'}
                  className="hidden items-center gap-1 md:flex"
                >
                  {[
                    { href: '/horoscope', label: nav.today },
                    { href: '/reports', label: nav.reports },
                    { href: '/compatibility', label: nav.match },
                    { href: '/pricing', label: locale === 'zh' ? '价格' : 'Pricing' },
                  ].map((item) => (
                    <LocaleLink
                      key={item.href}
                      href={item.href}
                      className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full px-4 text-sm font-medium text-ink/75 transition-colors hover:bg-brand-50 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                    >
                      {item.label}
                    </LocaleLink>
                  ))}
                </nav>
              )
            })()}
            <div className="flex items-center gap-2">
              <LocaleLink
                href={hasSession ? '/account' : '/login'}
                className="inline-flex min-h-11 items-center rounded-full border border-brand-200 bg-white/80 px-4 text-xs font-medium text-brand-700 transition-colors hover:border-brand-500 hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                {locale === 'zh' ? (hasSession ? '账户' : '登录 / 注册') : (hasSession ? 'Account' : 'Sign in')}
              </LocaleLink>
              <LocaleSwitcher locale={locale} />
            </div>
          </div>
        </header>
        <div id="main-content">{children}</div>
        <Footer locale={locale} />
        <BottomNav locale={locale} />
      </body>
    </html>
  )
}
