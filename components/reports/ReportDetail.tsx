'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import Link from 'next/link'
import { LockKeyhole, Sparkles, ArrowLeft, Check } from 'lucide-react'
import { Countdown } from './Countdown'
import { StardustLoader } from './StardustLoader'
import { startReportGeneration, type StartReportResult } from '@/app/actions/reports'
import type { ReportDefinition } from '@/lib/reports/catalog'
import type { GeneratedReport } from '@/lib/ai/generate-report'

type Phase = 'intro' | 'waiting' | 'ready'

const TXT: Record<string, Record<string, string>> = {
  en: {
    about: 'About this report', needsBirth: 'Uses your birth details', needsQ: 'A question to focus on',
    generate: 'Generate my report', generating: 'Creating your report…', unlock: 'Unlock full report',
    preview: 'Sample preview', time: 'about 24 hours', back: 'All reports',
    ready: 'Your report is ready', proTip: 'Included with Pro, or buy once',
    login: 'Log in to generate', profile: 'Complete your birth profile first',
  },
  zh: {
    about: '关于这份报告', needsBirth: '需要你的出生信息', needsQ: '一个想问的问题',
    generate: '生成我的报告', generating: '正在创建报告…', unlock: '解锁完整报告',
    preview: '示例预览', time: '约需 24 小时', back: '全部报告',
    ready: '你的报告已生成', proTip: 'Pro 用户免费，或单次购买',
    login: '请先登录', profile: '请先完善出生档案',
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
  previewOpen = false,
}: {
  report: ReportDefinition
  locale: string
  demoContent: GeneratedReport
  initialDeliverAt?: string
  initialReady?: boolean
  isPro: boolean
  isLoggedIn: boolean
  previewOpen?: boolean
}) {
  const router = useRouter()
  const t = (k: string) => (TXT[locale] || TXT.en)[k] || TXT.en[k]
  const [phase, setPhase] = useState<Phase>(initialReady ? 'ready' : initialDeliverAt ? 'waiting' : 'intro')
  const [deliverAt, setDeliverAt] = useState<string | undefined>(initialDeliverAt)
  const [question, setQuestion] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleGenerate() {
    setBusy(true)
    setError('')
    const res: StartReportResult = await startReportGeneration(report.slug, question)
    setBusy(false)
    if (!res.ok) {
      if (res.errorCode === 'need_login') router.push('/login')
      else if (res.errorCode === 'need_profile') router.push('/onboarding')
      else setError(res.error || 'Something went wrong')
      return
    }
    if (res.deliverAt) setDeliverAt(res.deliverAt)
    setPhase('waiting')
  }

  return (
    <main className="min-h-screen bg-canvas pb-28">
      <div className="mx-auto max-w-2xl px-5 pt-8">
        <Link href="/reports" className="inline-flex items-center gap-1 text-xs text-muted hover:text-brand-600">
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
                <label className="block text-sm text-ink">{t('needsQ')}</label>
                <textarea
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  rows={3}
                  className="mt-2 w-full rounded-card border border-brand-100 bg-white p-3 text-sm outline-none focus:border-brand-500"
                  placeholder={locale === 'zh' ? '把你心里的问题写下来…' : 'Write what’s on your mind…'}
                />
              </div>
            )}

            {error && <p className="mt-4 text-sm text-accent-600">{error}</p>}

            <button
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
            <div className="mb-4 flex items-center gap-2 text-brand-600">
              <Check size={18} /> <span className="text-sm">{t('ready')}</span>
            </div>

            {!isPro && !previewOpen && (
              <div className="card-soft mb-6 border border-brand-100 p-6 text-center">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-accent-500 text-white">
                  <LockKeyhole size={20} />
                </span>
                <h2 className="mt-3 font-display text-xl text-ink">{t('unlock')}</h2>
                <p className="mt-1 text-xs text-muted">{t('proTip')}</p>
                <Link href="/account#plans" className="btn-gradient mt-4 inline-flex">
                  <Sparkles size={16} /> ${(report.priceUsdCents / 100).toFixed(2)} — {t('unlock')}
                </Link>
              </div>
            )}

            {previewOpen && (
              <p className="mb-4 rounded-card bg-brand-50 px-4 py-2 text-center text-xs text-brand-700">
                {locale === 'zh' ? '示例预览 · 接入账号后显示正式内容' : 'Sample preview · Live content appears once accounts are connected'}
              </p>
            )}
            <div className={`space-y-4 ${!isPro && !previewOpen ? 'paywall-blur' : ''}`}>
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
