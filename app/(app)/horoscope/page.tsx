import { format } from 'date-fns'
import type { Metadata } from 'next'
import { MoonStar, Clock3 } from 'lucide-react'
import { LocaleLink } from '@/components/layout/LocaleLink'
import { SignSwitcher } from '@/components/horoscope/SignSwitcher'
import { DimensionCard } from '@/components/horoscope/DimensionCard'
import { PaywallGate } from '@/components/horoscope/PaywallGate'
import { HoroscopeWarmer } from '@/components/horoscope/HoroscopeWarmer'
import ShareButtons from '@/components/ShareButtons'
import { getDailyHoroscope } from '@/lib/horoscope'
import { getEntitlement, FREE_DIMENSION_COUNT } from '@/lib/entitlements'
import { getLocale } from '@/lib/locale-server'
import { dimensionLabel } from '@/lib/ai/prompts'
import {
  isValidSign, getSign, signName, type SignKey,
} from '@/lib/astrology/signs'
import type { HoroscopeDimensionKey } from '@/lib/ai/schema'
import { buildPersonalChart } from '@/lib/astrology/personal'
import { personalizeHoroscope } from '@/lib/personalization/engine'
import { getBirthProfile } from '@/lib/personalization/profile'

export const dynamic = 'force-dynamic'

// 每日运势页主打「星座 + 运势 / 事业 / 爱情 / 财运」内容词。
export const metadata: Metadata = {
  title: 'Daily Horoscope — Love, Career & Luck by Sign',
  description:
    'Your daily horoscope across love, career, wellness, mood, travel and luck for all 12 zodiac signs. A gentle companion for self-reflection — never a prediction.',
  keywords: [
    'daily horoscope', 'horoscope today', 'love horoscope', 'career horoscope',
    '财运', '事业运势', '爱情运势', '每日运势', '十二星座运势',
  ],
}

const DATE_FORMATS: Record<string, string> = {
  en: 'EEEE, d MMMM yyyy', zh: 'yyyy年M月d日 EEEE',
  id: 'EEEE, d MMMM yyyy', ms: 'EEEE, d MMMM yyyy',
  ar: 'EEEE, d MMMM yyyy', sw: 'EEEE, d MMMM yyyy',
}

