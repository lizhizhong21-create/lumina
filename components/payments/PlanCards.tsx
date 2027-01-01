'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check } from 'lucide-react'
import { startCheckout } from '@/app/actions/payments'
import type { CheckoutPurpose } from '@/lib/payments'
import type { CheckoutActionResult } from '@/app/actions/payments'
import { cn } from '@/lib/utils'
import { uiCopy } from '@/lib/content/ui'
import { formatLocalPrice, hasLocalRate } from '@/lib/payments/pricing'
import { FUNNEL_EVENTS, trackEvent } from '@/lib/funnel'

const FEATURES_EN = [
  'All six daily horoscope dimensions, for all 12 signs',
  'Personal AI tarot card & lucky sign every day',
  'All 12 in-depth AI reports unlocked',
  'Generate readings for any birth date — yourself or someone else',
  'Cancel anytime in one tap',
]

const FEATURES_ZH = [
  '每日全部六个运势维度，12 星座自由切换',
  '每日专属 AI 塔罗牌与幸运指引',
  '12 份深度 AI 报告全部解锁',
  '支持输入任意出生日期，为自己或他人生成',
  '一键随时取消',
]

const PLAN_LABELS_ZH: Record<string, string> = {
  trial_7d: '7 天试用', pro_monthly: '月度', pro_yearly: '年度',
}

// 套餐专属 CTA：让用户点之前就知道「点了会发生什么」，而不是三个一模一样的「选择方案」
const PLAN_CTA: Record<string, { en: string; zh: string }> = {
  trial_7d: { en: 'Start my $1 trial', zh: '开始 $1 试用' },
  pro_monthly: { en: 'Go monthly', zh: '选择月度' },
  pro_yearly: { en: 'Go yearly · save 33%', zh: '选择年度 · 省 33%' },
}

const TRUST_ROW = {
  en: 'Secure checkout by Airwallex · 7-day refund · cancel in one tap',
  zh: 'Airwallex 安全收银 · 7 天退款 · 一键取消',
}

export function PlanCards({
  plans,
  currency,
  locale,
  compact = false,
}: {
  plans: Array<{
    code: string
    months: string
    price: string
    unit: string
    badge?: string
    perMonth?: string
    usdPrice?: string
    localApprox?: string
  }>
  currency: string
  locale: string
  compact?: boolean
}) {
  const router = useRouter()
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState('')
  const u = uiCopy(locale)
  const prefix = locale && locale !== 'en' ? `/${locale}` : ''
  const features = locale === 'zh' ? FEATURES_ZH : FEATURES_EN

  useEffect(() => {
    trackEvent(FUNNEL_EVENTS.PRICING_VIEW, { compact })
  }, [compact])

  async function subscribe(code: string) {
    setBusy(code)
    setError('')
    trackEvent(FUNNEL_EVENTS.CHECKOUT_START, { purpose: 'plan', product: code })
    const res: CheckoutActionResult = await startCheckout({
      purpose: 'plan' as CheckoutPurpose,
      productCode: code,
      currency,
      locale,
    })
    if (res.ok && res.redirectUrl) {
      router.push(res.redirectUrl)
    } else if (res.errorCode === 'need_login') {
      router.push(`${prefix}/login?next=/pricing`)
    } else {
      setError(res.error || 'Something went wrong')
      setBusy(null)
    }
  }

  return (
    <div>
      <div className={cn('grid gap-4', compact ? 'md:grid-cols-3' : 'md:grid-cols-3')}>
        {plans.map((plan) => {
          const featured = plan.code === 'pro_yearly'
          return (
            <div
              key={plan.code}
              className={cn(
                'card-soft flex flex-col p-6',
                featured && 'border-2 border-brand-500'
              )}
            >
              {plan.badge && (
                <span className={cn(
                  'mb-3 inline-block w-fit rounded-full px-3 py-1 text-xs',
                  featured
                    ? 'bg-gradient-to-r from-brand-500 to-accent-500 text-white'
                    : 'bg-brand-50 text-brand-700'
                )}>
                  {locale === 'zh'
                    ? ({ 'Start here': '从这里开始', 'Best value': '最划算' }[plan.badge] || plan.badge)
                    : plan.badge}
                </span>
              )}
              <h3 className="font-display text-xl text-ink">
                {locale === 'zh' ? PLAN_LABELS_ZH[plan.code] : plan.months}
              </h3>
              <p className="mt-3">
                <span className="font-mono text-3xl text-ink">{plan.price}</span>
                <span className="ml-1.5 text-[11px] text-muted">USD</span>
              </p>
              {plan.localApprox && (
                <p className="mt-1 text-xs text-brand-600">{plan.localApprox}</p>
              )}
              <p className="mt-1 text-xs text-muted">{plan.unit}</p>
              {plan.perMonth && <p className="mt-1 text-xs text-accent-600">{plan.perMonth}</p>}

              <button
                onClick={() => subscribe(plan.code)}
                disabled={busy === plan.code}
                className={cn(
                  'mt-5 w-full rounded-full px-5 py-3 text-sm font-medium transition-transform disabled:opacity-60',
                  featured
                    ? 'btn-gradient'
                    : 'border border-brand-500 text-brand-600 hover:-translate-y-0.5'
                )}
              >
                {busy === plan.code ? u.processing : (PLAN_CTA[plan.code]?.[locale === 'zh' ? 'zh' : 'en'] || u.choosePlan)}
              </button>
              {/* 信任信号紧贴按钮，而不是留在页脚：这是点击前最后一刻的顾虑 */}
              <p className="mt-2 text-center text-[11px] leading-5 text-muted">
                {locale === 'zh' ? TRUST_ROW.zh : TRUST_ROW.en}
              </p>
            </div>
          )
        })}
      </div>

      {!compact && (
        <ul className="mx-auto mt-8 max-w-md space-y-2">
          {features.map((f) => (
            <li key={f} className="flex items-center gap-2 text-sm text-ink/80">
              <Check size={16} className="shrink-0 text-accent-600" /> {f}
            </li>
          ))}
        </ul>
      )}

      {error && <p className="mt-4 text-center text-sm text-accent-600">{error}</p>}
      <p className="mt-6 text-center text-xs leading-relaxed text-muted">
        {u.billedInUsd
          .replace('{local}', hasLocalRate(currency) ? formatLocalPrice(999, currency) : '$9.99')
          .replace('{currency}', currency)}
        {' · '}
        {u.trustLine}
      </p>
    </div>
  )
}
