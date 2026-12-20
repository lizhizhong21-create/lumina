import Link from 'next/link'
import { AccountView } from '@/components/payments/AccountView'
import { getLocale } from '@/lib/locale-server'
import { getAccountData } from '@/lib/account'

export const dynamic = 'force-dynamic'

export default async function AccountPage({
  searchParams,
}: {
  searchParams: { checkout?: string }
}) {
  const [locale, data] = await Promise.all([getLocale(), getAccountData()])

  return (
    <main className="min-h-screen bg-canvas pb-28">
      <div className="mx-auto max-w-2xl px-5 pt-10">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-brand-500">
          Account
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold text-ink">
          {locale === 'zh' ? '你的账户' : 'Your account'}
        </h1>

        {!data.loggedIn && (
          <div className="card-soft mt-6 p-6 text-center">
            <p className="text-sm text-muted">
              {locale === 'zh' ? '登录后查看订阅与报告历史。' : 'Sign in to see your plan and report history.'}
            </p>
            <Link href="/login?next=/account" className="btn-gradient mt-4 inline-flex">
              {locale === 'zh' ? '登录 / 注册' : 'Sign in / Sign up'}
            </Link>
          </div>
        )}

        <div className="mt-6">
          <AccountView data={data} locale={locale} checkoutStatus={searchParams.checkout} />
        </div>
      </div>
    </main>
  )
}
