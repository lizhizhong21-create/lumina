import Link from 'next/link'
import type { Metadata } from 'next'
import { LocaleLink } from '@/components/layout/LocaleLink'
import MasterGuide from '@/components/brand/MasterGuide'
import { getLocale } from '@/lib/locale-server'

// 首页主打内容词（品牌词对新站无搜索量）。hreflang/canonical 由 layout 统一注入。
export const metadata: Metadata = {
  title: 'Daily Horoscope, Tarot & Zodiac Compatibility | Lumina',
  description:
    'Gentle daily horoscopes for all 12 zodiac signs, AI tarot readings, love and career insights, and star sign compatibility. For self-reflection — never a prediction.',
  keywords: [
    'daily horoscope', 'horoscope today', 'zodiac signs', 'tarot reading',
    'love horoscope', 'career horoscope', 'compatibility', 'birth chart',
    '十二星座', '每日运势', '塔罗', '星座配对',
  ],
}

const ZODIAC = [
  { name: 'Aries', symbol: '♈', dates: 'Mar 21 – Apr 19' },
  { name: 'Taurus', symbol: '♉', dates: 'Apr 20 – May 20' },
  { name: 'Gemini', symbol: '♊', dates: 'May 21 – Jun 20' },
  { name: 'Cancer', symbol: '♋', dates: 'Jun 21 – Jul 22' },
  { name: 'Leo', symbol: '♌', dates: 'Jul 23 – Aug 22' },
  { name: 'Virgo', symbol: '♍', dates: 'Aug 23 – Sep 22' },
  { name: 'Libra', symbol: '♎', dates: 'Sep 23 – Oct 22' },
  { name: 'Scorpio', symbol: '♏', dates: 'Oct 23 – Nov 21' },
  { name: 'Sagittarius', symbol: '♐', dates: 'Nov 22 – Dec 21' },
  { name: 'Capricorn', symbol: '♑', dates: 'Dec 22 – Jan 19' },
  { name: 'Aquarius', symbol: '♒', dates: 'Jan 20 – Feb 18' },
  { name: 'Pisces', symbol: '♓', dates: 'Feb 19 – Mar 20' },
]

export default async function HomePage() {
  const locale = await getLocale()
  return (
    <main className="min-h-screen bg-canvas pb-24">
      <section className="dream-panel mx-auto mt-5 max-w-5xl px-5 py-14 text-center">
        <p className="mb-3 font-mono text-xs uppercase tracking-[0.35em] text-brand-600">
          ✧ Welcome to Lumina ✧
        </p>
        <h1 className="font-display text-5xl font-semibold leading-tight text-ink md:text-6xl">
          Your stars, <span className="text-dream">gently</span> explained.
          <span className="sparkle ml-2 text-2xl align-top">✦</span>
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-muted">
          Daily horoscopes and AI-crafted tarot readings for quiet moments of self-reflection.
          A companion, never a prediction.
        </p>
        <Link href="/horoscope" className="btn-gradient mt-8">
          Explore your daily guide ✦
        </Link>
        <div className="mt-5 flex justify-center gap-3 text-lg" aria-hidden="true">
          <span className="sparkle">✧</span>
          <span className="sparkle" style={{ animationDelay: '0.6s' }}>✦</span>
          <span className="sparkle" style={{ animationDelay: '1.2s' }}>⋆</span>
        </div>
      </section>

      <section className="mx-auto mt-14 max-w-6xl px-5">
        <h2 className="mb-6 text-center font-display text-2xl text-ink">
          Choose your sign <span className="text-accent-400">♡</span>
        </h2>
        <div className="flex gap-4 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {ZODIAC.map((sign, i) => (
            <Link
              key={sign.name}
              href={`/horoscope?sign=${sign.name.toLowerCase()}`}
              className="card-soft flex min-w-[132px] shrink-0 flex-col items-center p-6 transition-all duration-200 hover:-translate-y-1.5 hover:shadow-glow"
            >
              <span className="animate-float text-4xl text-brand-500" style={{ animationDelay: `${i * 0.15}s` }}>
                {sign.symbol}
              </span>
              <span className="mt-3 font-display text-lg text-ink">{sign.name}</span>
              <span className="mt-1 text-center text-[11px] text-muted">{sign.dates}</span>
            </Link>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-2 text-center text-sm text-muted">
          <LocaleLink href="/sign/aries" className="text-brand-600 hover:underline">
            Explore all 12 star signs → personality, love, career & luck
          </LocaleLink>
          <LocaleLink href="/astrology" className="text-brand-600 hover:underline">
            Learn astrology → elements, planets, houses & charts
          </LocaleLink>
        </div>
      </section>

      <MasterGuide locale={locale} />

      <p className="mx-auto mt-16 max-w-3xl px-5 text-center text-xs leading-relaxed text-muted">
        Lumina content is for entertainment and self-reflection only. It does not predict the future
        or replace professional advice.
      </p>
    </main>
  )
}