export default async function HoroscopePage({
  searchParams,
}: {
  searchParams: { sign?: string }
}) {
  const locale = await getLocale()
  const signParam = searchParams.sign || ''
  const sign: SignKey = isValidSign(signParam) ? signParam : 'aries'
  const today = format(new Date(), 'yyyy-MM-dd')
  const dateLabel = format(new Date(), DATE_FORMATS[locale] || DATE_FORMATS.en)

  // 并行取运势、权益与出生档案，互不阻塞。getDailyHoroscope 只读缓存，绝不调 AI，页面秒开。
  const [{ content: baseContent, source }, entitlement, profile] = await Promise.all([
    getDailyHoroscope(sign, today, locale),
    getEntitlement(),
    getBirthProfile(),
  ])

  // 个性化层：有出生档案时按真实月亮/上升/当日过境重排维度并更换幸运牌。
  // 纯本地星历计算，零 token、毫秒级；无档案（含搜索引擎爬虫）看到完整通用底座。
  const chart = profile?.birth_date ? buildPersonalChart(profile, new Date(today + 'T12:00:00Z')) : null
  const personalized = chart && chart.personalized
    ? personalizeHoroscope(baseContent, chart, locale)
    : null
  const content = personalized?.content || baseContent
  const zh = locale === 'zh'

  const zodiac = getSign(sign)
  const isPro = entitlement.isPro
  const locked = !isPro

  return (
    <main className="min-h-screen bg-canvas pb-28">
      <HoroscopeWarmer sign={sign} locale={locale} needsGeneration={source === 'mock'} />
      <div className="mx-auto max-w-2xl px-5 pt-10">
        {/* 页头 */}
        <header>
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-brand-500">
            {dateLabel}
          </p>
          <div className="mt-3 flex items-center gap-4">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-accent-500 text-4xl text-white shadow-soft">
              {zodiac.symbol}
            </span>
            <div>
              <h1 className="font-display text-3xl font-semibold text-ink">
                {signName(sign, locale)}
              </h1>
              <p className="mt-1 text-xs text-muted">
                {source === 'mock'
                  ? 'Preview content'
                  : 'Your daily reading'}
              </p>
            </div>
          </div>
          <p className="mt-4 font-display text-xl leading-relaxed text-ink/80">
            Your stars, gently explained.
          </p>
        </header>

        {/* 星座切换 */}
        <section className="mt-7">
          <SignSwitcher current={sign} locale={locale} />
        </section>

        {/* 个人星盘层：同一星座、不同月亮/上升/过境的用户看到不同的重点与导语 */}
        {personalized ? (
          <section className="mt-6 rounded-card border border-brand-100 bg-brand-50/60 p-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-brand-600">
              ✦ {zh ? '为你定制 · 个人星盘' : 'Personalised for your chart'}
            </p>
            <h2 className="mt-2 font-display text-lg font-semibold text-ink">
              {personalized.brief.headline}
            </h2>
            <p className="mt-2 text-sm leading-7 text-ink/80">{personalized.brief.intro}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {personalized.brief.focusLabels.map((label) => (
                <span key={label} className="rounded-full bg-white px-3 py-1 text-[11px] text-brand-700 shadow-sm">
                  {label}
                </span>
              ))}
            </div>
          </section>
        ) : (
          <section className="mt-6 rounded-card border border-brand-100 bg-brand-50/60 p-4">
            <p className="text-xs leading-6 text-ink/75">
              {zh
                ? '填写出生日期、时间与地点，即可按你的真实月亮与上升星座生成专属今日重点。'
                : 'Add your birth date, time and place to see a daily reading shaped by your real Moon and rising sign.'}{' '}
              <LocaleLink href="/onboarding" className="font-medium text-brand-600 underline">
                {zh ? '完善出生档案 →' : 'Complete your birth profile →'}
              </LocaleLink>
            </p>
          </section>
        )}

        {/* 六维度运势 */}
        <section className="mt-6 space-y-4">
          {content.dimensions.map((dim, index) => {
            const dimLocked = locked && index >= FREE_DIMENSION_COUNT
            return (
              <div key={dim.key} className="relative">
                <DimensionCard
                  dimensionKey={dim.key as HoroscopeDimensionKey}
                  label={dimensionLabel(dim.key, locale)}
                  body={dim.body}
                  locked={dimLocked}
                />
                {dimLocked && index === FREE_DIMENSION_COUNT && (
                  <div className="pointer-events-none absolute inset-0 flex items-start justify-center pt-6">
                    <span className="rounded-full bg-ink/90 px-4 py-1.5 text-xs font-medium text-white shadow-lift">
                      ✦ Pro
                    </span>
                  </div>
                )}
              </div>
            )
          })}
        </section>

        {/* 每日塔罗 + 幸运签（付费内容） */}
        <section className="mt-6 grid gap-4 sm:grid-cols-2">
          <article className="card-soft p-6">
            <div className={`flex items-center gap-2 ${locked ? 'paywall-blur' : ''}`}>
              <MoonStar size={18} className="text-accent-500" />
              <h3 className="font-display text-lg text-ink">Card of the day</h3>
            </div>
            <p className={`mt-3 font-display text-2xl text-ink ${locked ? 'paywall-blur' : ''}`}>
              {content.ritualCard.name || '—'}
            </p>
            <p className={`mt-2 text-sm leading-6 text-muted ${locked ? 'paywall-blur' : ''}`}>
              {content.ritualCard.meaning}
            </p>
          </article>
          <article className="card-soft p-6">
            <div className={`flex items-center gap-2 ${locked ? 'paywall-blur' : ''}`}>
              <Clock3 size={18} className="text-brand-500" />
              <h3 className="font-display text-lg text-ink">Lucky sign</h3>
            </div>
            <p className={`mt-3 text-sm leading-7 text-ink/80 ${locked ? 'paywall-blur' : ''}`}>
              {content.luckySign}
            </p>
          </article>
        </section>

        {/* 付费墙 */}
        {locked && (
          <section className="mt-8">
            <PaywallGate />
          </section>
        )}

        <ShareButtons locale={locale} title={`${signName(sign, locale)} daily horoscope ✦ Gelstrix`} />

        <p className="mx-auto mt-6 max-w-md text-center text-xs leading-relaxed text-muted">
          For reflection and entertainment only. This is not a prediction or a substitute for
          professional advice.
        </p>
      </div>
    </main>
  )
}
