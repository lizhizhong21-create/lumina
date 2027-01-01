import { format } from 'date-fns'
import type { Metadata } from 'next'
import { MoonStar, Clock3 } from 'lucide-react'
import { LocaleLink } from '@/components/layout/LocaleLink'
import { SignSwitcher } from '@/components/horoscope/SignSwitcher'
import { DimensionCard } from '@/components/horoscope/DimensionCard'
import { PaywallGate } from '@/components/horoscope/PaywallGate'
import { HoroscopeWarmer } from '@/components/horoscope/HoroscopeWarmer'
import { ChartEvidenceCard } from '@/components/horoscope/ChartEvidenceCard'
import ShareButtons from '@/components/ShareButtons'
import { getDailyHoroscope } from '@/lib/horoscope'
import { getEntitlement, FREE_DIMENSION_COUNT } from '@/lib/entitlements'
import { getLocale } from '@/lib/locale-server'
import { dimensionLabel } from '@/lib/ai/prompts'
import {
  isValidSign, getSign, signName, sunSignFromBirth, type SignKey,
} from '@/lib/astrology/signs'
import type { HoroscopeDimensionKey } from '@/lib/ai/schema'
import { buildPersonalChart } from '@/lib/astrology/personal'
import { personalizeHoroscope } from '@/lib/personalization/engine'
import PersonalAiEnhancer from '@/components/horoscope/PersonalAiEnhancer'
import { getBirthProfile } from '@/lib/personalization/profile'
import { uiCopy } from '@/lib/content/ui'
import { getCurrency } from '@/lib/payments/pricing-server'
import { articleSchema, safeJsonLd } from '@/lib/seo/jsonld'
import { SITE_URL } from '@/lib/seo-locale'

export const dynamic = 'force-dynamic'

