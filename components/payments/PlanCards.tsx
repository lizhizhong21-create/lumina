'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check, Sparkles } from 'lucide-react'
import { startCheckout } from '@/app/actions/payments'
import type { CheckoutPurpose } from '@/lib/payments'
import type { CheckoutActionResult } from '@/app/actions/payments'
import { cn } from '@/lib/utils'

const FEATURES = [
  'All six daily horoscope dimensions',
  'Daily tarot card & lucky sign',
  'All 12 in-depth AI reports',
  'Unlimited compatibility readings',
  'Cancel anytime in one tap',
]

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
  }>
  currency: string
  locale: string
  compact?: boolean
}) {
  const router = useRouter()
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState('')

  async function subscribe(code: string) {
    setBusy(code)
    setError('')
    const res: CheckoutActionResult = await startCheckout({
      purpose: 'plan' as CheckoutPurpose,
      productCode: code,
      currency,
      locale,
    })
    if (res.ok && res.redirectUrl) {
      router.push(res.redirectUrl)
    } else if (res.errorCode === 'need_login') {
      router.push('/login?next=/pricing')
    } else {
      setError(res.error || 'Something went wrong')
      setBusy(null)
    }
  }

  return (
    <div>
      <div className={cn(
        'grid gap-4',
        compact ? 'md:grid-cols-3' : 'md:grid-cols-3'
      )}>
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
                  {plan.badge}
                </span>
              )}
              <h3 className="font-display text-xl text-ink">
                {locale === 'zh'
                  ? ({ trial_7d: '7 天试用', pro_monthly: '月度', pro_yearly: '年度' } as Record<string, string>)[plan.code]
                  : plan.months}
              </h3>
              <p className="mt-3">
                <span className="font-mono text-3xl text-ink">{plan.price}</span>
              </p>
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
                {busy === plan.code ? '处理中…' : 'Choose plan'}
              </button>
            </div>
          )
        })}
      </div>

      {!compact && (
        <ul className="mx-auto mt-8 max-w-md space-y-2">
          {FEATURES.map((f) => (
            <li key={f} className="flex items-center gap-2 text-sm text-ink/80">
              <Check size={16} className="text-accent-500" /> {f}
            </li>
          ))}
        </ul>
      )}

      {error && <p className="mt-4 text-center text-sm text-accent-600">{error}</p>}
      <p className="mt-6 text-center text-xs leading-relaxed text-muted">
        {locale === 'zh'
          ? '$1 试用 7 天后按 $9.99/月自动续费，可随时一键退订 · 7 天无理由退款'
          : '$1 trial then $9.99/month · Cancel anytime in one tap · 7-day refund'}
      </p>
    </div>
  )
}
