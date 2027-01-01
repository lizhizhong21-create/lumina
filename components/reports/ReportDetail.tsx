'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import Link from 'next/link'
import { LockKeyhole, Sparkles, ArrowLeft, Check } from 'lucide-react'
import { Countdown } from './Countdown'
import { StardustLoader } from './StardustLoader'
import { startReportGeneration, type StartReportResult } from '@/app/actions/reports'
import { startCheckout, type CheckoutActionResult } from '@/app/actions/payments'
import { ensureAnonymousSession } from '@/lib/auth/anonymous'
import { signName, sunSignFromBirth } from '@/lib/astrology/signs'
import { FUNNEL_EVENTS, trackEvent } from '@/lib/funnel'
import type { CheckoutPurpose } from '@/lib/payments'
import type { ReportDefinition } from '@/lib/reports/catalog'
import type { GeneratedReport } from '@/lib/ai/generate-report'

type Phase = 'intro' | 'waiting' | 'ready'

const TXT: Record<string, Record<string, string>> = {
  en: {
    about: 'About this report', needsBirth: 'Uses your birth details', needsQ: 'A question to focus on',
    generate: 'Generate my report', generating: 'Creating your report…', unlock: 'Unlock full report',
    buying: 'Opening secure checkout…', preview: 'Sample preview', time: 'ready in minutes', back: 'All reports',
    ready: 'Your report is ready', proTip: 'Included with Pro, or buy once — no account needed',
    login: 'Log in to generate', profile: 'Complete your birth profile first',
    anonFail: 'Could not start a guest session. Please try again or log in.',
  },
  zh: {
    about: '关于这份报告', needsBirth: '需要你的出生信息', needsQ: '一个想问的问题',
    generate: '生成我的报告', generating: '正在创建报告…', unlock: '解锁完整报告',
    buying: '正在打开安全收银台…', preview: '示例预览', time: '几分钟内生成', back: '全部报告',
    ready: '你的报告已生成', proTip: 'Pro 用户免费，或单次购买——无需注册',
    login: '请先登录', profile: '请先完善出生档案',
    anonFail: '游客会话创建失败，请重试或登录。',
  },
}

