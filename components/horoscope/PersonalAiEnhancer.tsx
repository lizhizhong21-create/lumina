'use client'

// 个人星盘 AI 增强层：页面秒开后异步请求，绝不阻塞首屏与 SEO 底座。
// 有出生档案的登录用户会额外看到 Astra 依据真实月亮/上升/当日相位写下的专属文字。
import { useEffect, useState } from 'react'
import { LocaleLink } from '@/components/layout/LocaleLink'
import { FUNNEL_EVENTS, trackEvent } from '@/lib/funnel'

type AiDimension = { key: string; body: string }
type AiContent = {
  dimensions: AiDimension[]
  ritualCard: { name: string; meaning: string }
  luckySign: string
}

const DIM_LABELS: Record<string, { en: string; zh: string }> = {
  personal_life: { en: 'Personal life', zh: '个人生活' },
  career: { en: 'Career', zh: '事业' },
  health: { en: 'Energy & rest', zh: '精力与休息' },
  mood: { en: 'Emotional tone', zh: '情绪' },
  travel: { en: 'Places & movement', zh: '出行' },
  luck: { en: 'Momentum', zh: '运势节奏' },
}

export default function PersonalAiEnhancer({
  locale,
  sign,
  enabled,
  isPro,
  freeCount,
}: {
  locale: string
  sign: string
  enabled: boolean
  isPro: boolean
  freeCount: number
}) {
  const [content, setContent] = useState<AiContent | null>(null)
  const [loading, setLoading] = useState(false)
  const zh = locale === 'zh'

  useEffect(() => {
    if (!enabled) return
    let alive = true
    setContent(null)
    setLoading(true)
    fetch('/api/horoscope/personal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sign, locale }),
    })
      .then((r) => r.json())
      .then((d) => {
        if (alive && d?.ok && d.content?.dimensions?.length) setContent(d.content as AiContent)
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [enabled, sign, locale])

  // 所有 Hook 必须在条件返回之前调用，避免 React #310
  const visible = content ? (isPro ? content.dimensions : content.dimensions.slice(0, freeCount)) : []
  const hasMore = Boolean(content && !isPro && content.dimensions.length > freeCount)

  useEffect(() => {
    if (hasMore) trackEvent(FUNNEL_EVENTS.PAYWALL_VIEW, { surface: 'personal_ai', sign })
  }, [hasMore, sign])

  if (!enabled || (!loading && !content)) return null

  return (
    <section className="mt-6 rounded-card border border-brand-200 bg-white/90 p-5 shadow-soft">
      <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-brand-600">
        ✦ {zh ? 'ASTRA · 只为你而写' : 'ASTRA · WRITTEN JUST FOR YOU'}
      </p>
      {!content ? (
        <p className="mt-2 text-sm text-muted">
          {zh ? 'Astra 正依据你的真实星盘撰写今日专属解读…' : 'Astra is writing a personal reading from your chart…'}
        </p>
      ) : (
        <>
          <h2 className="mt-2 font-display text-lg font-semibold text-ink">
            {zh ? '你的专属今日补充解读' : 'Your personal reading for today'}
          </h2>
          {isPro ? (
            <div className="mt-3 rounded-xl bg-brand-50/70 p-4">
              <p className="font-mono text-[11px] uppercase tracking-widest text-brand-600">
                {zh ? '今日幸运牌' : 'Your card today'} · {content.ritualCard.name}
              </p>
              <p className="mt-1.5 text-sm leading-7 text-ink/80">{content.ritualCard.meaning}</p>
              <p className="mt-2 text-xs leading-6 text-brand-700">{content.luckySign}</p>
            </div>
          ) : (
            <div className="mt-3 rounded-xl border border-brand-100 bg-brand-50/50 p-4 text-center">
              <p className="font-mono text-[11px] uppercase tracking-widest text-brand-600">
                ✦ {zh ? 'Astra 专属塔罗与幸运指引 · Pro' : 'Personal tarot & lucky sign · Pro'}
              </p>
              <p className="mt-1.5 text-xs leading-6 text-muted">
                {zh
                  ? '解锁今日为你抽出的塔罗牌、幸运指引与全部六个维度的 AI 解读。'
                  : 'Unlock your personal tarot card, lucky sign and all six AI dimensions.'}
              </p>
            </div>
          )}
          <div className="mt-4 space-y-3">
            {visible.map((d) => (
              <div key={d.key}>
                <h3 className="text-sm font-semibold text-ink">
                  {DIM_LABELS[d.key]?.[zh ? 'zh' : 'en'] || d.key}
                </h3>
                <p className="mt-1 text-sm leading-7 text-ink/80">{d.body}</p>
              </div>
            ))}
          </div>
          {hasMore && (
            <p className="mt-4 border-t border-brand-100 pt-3 text-xs text-muted">
              {zh ? '解锁其余维度与完整 AI 解读：' : 'Unlock the remaining dimensions and full AI reading: '}
              <LocaleLink href="/pricing" className="font-medium text-brand-600 underline">
                {zh ? '查看套餐 →' : 'See plans →'}
              </LocaleLink>
            </p>
          )}
        </>
      )}
    </section>
  )
}
