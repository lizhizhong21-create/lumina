import type { Metadata } from 'next'
import { PlanCards } from '@/components/payments/PlanCards'
import { getLocale } from '@/lib/locale-server'
import { displayPlans, formatLocalPrice, hasLocalRate } from '@/lib/payments/pricing'
import { getCurrency } from '@/lib/payments/pricing-server'
import { uiCopy } from '@/lib/content/ui'
import { safeJsonLd, subscriptionOfferSchema } from '@/lib/seo/jsonld'

export const dynamic = 'force-dynamic'

import { pageMetadata } from '@/lib/content/seo-meta'

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('pricing')
}

export default async function PricingPage() {
  const [locale, currency] = await Promise.all([getLocale(), getCurrency()])
  const plans = displayPlans(currency)
  const u = uiCopy(locale)
  const billNote = u.billedInUsd
    .replace('{local}', hasLocalRate(currency) ? formatLocalPrice(999, currency) : '$9.99')
    .replace('{currency}', currency)

  return (
    <main className="min-h-screen bg-canvas pb-28">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(subscriptionOfferSchema()) }} />
      <div className="mx-auto max-w-4xl px-5 pt-12 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-brand-500">
          {u.pricingEyebrow}
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold text-ink">
          {u.pricingTitle}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted">
          {u.pricingSub}
        </p>
        <p className="mt-2 text-xs text-brand-600">✦ {billNote}</p>

        <div className="mt-10 text-left">
          <PlanCards plans={plans} currency={currency} locale={locale} />
        </div>
      </div>
    </main>
  )
}
