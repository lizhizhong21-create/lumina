import Link from 'next/link'
import type { Metadata } from 'next'
import { LocaleLink } from '@/components/layout/LocaleLink'
import MasterGuide from '@/components/brand/MasterGuide'
import { FindMySign } from '@/components/horoscope/FindMySign'
import { getLocale } from '@/lib/locale-server'
import { uiCopy, chooseSignLabel, exploreSignsLabel, learnAstrologyLabel } from '@/lib/content/ui'
import { ZODIAC_SIGNS, getSign, signName, sunSignFromBirth } from '@/lib/astrology/signs'
import { getBirthProfile } from '@/lib/personalization/profile'
import { OG_LOCALE } from '@/lib/content/seo-meta'

// 首页 metadata 按当前语言本地化；hreflang/canonical 由 layout 统一注入。
import { pageMetadata } from '@/lib/content/seo-meta'

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('home')
}

// 星座名称与日期区间统一取 ZODIAC_SIGNS（唯一真相），按当前语言本地化
export default async function HomePage() {
  const locale = await getLocale()
  const profile = await getBirthProfile()
  const mySign = profile?.birth_date
    ? sunSignFromBirth(Number(profile.birth_date.slice(5, 7)), Number(profile.birth_date.slice(8, 10)))
    : null
  const u = uiCopy(locale)
  const zh = locale === 'zh'
  // OG_LOCALE 使用 Open Graph 的下划线格式（en_US），Intl 需要 BCP47 连字符格式（en-US）
  const fmt = new Intl.DateTimeFormat(OG_LOCALE[locale].replace('_', '-'), { month: 'short', day: 'numeric' })
  const signDates = (start: readonly [number, number], end: readonly [number, number]) =>
    `${fmt.format(new Date(2026, start[0] - 1, start[1]))} – ${fmt.format(new Date(2026, end[0] - 1, end[1]))}`
  return (
    <main className="min-h-screen bg-canvas pb-24">
      <section className="dream-panel mx-auto mt-3 max-w-5xl px-5 py-9 text-center md:py-12">
        <p className="mb-3 font-mono text-xs uppercase tracking-[0.35em] text-brand-600">
          {u.heroEyebrow}
        </p>
        <h1 className="mx-auto max-w-5xl font-display text-4xl font-semibold leading-tight text-ink md:text-5xl lg:text-[52px]">
          {u.heroTitle}
          <span className="sparkle ml-2 text-2xl align-top" aria-hidden="true">✦</span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl leading-relaxed text-muted">
          {u.heroSub}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <LocaleLink
            href={mySign ? `/horoscope?sign=${mySign}` : '#find-my-sign'}
            className="btn-gradient"
            prefetch={false}
          >
            {mySign ? (u.heroCtaPersonal || u.heroCta) : u.heroCta}
          </LocaleLink>
          <a
            href="#astra"
            className="inline-flex items-center justify-center rounded-full border border-brand-200 bg-white/80 px-6 py-3 font-medium text-brand-700 transition-all hover:-translate-y-0.5 hover:shadow-soft"
          >
            {u.heroMeet}
          </a>
        </div>
        <div className="mt-5 flex justify-center gap-3 text-lg" aria-hidden="true">
          <span className="sparkle">✧</span>
          <span className="sparkle" style={{ animationDelay: '0.6s' }}>✦</span>
          <span className="sparkle" style={{ animationDelay: '1.2s' }}>⋆</span>
        </div>
      </section>

      {/* 免登录激活核心：输入生日 → 太阳星座 → 个人今日运势 */}
      <FindMySign locale={locale} hasProfile={Boolean(mySign)} />

      {/* AI 体验流程：让用户一眼看懂「AI 占星师如何为你生成结果」 */}
      <section className="mx-auto mt-12 max-w-5xl px-5">
        <p className="mb-5 text-center font-mono text-xs uppercase tracking-[0.28em] text-brand-600">
          ✦ {u.howHeading} ✦
        </p>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { n: '01', title: u.how1Title, body: u.how1Body },
            { n: '02', title: u.how2Title, body: u.how2Body },
            { n: '03', title: u.how3Title, body: u.how3Body },
          ].map((step) => (
            <div key={step.n} className="card-soft p-6">
              <p className="font-mono text-xs text-brand-500">{step.n} / AI</p>
              <h2 className="mt-2 font-display text-xl font-semibold text-ink">{step.title}</h2>
              <p className="mt-2 text-sm leading-7 text-muted">{step.body}</p>
            </div>
          ))}
        </div>
        {/* 新兴市场信任信号：价格透明、一键取消、退款、AI 身份，减少在线支付顾虑 */}
        <p className="mt-5 text-center text-xs leading-6 text-muted">
          ✦ {u.trustLine}
        </p>
      </section>

      <MasterGuide locale={locale} />

      <section className="mx-auto mt-14 max-w-7xl px-5">
        <h2 className="text-center font-display text-2xl text-ink">
          {chooseSignLabel(locale)} <span className="text-accent-400">♡</span>
        </h2>
        <p className="mt-2 text-center text-sm text-muted">
          ✦ {u.dailyByline}
        </p>
        {/* 把「出生日期 → 我的太阳星座 → 12 星座通用运势 → 深度报告」这条主线讲清 */}
        <div className="mb-6 mt-4 flex flex-wrap items-center justify-center gap-3 text-xs">
          {!mySign ? (
            <a
              href="#find-my-sign"
              className="inline-flex min-h-11 items-center rounded-full border border-brand-300 bg-white px-4 py-2 font-medium text-brand-700 shadow-sm transition-colors hover:border-brand-500"
            >
              {zh ? '还没输入生日？点这里找到我的星座 →' : 'Not sure of your sign? Find it in one step →'}
            </a>
          ) : (
            <>
              <span className="rounded-full bg-brand-50 px-3 py-2 text-brand-700">
                ✦ {zh ? '你的太阳星座' : 'Your Sun sign'}: {getSign(mySign).symbol} {signName(mySign, locale)}
              </span>
              <LocaleLink
                href="/reports"
                className="inline-flex min-h-11 items-center rounded-full border border-brand-300 bg-white px-4 py-2 font-medium text-brand-700 shadow-sm transition-colors hover:border-brand-500"
                prefetch={false}
              >
                {zh ? '输入任意生日，生成深度报告 →' : 'Generate a deep report for any birth date →'}
              </LocaleLink>
            </>
          )}
        </div>
        {/* 固定在 PC/平板为两行 × 6 列，卡片等高不换行，避免窄扁变形 */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6 md:gap-4">
          {ZODIAC_SIGNS.map((sign, i) => (
            <Link
              key={sign.key}
              href={`/${locale}/horoscope?sign=${sign.key}`}
              prefetch={false}
              className="card-soft relative flex min-h-[132px] w-full flex-col items-center justify-center p-3 transition-all duration-200 hover:-translate-y-1.5 hover:shadow-glow lg:min-h-[148px] lg:p-4"
            >
              {mySign === sign.key && (
                <span className="absolute right-2 top-2 rounded-full bg-brand-100 px-1.5 py-0.5 font-mono text-[9px] leading-none text-brand-700">
                  {zh ? '我' : 'YOU'}
                </span>
              )}
              <span className="animate-float text-3xl leading-none text-brand-500 lg:text-4xl" style={{ animationDelay: `${i * 0.15}s` }}>
                {sign.symbol}
              </span>
              <span className="mt-2.5 whitespace-nowrap font-display text-sm text-ink lg:text-base xl:text-lg">{signName(sign.key, locale)}</span>
              <span className="mt-1.5 whitespace-nowrap text-[10px] text-muted lg:text-[11px]">{signDates(sign.start, sign.end)}</span>
            </Link>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 text-center text-sm text-muted">
          <LocaleLink href="/sign/aries" className="inline-flex min-h-11 items-center text-brand-600 hover:underline">
            {exploreSignsLabel(locale)}
          </LocaleLink>
          <LocaleLink href="/astrology" className="inline-flex min-h-11 items-center text-brand-600 hover:underline">
            {learnAstrologyLabel(locale)}
          </LocaleLink>
        </div>
      </section>

      <p className="mx-auto mt-16 max-w-3xl px-5 text-center text-xs leading-relaxed text-muted">
        {u.disclaimer}
      </p>
    </main>
  )
}
