'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Check, Crown, Calendar, History, LogOut, AlertTriangle } from 'lucide-react'
import { cancelSubscription } from '@/app/actions/payments'
import { signOut } from '@/app/actions/auth'
import type { AccountData } from '@/lib/account'
import type { CheckoutActionResult } from '@/app/actions/payments'
import { cn } from '@/lib/utils'

const TXT: Record<string, Record<string, string>> = {
  en: {
    signIn: 'Sign in', pro: 'Pro member', free: 'Free plan', active: 'Active',
    trial: 'Trial', cancelEnd: 'Cancellation scheduled', expires: 'Access until',
    cancel: 'Cancel subscription', cancelHint: 'You keep access until the end of your period. No refund needed.',
    cancelConfirm: 'Cancel your subscription?', cancelYes: 'Yes, cancel at period end',
    cancelNo: 'Keep my subscription', cancelled: 'Subscription cancelled at period end',
    history: 'Report history', noReports: 'No reports yet', view: 'View',
    plans: 'Plans & billing', demo: 'Demo mode', demoHint: 'Connect accounts to enable real subscriptions.',
    logout: 'Sign out', checkSuccess: 'Payment successful — your plan is active.',
  },
  zh: {
    signIn: '登录', pro: 'Pro 会员', free: '免费版', active: '生效中',
    trial: '试用中', cancelEnd: '已预约退订', expires: '可使用至',
    cancel: '取消订阅', cancelHint: '你仍可使用到本计费周期结束，无需退款。',
    cancelConfirm: '确定要取消订阅吗？', cancelYes: '确定，到期后取消',
    cancelNo: '保留我的订阅', cancelled: '订阅将在周期末取消',
    history: '报告历史', noReports: '还没有报告', view: '查看',
    plans: '套餐与账单', demo: '演示模式', demoHint: '接入账号后可开通真实订阅。',
    logout: '退出登录', checkSuccess: '支付成功——套餐已生效。',
  },
}

export function AccountView({
  data,
  locale,
  checkoutStatus,
}: {
  data: AccountData
  locale: string
  checkoutStatus?: string | null
}) {
  const t = (k: string) => (TXT[locale] || TXT.en)[k] || TXT.en[k]
  const router = useRouter()
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  async function doCancel() {
    setBusy(true)
    const res = await cancelSubscription()
    setBusy(false)
    setConfirming(false)
    if (res.ok) {
      setMsg(t('cancelled'))
      router.refresh()
    } else {
      setMsg(res.error || 'Failed')
    }
  }

  function fmtDate(iso: string | null) {
    if (!iso) return '—'
    return new Date(iso).toLocaleDateString(locale === 'zh' ? 'zh-CN' : 'en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
    })
  }

  return (
    <div className="space-y-6">
      {checkoutStatus === 'success' && (
        <div className="rounded-card bg-brand-50 p-4 text-center text-sm text-brand-700">
          <Check size={16} className="mr-1 inline" /> {t('checkSuccess')}
        </div>
      )}
      {msg && (
        <div className="rounded-card bg-brand-50 p-4 text-center text-sm text-brand-700">{msg}</div>
      )}

      {/* 订阅状态卡 */}
      <section className="card-soft p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className={cn(
              'flex h-11 w-11 items-center justify-center rounded-full',
              data.isPro ? 'bg-gradient-to-br from-brand-500 to-accent-500 text-white' : 'bg-brand-50 text-brand-600'
            )}>
              <Crown size={20} />
            </span>
            <div>
              <h2 className="font-display text-xl text-ink">
                {data.isPro ? t('pro') : t('free')}
              </h2>
              <p className="text-xs text-muted">{data.email || t('signIn')}</p>
            </div>
          </div>
          {data.isPro && (
            <span className="rounded-full bg-brand-50 px-3 py-1 text-xs text-brand-700">
              {data.status === 'trialing' ? t('trial') : t('active')}
            </span>
          )}
        </div>

        {data.isPro && (
          <div className="mt-5 flex items-center gap-2 rounded-card bg-brand-50 px-4 py-3 text-sm text-ink">
            <Calendar size={16} className="text-brand-600" />
            {t('expires')}: {fmtDate(data.expiresAt)}
          </div>
        )}

        {data.demoMode && (
          <div className="mt-4 rounded-card border border-dashed border-brand-200 p-3 text-xs text-muted">
            <AlertTriangle size={14} className="mr-1 inline" /> {t('demo')}: {t('demoHint')}
          </div>
        )}
      </section>

      {/* 套餐入口 */}
      <section id="plans" className="card-soft p-6">
        <h2 className="font-display text-xl text-ink">{t('plans')}</h2>
        {!data.isPro && (
          <Link href="/pricing" className="btn-gradient mt-4 inline-flex">
            {locale === 'zh' ? '查看套餐' : 'See plans'}
          </Link>
        )}
      </section>

      {/* 显眼的一键退订入口（需求重点：避开 hint.app 的差评点） */}
      {data.isPro && !data.cancelAtPeriodEnd && (
        <section className="rounded-card border border-brand-100 bg-white p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-lg text-ink">{t('cancel')}</h2>
              <p className="mt-1 text-xs leading-6 text-muted">{t('cancelHint')}</p>
            </div>
            {!confirming ? (
              <button
                onClick={() => setConfirming(true)}
                className="shrink-0 rounded-full border border-accent-500 px-5 py-2 text-sm text-accent-600 transition-colors hover:bg-accent-500 hover:text-white"
              >
                {t('cancel')}
              </button>
            ) : (
              <div className="flex shrink-0 gap-2">
                <button onClick={doCancel} disabled={busy} className="rounded-full bg-accent-500 px-4 py-2 text-sm text-white disabled:opacity-60">
                  {busy ? '…' : t('cancelYes')}
                </button>
                <button onClick={() => setConfirming(false)} className="rounded-full border border-brand-100 px-4 py-2 text-sm text-muted">
                  {t('cancelNo')}
                </button>
              </div>
            )}
          </div>
          {confirming && <p className="mt-3 text-sm text-accent-600">{t('cancelConfirm')}</p>}
        </section>
      )}

      {data.cancelAtPeriodEnd && (
        <section className="rounded-card bg-brand-50 p-4 text-sm text-brand-700">
          {t('cancelEnd')} · {t('expires')}: {fmtDate(data.periodEnd)}
        </section>
      )}

      {/* 报告历史 */}
      <section className="card-soft p-6">
        <h2 className="flex items-center gap-2 font-display text-xl text-ink">
          <History size={18} className="text-brand-500" /> {t('history')}
        </h2>
        {data.reports.length === 0 ? (
          <p className="mt-3 text-sm text-muted">{t('noReports')}</p>
        ) : (
          <ul className="mt-4 divide-y divide-brand-100">
            {data.reports.map((r) => (
              <li key={r.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-mono text-sm text-ink">{r.slug}</p>
                  <p className="text-xs text-muted">{fmtDate(r.createdAt)}</p>
                </div>
                <Link href={`/reports/${r.slug}`} className="text-xs text-brand-600">{t('view')}</Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {data.loggedIn && (
        <form action={signOut} className="text-center">
          <button type="submit" className="inline-flex items-center gap-1 text-xs text-muted hover:text-brand-600">
            <LogOut size={14} /> {t('logout')}
          </button>
        </form>
      )}
    </div>
  )
}
