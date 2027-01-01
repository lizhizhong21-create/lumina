'use client'

import { useEffect } from 'react'
import { Sparkles, Check } from 'lucide-react'
import { LocaleLink } from '@/components/layout/LocaleLink'
import { uiCopy } from '@/lib/content/ui'
import { formatLocalPrice, hasLocalRate } from '@/lib/payments/pricing'
import { FUNNEL_EVENTS, trackEvent } from '@/lib/funnel'

const FEATURES_EN = [
  'All six daily dimensions, every day',
  'Daily tarot card & lucky sign',
  '12 in-depth AI reports',
  'Cancel anytime in one tap',
]

const FEATURES_ZH = [
  '每日全部六个维度',
  '每日塔罗牌与幸运指引',
  '12 份深度 AI 报告',
  '一键随时取消',
]

/** 付费墙升级卡：明确 USD 结算 + 本地约合价、一键取消与 7 天退款，降低新兴市场支付顾虑。 */
export function PaywallGate({ locale = 'en', currency = 'USD' }: { locale?: string; currency?: string }) {
  const u = uiCopy(locale)
  const localTrial = hasLocalRate(currency) ? ` (≈ ${formatLocalPrice(100, currency)})` : ''
  const features = locale === 'zh' ? FEATURES_ZH : FEATURES_EN

  useEffect(() => {
    trackEvent(FUNNEL_EVENTS.PAYWALL_VIEW, { surface: 'daily' })
  }, [])

  return (
    <div className="relative -mt-6 rounded-card border border-brand-100 bg-white p-7 text-center shadow-lift">
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-accent-500 text-white">
        <Sparkles size={22} />
      </span>
      <h2 className="mt-4 font-display text-2xl text-ink">{u.paywallTitle}</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">{u.paywallBody}</p>

      <ul className="mx-auto mt-5 max-w-xs space-y-2 text-left">
        {features.map((perk) => (
          <li key={perk} className="flex items-center gap-2 text-sm text-ink/80">
            <Check size={16} className="shrink-0 text-accent-600" />
            {perk}
          </li>
        ))}
      </ul>

      <LocaleLink
        href="/pricing"
        className="btn-gradient mt-6 w-full"
        onClick={() => trackEvent(FUNNEL_EVENTS.PRICING_VIEW, { source: 'paywall' })}
      >
        {u.paywallCta}{localTrial}
      </LocaleLink>
      <p className="mt-3 text-xs text-muted">{u.paywallNote}</p>
      <p className="mt-2 text-[11px] text-muted">✦ {u.trustLine}</p>
    </div>
  )
}
