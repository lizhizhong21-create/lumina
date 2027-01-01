import type { Metadata } from 'next'
import Link from 'next/link'
import { AccountView } from '@/components/payments/AccountView'
import { getLocale } from '@/lib/locale-server'
import { getAccountData } from '@/lib/account'

export const metadata: Metadata = {
  title: 'Your Account',
  robots: { index: false, follow: false },
}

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

        {data.loggedIn && (
          <div className="card-soft mt-6 flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <h2 className="font-display text-lg text-ink">
                {locale === 'zh' ? '出生档案' : 'Birth profile'}
              </h2>
              <p className="mt-1 text-xs leading-6 text-muted">
                {locale === 'zh'
                  ? '修改出生日期、时间与地点后，星盘与专属解读会随之更新。'
                  : 'Edit your birth date, time and place — your chart and personal readings refresh automatically.'}
              </p>
            </div>
            <Link href="/onboarding" className="btn-ghost shrink-0 text-sm font-medium text-brand-600">
              {locale === 'zh' ? '修改日期与档案 →' : 'Edit birth details →'}
            </Link>
          </div>
        )}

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
