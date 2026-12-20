import type { Metadata } from 'next'
import { PlanCards } from '@/components/payments/PlanCards'
import { getLocale } from '@/lib/locale-server'
import { displayPlans, getCurrency } from '@/lib/payments/pricing'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Pricing',
  description: 'Start with a $1 trial. Pro plans at $9.99/month or $79.99/year. Cancel anytime in one tap.',
  // hreflang / canonical 由 layout 统一注入
}

export default async function PricingPage() {
  const [locale, currency] = await Promise.all([getLocale(), getCurrency()])
  const plans = displayPlans(currency)

  return (
    <main className="min-h-screen bg-canvas pb-28">
      <div className="mx-auto max-w-4xl px-5 pt-12 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-brand-500">
          Simple pricing
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold text-ink">
          {locale === 'zh' ? '选择适合你的方案' : 'A companion for every day'}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted">
          {locale === 'zh'
            ? '从 $1 试用开始，看看这些温柔的解读是否适合你。随时可以取消。'
            : 'Start with a $1 trial and see if these gentle readings feel right for you. Cancel whenever you like.'}
        </p>
        <p className="mt-2 text-xs text-muted">Prices shown in {currency}</p>

        <div className="mt-10 text-left">
          <PlanCards plans={plans} currency={currency} locale={locale} />
        </div>
      </div>
    </main>
  )
}
