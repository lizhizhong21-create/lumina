import type { Metadata } from 'next'
import { SupportForm } from '@/components/support/SupportForm'
import { getLocale } from '@/lib/locale-server'
import { getAccountData } from '@/lib/account'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Contact support',
  description: 'Refunds, billing, account access or a problem with a reading — contact the Gelstrix team. We reply by email within one business day.',
}

export default async function SupportPage() {
  const [locale, account] = await Promise.all([getLocale(), getAccountData()])
  const zh = locale === 'zh'

  return (
    <main className="min-h-screen bg-canvas pb-28">
      <div className="mx-auto max-w-xl px-5 pt-12">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-brand-600">✦ Gelstrix</p>
        <h1 className="mt-3 font-display text-4xl font-semibold text-ink">
          {zh ? '联系客服' : 'Contact support'}
        </h1>
        <p className="mt-3 text-sm leading-7 text-muted">
          {zh
            ? '退款、账单、账号访问或解读异常 —— 告诉我们，我们会在一个工作日内通过邮件回复。'
            : 'Refunds, billing, account access or a problem with a reading — tell us and we will reply by email within one business day.'}
        </p>
        <div className="mt-7">
          <SupportForm locale={locale} defaultEmail={account.email || ''} />
        </div>
      </div>
    </main>
  )
}