export function ReportDetail({
  report,
  locale,
  demoContent,
  initialDeliverAt,
  initialReady,
  isPro,
  isLoggedIn,
  hasAccess = false,
  previewOpen = false,
  hasProfile = false,
  profileBirthDate = null,
  currentReportId = null,
}: {
  report: ReportDefinition
  locale: string
  demoContent: GeneratedReport
  initialDeliverAt?: string
  initialReady?: boolean
  isPro: boolean
  isLoggedIn: boolean
  hasAccess?: boolean
  previewOpen?: boolean
  hasProfile?: boolean
  profileBirthDate?: string | null
  currentReportId?: string | null
}) {
  const router = useRouter()
  const t = (k: string) => (TXT[locale] || TXT.en)[k] || TXT.en[k]
  const zh = locale === 'zh'
  const [phase, setPhase] = useState<Phase>(initialReady ? 'ready' : initialDeliverAt ? 'waiting' : 'intro')
  const [deliverAt, setDeliverAt] = useState<string | undefined>(initialDeliverAt)
  const [question, setQuestion] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [mode, setMode] = useState<'custom' | 'profile'>(hasProfile ? 'profile' : 'custom')
  const [subjectDate, setSubjectDate] = useState('')
  const [subjectTime, setSubjectTime] = useState('')
  const [subjectPlace, setSubjectPlace] = useState('')
  const [subjectLabel, setSubjectLabel] = useState('')
  const [reportId, setReportId] = useState<string | null>(currentReportId)
  // 单份购买授权必须跟随当前 reports.id：换日期生成新报告后要重置，不能复用上一份的购买状态
  const [boughtAccess, setBoughtAccess] = useState(hasAccess)

  // 是否已解锁：Pro 或单独买过「当前这一份」报告
  const unlocked = isPro || boughtAccess || previewOpen
  const subjectSign = (() => {
    const [, mm, dd] = subjectDate.split('-').map(Number)
    return Number.isFinite(mm) && Number.isFinite(dd)
      ? sunSignFromBirth(mm, dd)
      : null
  })()

  function buildSubject() {
    if (mode !== 'custom' || !subjectDate) return undefined
    return {
      birthDate: subjectDate,
      birthTime: subjectTime || null,
      birthPlace: subjectPlace || null,
      label: subjectLabel || null,
    }
  }

  async function handleGenerate() {
    setError('')
    if (mode === 'custom' && !subjectDate) {
      setError(zh ? '请先选择出生日期' : 'Please choose a birth date')
      return
    }
    const subject = buildSubject()
    setBusy(true)
    // 未登录时静默创建匿名会话，让游客也能生成
    if (!isLoggedIn) {
      const ok = await ensureAnonymousSession()
      if (!ok) {
        setBusy(false)
        setError(t('anonFail'))
        return
      }
    }
    const res: StartReportResult = await startReportGeneration(report.slug, question, locale, subject)
    setBusy(false)
    if (!res.ok) {
      if (res.errorCode === 'need_login') {
        // 兜底：匿名会话失效时再静默建一次并重试
        const ok = await ensureAnonymousSession()
        if (ok) {
          setBusy(true)
          const retry: StartReportResult = await startReportGeneration(report.slug, question, locale, subject)
          setBusy(false)
          if (retry.ok) {
            if (retry.deliverAt) setDeliverAt(retry.deliverAt)
            setReportId(retry.reportId || null)
            setBoughtAccess(false)
            trackEvent(FUNNEL_EVENTS.REPORT_GENERATE, { slug: report.slug, subject: mode })
            setPhase('waiting')
            router.refresh()
            return
          }
          if (retry.errorCode === 'need_profile') router.push('/onboarding')
          else setError(retry.error || 'Something went wrong')
          return
        }
        setError(t('anonFail'))
      } else if (res.errorCode === 'need_profile') router.push('/onboarding')
      else setError(res.error || 'Something went wrong')
      return
    }
    if (res.deliverAt) setDeliverAt(res.deliverAt)
    setReportId(res.reportId || null)
    setBoughtAccess(false)
    trackEvent(FUNNEL_EVENTS.REPORT_GENERATE, { slug: report.slug, subject: mode })
    setPhase('waiting')
    // 报告已同步生成写入数据库，刷新页面拿到真实内容（替换 demoContent）
    router.refresh()
  }

  async function handleBuy() {
    setBusy(true)
    setError('')
    // 未登录时静默创建匿名会话，让游客也能单次购买
    if (!isLoggedIn) {
      const ok = await ensureAnonymousSession()
      if (!ok) {
        setBusy(false)
        setError(t('anonFail'))
        return
      }
    }
    if (!reportId) {
      setError(zh ? '请先生成这份报告再购买。' : 'Please generate this reading before unlocking it.')
      return
    }
    trackEvent(FUNNEL_EVENTS.REPORT_UNLOCK, { slug: report.slug, price_usd: report.priceUsdCents / 100 })
    trackEvent(FUNNEL_EVENTS.CHECKOUT_START, { purpose: 'report', product: report.slug })
    const res: CheckoutActionResult = await startCheckout({
      purpose: 'report' as CheckoutPurpose,
      productCode: report.slug,
      locale,
      reportId,
    })
    setBusy(false)
    if (res.ok && res.redirectUrl) {
      router.push(res.redirectUrl)
    } else if (res.errorCode === 'need_login') {
      setError(t('anonFail'))
    } else {
      setError(res.error || 'Something went wrong')
    }
  }

  return (
    <main className="min-h-screen bg-canvas pb-28">
      <div className="mx-auto max-w-2xl px-5 pt-8">
        <Link href="/reports" className="inline-flex min-h-11 items-center gap-1 text-xs text-muted hover:text-brand-600">
          <ArrowLeft size={14} /> {t('back')}
        </Link>

        <header className="mt-6">
          <span className="font-display text-5xl text-accent-500">{report.icon === 'sun' ? '☼' : '✦'}</span>
          <h1 className="mt-3 font-display text-4xl font-semibold text-ink">
            {locale === 'zh' ? report.title.zh : report.title.en}
          </h1>
          <p className="mt-3 text-sm leading-7 text-muted">
            {locale === 'zh' ? report.summary.zh : report.summary.en}
          </p>
          <div className="mt-4 flex flex-wrap gap-2 text-[11px]">
            {report.needsBirthData && (
              <span className="rounded-full bg-brand-50 px-3 py-1 text-brand-700">✦ {t('needsBirth')}</span>
            )}
            <span className="rounded-full bg-brand-50 px-3 py-1 text-brand-700">◷ {t('time')}</span>
          </div>
        </header>

        {/* 介绍阶段 */}
        {phase === 'intro' && (
          <section className="card-soft mt-8 p-6">
            <h2 className="font-display text-xl text-ink">{t('about')}</h2>
            <p className="mt-3 text-sm leading-7 text-muted">
              {locale === 'zh'
                ? '这份报告围绕你的个人信息和星盘展开，分成几个小节，方便你慢慢读。生成需要一点时间，完成后我们会在这里通知你。'
                : 'This report is written around your details and chart, organized into short sections you can read at your own pace. It takes a little time to prepare — we’ll be here when it’s ready.'}
            </p>

            {report.needsQuestion && (
              <div className="mt-5">
                <label htmlFor="report-question" className="block text-sm text-ink">{t('needsQ')}</label>
                <textarea
                  id="report-question" name="question"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  rows={3}
                  className="mt-2 w-full rounded-card border border-brand-100 bg-white p-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                  placeholder={locale === 'zh' ? '把你心里的问题写下来…' : 'Write what’s on your mind…'}
                />
              </div>
            )}

            {report.needsBirthData && (
              <div className="mt-5 rounded-card border border-brand-100 bg-brand-50/50 p-4">
                <p className="text-sm font-medium text-ink">
                  {zh ? '为谁生成这份报告？' : 'Who is this reading for?'}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    aria-pressed={mode === 'custom'}
                    onClick={() => setMode('custom')}
                    className={mode === 'custom'
                      ? 'min-h-11 rounded-full bg-brand-500 px-4 text-xs text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2'
                      : 'min-h-11 rounded-full border border-brand-200 bg-white px-4 text-xs text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500'}
                  >
                    {zh ? '输入任意出生日期' : 'Enter any birth date'}
                  </button>
                  {hasProfile && (
                    <button
                      type="button"
                      aria-pressed={mode === 'profile'}
                      onClick={() => setMode('profile')}
                      className={mode === 'profile'
                        ? 'min-h-11 rounded-full bg-brand-500 px-4 text-xs text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2'
                        : 'min-h-11 rounded-full border border-brand-200 bg-white px-4 text-xs text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500'}
                    >
                      {zh ? '用我的出生档案' : 'Use my saved profile'}
                    </button>
                  )}
                </div>

                {mode === 'custom' ? (
                  <div className="mt-4 space-y-3">
                    <div>
                      <label htmlFor="subject-date" className="mb-1 block text-xs text-ink">
                        {zh ? '出生日期 *' : 'Birth date *'}
                      </label>
                      <input
                        id="subject-date" name="subject_date" autoComplete="off"
                        type="date" value={subjectDate} max={new Date().toISOString().slice(0, 10)}
                        onChange={(e) => setSubjectDate(e.target.value)}
                        className="w-full min-h-11 rounded-xl border border-brand-100 bg-white px-3 py-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                      />
                      {subjectSign && (
                        <p className="mt-1.5 text-xs text-brand-700" aria-live="polite">
                          ✦ {zh ? '太阳星座' : 'Sun sign'}: {signName(subjectSign, locale)}
                        </p>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label htmlFor="subject-time" className="mb-1 block text-xs text-ink">
                          {zh ? '出生时间（选填）' : 'Birth time (optional)'}
                        </label>
                        <input
                          id="subject-time" name="subject_time" autoComplete="off"
                          type="time" value={subjectTime}
                          onChange={(e) => setSubjectTime(e.target.value)}
                          className="w-full min-h-11 rounded-xl border border-brand-100 bg-white px-3 py-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                        />
                      </div>
                      <div>
                        <label htmlFor="subject-label" className="mb-1 block text-xs text-ink">
                          {zh ? '称呼（选填）' : 'Label (optional)'}
                        </label>
                        <input
                          id="subject-label" name="subject_label" autoComplete="off"
                          type="text" value={subjectLabel}
                          onChange={(e) => setSubjectLabel(e.target.value)}
                          placeholder={zh ? '如：朋友小李' : 'e.g. Friend Alex'}
                          className="w-full min-h-11 rounded-xl border border-brand-100 bg-white px-3 py-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="subject-place" className="mb-1 block text-xs text-ink">
                        {zh ? '出生地点（选填）' : 'Birth place (optional)'}
                      </label>
                      <input
                        id="subject-place" name="subject_place" autoComplete="off"
                        type="text" value={subjectPlace}
                        onChange={(e) => setSubjectPlace(e.target.value)}
                        placeholder={zh ? '城市名，用于精确星盘' : 'City name, for a more precise chart'}
                        className="w-full min-h-11 rounded-xl border border-brand-100 bg-white px-3 py-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                      />
                    </div>
                    <p className="text-[11px] leading-5 text-muted">
                      {zh
                        ? '每次输入只用于本次报告，不会改动你的出生档案；可反复输入不同日期生成多份。'
                        : 'Used only for this reading — your saved profile stays unchanged. Enter different dates to create multiple readings.'}
                    </p>
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-muted">
                    {zh ? '使用已保存的出生档案' : 'Using your saved birth profile'}: {profileBirthDate || '—'}
                  </p>
                )}
              </div>
            )}

            <p aria-live="polite">{error && <span className="mt-4 block text-sm text-accent-600">{error}</span>}</p>

            <button
              type="button"
              onClick={handleGenerate}
              disabled={busy}
              className="btn-gradient mt-6 w-full disabled:opacity-60"
            >
              {busy ? t('generating') : t('generate')}
            </button>
            {busy && <div className="mt-4"><StardustLoader label={t('generating')} /></div>}
          </section>
        )}

        {/* 等待阶段：星尘动画 + 倒计时 */}
        {phase === 'waiting' && deliverAt && (
          <Countdown
            deliverAt={deliverAt}
            locale={locale}
            onReady={() => setPhase('ready')}
          />
        )}

        {/* 就绪阶段：付费墙 or 内容 */}
        {phase === 'ready' && (
          <section className="mt-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-brand-600">
                <Check size={18} /> <span className="text-sm">{t('ready')}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPhase('intro')
                  setDeliverAt(undefined)
                  setError('')
                  setReportId(null)
                  setBoughtAccess(false)
                }}
                className="min-h-11 rounded-full border border-brand-200 bg-white px-4 text-xs font-medium text-brand-700 hover:border-brand-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                {zh ? '换个日期再生成一份 →' : 'Generate another reading →'}
              </button>
            </div>

            {!unlocked && (
              <div className="card-soft mb-6 border border-brand-100 p-6 text-center">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-accent-500 text-white">
                  <LockKeyhole size={20} />
                </span>
                <h2 className="mt-3 font-display text-xl text-ink">{t('unlock')}</h2>
                <p className="mt-1 text-xs text-muted">{t('proTip')}</p>
                <button
                  type="button"
                  onClick={handleBuy}
                  disabled={busy}
                  className="btn-gradient mt-4 inline-flex disabled:opacity-60"
                >
                  <Sparkles size={16} aria-hidden="true" /> ${(report.priceUsdCents / 100).toFixed(2)} — {busy ? t('buying') : t('unlock')}
                </button>
                <p aria-live="polite">{error && <span className="mt-3 block text-sm text-accent-600">{error}</span>}</p>
              </div>
            )}

            {previewOpen && !isPro && !boughtAccess && (
              <p className="mb-4 rounded-card bg-brand-50 px-4 py-2 text-center text-xs text-brand-700">
                {locale === 'zh' ? '示例预览 · 接入账号后显示正式内容' : 'Sample preview · Live content appears once accounts are connected'}
              </p>
            )}
            <div className={`space-y-4 ${!unlocked ? 'paywall-blur' : ''}`}>
              {demoContent.sections.map((s) => (
                <article key={s.key} className="card-soft p-6">
                  <h3 className="font-display text-xl text-ink">{s.heading}</h3>
                  <p className="mt-3 text-sm leading-7 text-ink/80">{s.body}</p>
                </article>
              ))}
              <p className="text-center text-xs text-muted">{demoContent.disclaimer}</p>
            </div>
          </section>
        )}
      </div>
    </main>
  )
}
