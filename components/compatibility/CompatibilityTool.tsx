'use client'

import { useState } from 'react'
import { Sparkles, ArrowLeftRight } from 'lucide-react'
import { LocaleLink } from '@/components/layout/LocaleLink'
import { CompatibilityRadar } from './RadarChart'
import {
  ZODIAC_SIGNS, signName, type SignKey,
} from '@/lib/astrology/signs'
import {
  computeScores, SCORE_KEYS, SCORE_LABELS,
  type CompatibilityScores,
} from '@/lib/compatibility/scores'
import type { CompatibilityReading } from '@/lib/compatibility/generate'
import { getCompatibilityReading } from '@/app/actions/compatibility'

const TXT: Record<string, Record<string, string>> = {
  en: { you: 'First sign', them: 'Second sign', compare: 'See compatibility', overall: 'Overall harmony',
        strengths: 'Where you shine', challenge: 'Where to be patient', advice: 'A gentle suggestion',
        disclaimer: 'For reflection and entertainment only.', hint: 'Pick two signs to explore your dynamic.', },
  zh: { you: '第一个星座', them: '第二个星座', compare: '查看配对', overall: '整体契合度',
        strengths: '天然优势', challenge: '需要耐心之处', advice: '一个小建议',
        disclaimer: '仅供娱乐与自我探索参考。', hint: '选择两个星座，看看你们的相处模式。' },
}

export function CompatibilityTool({
  locale,
  initialA = 'aries',
  initialB = 'libra',
}: {
  locale: string
  initialA?: string
  initialB?: string
}) {
  const t = (k: string) => (TXT[locale] || TXT.en)[k] || TXT.en[k]
  const validA = ZODIAC_SIGNS.some((s) => s.key === initialA) ? initialA as SignKey : 'aries'
  const validB = ZODIAC_SIGNS.some((s) => s.key === initialB) ? initialB as SignKey : 'libra'

  const [a, setA] = useState<SignKey>(validA)
  const [b, setB] = useState<SignKey>(validB)
  const [result, setResult] = useState<{ scores: CompatibilityScores; text: CompatibilityReading } | null>(null)
  const [loading, setLoading] = useState(false)

  const scores = computeScores(a, b)
  const labels = SCORE_LABELS[locale] || SCORE_LABELS.en

  async function handleCompare() {
    if (!scores) return
    setLoading(true)
    const text = await getCompatibilityReading({
      signA: a,
      signB: b,
      locale,
      strengths: scores.strengths,
      challenges: scores.challenges,
    })
    setResult({ scores, text })
    setLoading(false)
  }

  function swap() {
    setA(b)
    setB(a)
    setResult(null)
  }

  return (
    <div>
      <div className="card-soft mt-8 p-6">
        <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-3">
          <SignSelect label={t('you')} value={a} locale={locale} onChange={(v) => { setA(v); setResult(null) }} />
          <button
            type="button"
            onClick={swap}
            aria-label={locale === 'zh' ? '交换双方星座' : 'Swap signs'}
            className="mb-1 flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-600 transition-transform hover:rotate-180 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            <ArrowLeftRight size={16} aria-hidden="true" />
          </button>
          <SignSelect label={t('them')} value={b} locale={locale} onChange={(v) => { setB(v); setResult(null) }} />
        </div>
        <button type="button" onClick={handleCompare} disabled={loading} className="btn-gradient mt-6 w-full disabled:opacity-60">
          <Sparkles size={16} aria-hidden="true" /> {loading ? '…' : t('compare')}
        </button>
        {!result && <p className="mt-4 text-center text-xs text-muted">{t('hint')}</p>}
      </div>

      {result && (
        <div className="mt-8 space-y-4" aria-live="polite">
          <div className="card-soft p-6">
            <div className="text-center">
              <p className="font-mono text-5xl font-semibold text-ink">{result.scores.overall}</p>
              <p className="mt-1 text-xs text-muted">/ 100 · {t('overall')}</p>
            </div>
            <CompatibilityRadar scores={result.scores} locale={locale} />
            <div className="grid grid-cols-5 gap-2 text-center">
              {SCORE_KEYS.map((key) => (
                <div key={key} className="rounded-card bg-brand-50 py-2">
                  <p className="font-mono text-sm text-brand-700">{result.scores[key]}</p>
                  <p className="mt-0.5 text-[10px] text-muted">{labels[key]}</p>
                </div>
              ))}
            </div>
          </div>

          <article className="card-soft p-6">
            <h3 className="font-display text-xl text-ink">
              {signName(a, locale)} ✦ {signName(b, locale)}
            </h3>
            <p className="mt-3 text-sm leading-7 text-ink/80">{result.text.overview}</p>
          </article>
          <article className="card-soft p-6">
            <h3 className="font-display text-lg text-accent-600">{t('strengths')}</h3>
            <p className="mt-2 text-sm leading-7 text-ink/80">{result.text.strength}</p>
          </article>
          <article className="card-soft p-6">
            <h3 className="font-display text-lg text-brand-600">{t('challenge')}</h3>
            <p className="mt-2 text-sm leading-7 text-ink/80">{result.text.challenge}</p>
            <p className="mt-4 rounded-card bg-brand-50 p-3 text-sm leading-6 text-ink/80">
              ✦ {result.text.advice}
            </p>
          </article>
          <div className="card-soft border border-brand-200 bg-brand-50/60 p-5 text-center">
            <p className="font-display text-lg text-ink">
              {locale === 'zh' ? '想看更深入的两人星盘解读？' : 'Want a deeper reading for both charts?'}
            </p>
            <p className="mt-1.5 text-xs leading-6 text-muted">
              {locale === 'zh'
                ? 'Astra 结合两人的出生日期、时间与地点，单独撰写一份完整报告。'
                : 'Astra writes a full report from both birth dates, times and places.'}
            </p>
            <LocaleLink
              href="/reports/compatibility-reading"
              className="btn-gradient mt-4 inline-flex"
              prefetch={false}
            >
              {locale === 'zh' ? '生成深度配对报告 →' : 'Create a deep compatibility report →'}
            </LocaleLink>
          </div>
          <p className="text-center text-xs text-muted">{result.text.disclaimer}</p>
        </div>
      )}
    </div>
  )
}

function SignSelect({
  label, value, locale, onChange,
}: {
  label: string
  value: SignKey
  locale: string
  onChange: (v: SignKey) => void
}) {
  return (
    <label className="block">
      <span className="text-xs text-muted">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as SignKey)}
        className="mt-1 w-full rounded-card border border-brand-100 bg-white p-3 font-display text-ink outline-none focus:border-brand-500"
      >
        {ZODIAC_SIGNS.map((s) => (
          <option key={s.key} value={s.key}>
            {s.symbol} {signName(s.key as SignKey, locale)}
          </option>
        ))}
      </select>
    </label>
  )
}