// 每日运势页 metadata 按当前语言本地化，并明确署名 AI 占星师 Astra。
import { pageMetadata } from '@/lib/content/seo-meta'

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('horoscope')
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
  const today = format(new Date(), 'yyyy-MM-dd')
  const dateLabel = format(new Date(), DATE_FORMATS[locale] || DATE_FORMATS.en)

  // 先读出生档案确定「我的太阳星座」：用户填过日期后，默认直接看到自己的星座运势
  const [profile, entitlement, currency] = await Promise.all([
    getBirthProfile(),
    getEntitlement(),
    getCurrency(),
  ])
  const mySign: SignKey | null = profile?.birth_date
    ? sunSignFromBirth(Number(profile.birth_date.slice(5, 7)), Number(profile.birth_date.slice(8, 10)))
    : null
  const sign: SignKey = isValidSign(signParam) ? signParam : (mySign || 'aries')

  // getDailyHoroscope 只读缓存，绝不调 AI，页面秒开
  const { content: baseContent, source } = await getDailyHoroscope(sign, today, locale)
  const u = uiCopy(locale)

  // 个性化层：有出生档案时按真实月亮/上升/当日过境重排维度并更换幸运牌。
  // 纯本地星历计算，零 token、毫秒级；无档案（含搜索引擎爬虫）看到完整通用底座。
  const chart = profile?.birth_date ? buildPersonalChart(profile, new Date(today + 'T12:00:00Z')) : null
  const personalized = chart && chart.personalized
    ? personalizeHoroscope(baseContent, chart, locale)
    : null
  const rawContent = personalized?.content || baseContent
  const zh = locale === 'zh'

  const zodiac = getSign(sign)
  const isPro = entitlement.isPro
  const locked = !isPro

  // GEO 结构化数据：让搜索引擎与 AI 平台明确知道这页是「某星座的当日 AI 运势」。
  // 之前运势页只有全站 WebSite/Organization，缺少页面级实体，AI 难以判断页面主题。
  // Article 的 datePublished 固定为当日 UTC 零点，避免每天同一 URL 内容变化却无时间信号。
  const meta = await pageMetadata('horoscope')
  const ldUrl = `${SITE_URL}/${locale}/horoscope`
  const horoscopeJsonLd = {
    '@context': 'https://schema.org',
    ...articleSchema({
      headline: typeof meta.title === 'string' ? meta.title : 'AI Daily Horoscope',
      description: meta.description || '',
      url: ldUrl,
      locale,
      datePublished: new Date(`${today}T00:00:00Z`).toISOString(),
      dateModified: new Date().toISOString(),
      about: {
        '@type': 'Thing',
        name: `${signName(sign, locale)} — AI daily horoscope`,
      },
    }),
  }
  // 付费内容服务端裁剪：免费用户 HTML 响应体中不携带其余 5 个维度、塔罗与幸运指引正文
  const content = locked
    ? {
        ...rawContent,
        dimensions: rawContent.dimensions.map((dim, index) =>
          index < FREE_DIMENSION_COUNT
            ? dim
            : {
                ...dim,
                body: zh
                  ? '解锁 Pro 后阅读这一维度的完整 AI 解读。'
                  : 'Unlock Pro to read the full AI reflection for this dimension.',
              }
        ),
        ritualCard: {
          ...rawContent.ritualCard,
          name: '',
          meaning: zh ? '解锁 Pro 后查看今日塔罗牌与解读。' : 'Unlock Pro to reveal your tarot card of the day.',
        },
        luckySign: zh ? '解锁 Pro 后查看幸运指引。' : 'Unlock Pro to see your lucky sign.',
      }
    : rawContent

  return (
    <main className="min-h-screen bg-canvas pb-28">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(horoscopeJsonLd) }}
      />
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
              <p className="mt-1 text-xs text-brand-600">
                ✦ {u.dailyByline}
              </p>
            </div>
          </div>
          <p className="mt-4 font-display text-xl leading-relaxed text-ink/80">
            {u.dailyTagline}
          </p>
          {mySign && (
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full bg-brand-50 px-3 py-1 text-brand-700">
                ✦ {zh ? '你的太阳星座' : 'Your Sun sign'}: {getSign(mySign).symbol} {signName(mySign, locale)}
              </span>
              {sign !== mySign && (
                <LocaleLink href={`/horoscope?sign=${mySign}`} className="inline-flex min-h-11 items-center font-medium text-brand-600 underline">
                  {zh ? '回到我的星座 →' : 'Back to my sign →'}
                </LocaleLink>
              )}
            </div>
          )}
        </header>

        {/* 星座切换：12 个星座都可以点开看当天通用运势；带「我」标记的是用户自己的太阳星座 */}
        <section className="mt-7">
          <SignSwitcher current={sign} locale={locale} mySign={mySign} />
        </section>

        {/* 个人星盘层：把「AI 真的算过你的盘」显性化为可保存的星盘证据卡 */}
        {personalized && chart ? (
          <>
            <p className="mt-6 text-sm leading-7 text-ink/80">{personalized.brief.intro}</p>
            <ChartEvidenceCard
              chart={chart}
              focusLabels={personalized.brief.focusLabels}
              locale={locale}
            />
            <LocaleLink
              href="/onboarding"
              className="inline-flex min-h-11 items-center text-xs font-medium text-brand-600 underline"
            >
              {zh ? '出生日期填错了？点这里修改 →' : 'Wrong birth date? Edit your profile →'}
            </LocaleLink>
          </>
        ) : (
          <section className="mt-6 rounded-card border border-brand-100 bg-brand-50/60 p-4">
            <p className="text-xs leading-6 text-ink/75">
              {zh
                ? '填写出生日期、时间与地点，即可按你的真实月亮与上升星座生成专属今日重点。'
                : 'Add your birth date, time and place to see a daily reading shaped by your real Moon and rising sign.'}{' '}
              <LocaleLink href="/onboarding" className="inline-flex min-h-11 items-center font-medium text-brand-600 underline">
                {zh ? '完善出生档案 →' : 'Complete your birth profile →'}
              </LocaleLink>
            </p>
          </section>
        )}

        {/* AI 专属增强层：异步生成，不阻塞首屏；同一星座不同出生档案看到不同文字 */}
        <PersonalAiEnhancer
          locale={locale}
          sign={sign}
          enabled={Boolean(personalized)}
          isPro={isPro}
          freeCount={FREE_DIMENSION_COUNT}
        />

        {/* AI 署名与追问入口：让「AI 占星师给你结果」成为可见体验 */}
        <section className="mt-6 rounded-card border border-brand-100 bg-white/80 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-brand-600">
                ✦ {zh ? 'ASTRA · AI 占星师' : 'ASTRA · AI ASTROLOGER'}
              </p>
              <p className="mt-1 text-sm leading-6 text-ink/80">
                {zh
                  ? '这份解读由 Astra 结合今日星象与你的出生档案生成，不是固定模板，也不是命定预言。'
                  : 'Astra wrote this reading from today’s sky and your birth chart — not a fixed template, and never a fixed fate.'}
              </p>
            </div>
            <LocaleLink href="/reports" className="btn-ghost shrink-0 text-sm font-medium text-brand-600 underline">
              {zh ? '让 Astra 深入解读 →' : 'Ask Astra for a deeper reading →'}
            </LocaleLink>
          </div>
        </section>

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
            <PaywallGate locale={locale} currency={currency} />
          </section>
        )}

        <ShareButtons locale={locale} title={`${signName(sign, locale)} daily horoscope ✦ Gelstrix`} />

        <p className="mx-auto mt-6 max-w-md text-center text-xs leading-relaxed text-muted">
          {u.disclaimer}
        </p>
      </div>
    </main>
  )
}
