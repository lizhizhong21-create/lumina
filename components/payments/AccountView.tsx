'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Check, Crown, Calendar, History, LogOut, AlertTriangle } from 'lucide-react'
import { cancelSubscription } from '@/app/actions/payments'
import { signOut } from '@/app/actions/auth'
import type { AccountData } from '@/lib/account'
import type { CheckoutActionResult } from '@/app/actions/payments'
import { cn } from '@/lib/utils'
import { FUNNEL_EVENTS, trackEvent } from '@/lib/funnel'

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
    checkCancelled: 'Checkout was cancelled — no charge was made. You can return to plans whenever you are ready.',
    backPlans: 'Back to plans',
    nextTitle: 'Your Pro is active — start here',
    next1: 'Read today’s full six-dimension reading',
    next2: 'Draw your daily tarot card',
    next3: 'Generate your first in-depth report (any birth date)',
    nextHint: 'Everything above is unlocked on every device. Need help? Use our support form — we reply within one business day.',
    support: 'Contact support',
    trialNotice: 'Your trial ends {date}, then $9.99/month. Cancel in one tap before then and you are not charged again.',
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
    checkCancelled: '支付已取消，未产生任何扣款。需要时可随时返回套餐页。',
    backPlans: '返回套餐页',
    nextTitle: 'Pro 已生效 —— 从这里开始',
    next1: '阅读今日完整六维度运势',
    next2: '抽取你的今日塔罗牌',
    next3: '生成第一份深度报告（可填任意出生日期）',
    nextHint: '以上内容在所有设备均已解锁。需要帮助？使用站内支持表单，我们会在一个工作日内回复。',
    support: '联系客服',
    trialNotice: '你的试用将于 {date} 结束，之后 $9.99/月。在此之前一键取消即可，不会再次扣款。',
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

  useEffect(() => {
    if (checkoutStatus === 'success') trackEvent(FUNNEL_EVENTS.CHECKOUT_SUCCESS)
  }, [checkoutStatus])

  async function doCancel() {
    setBusy(true)
    trackEvent(FUNNEL_EVENTS.SUBSCRIPTION_CANCEL)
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
    // 固定 UTC：避免服务端(UTC)与浏览器(本地时区)跨日导致 React 水合不一致
    return new Date(iso).toLocaleDateString(locale === 'zh' ? 'zh-CN' : 'en-US', {
      year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC',
    })
  }

  return (
    <div className="space-y-6">
      {checkoutStatus === 'success' && (
        <div className="rounded-card bg-brand-50 p-4 text-center text-sm text-brand-700" role="status">
          <Check size={16} className="mr-1 inline" /> {t('checkSuccess')}
        </div>
      )}
      {/* 支付后的下一步：不要让付费用户在「谢谢」页断头，明确告知已解锁什么、现在该做什么 */}
      {checkoutStatus === 'success' && data.isPro && (
        <section className="card-soft p-6" aria-labelledby="next-steps-title">
          <h2 id="next-steps-title" className="font-display text-xl text-ink">{t('nextTitle')}</h2>
          <ul className="mt-3 space-y-2 text-sm text-ink">
            <li className="flex items-start gap-2"><Check size={16} className="mt-0.5 shrink-0 text-accent-600" /> {t('next1')}</li>
            <li className="flex items-start gap-2"><Check size={16} className="mt-0.5 shrink-0 text-accent-600" /> {t('next2')}</li>
            <li className="flex items-start gap-2"><Check size={16} className="mt-0.5 shrink-0 text-accent-600" /> {t('next3')}</li>
          </ul>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/horoscope" className="btn-gradient">{t('next1')} →</Link>
            <Link href="/reports" className="btn-ghost">{t('next3')}</Link>
          </div>
          <p className="mt-4 text-xs leading-6 text-muted">{t('nextHint')}</p>
          <Link href="/support" className="mt-1 inline-flex min-h-11 items-center text-xs font-medium text-brand-600 hover:underline">
            {t('support')} →
          </Link>
        </section>
      )}
      {/* 试用续费透明化：提前告知扣费时间与取消方式，降低拒付/退款与差评 */}
      {data.isPro && data.status === 'trialing' && data.periodEnd && !data.cancelAtPeriodEnd && (
        <div className="rounded-card border border-brand-200 bg-white p-4 text-sm leading-6 text-ink" role="status">
          {t('trialNotice').replace('{date}', fmtDate(data.periodEnd))}
        </div>
      )}
      {checkoutStatus === 'cancelled' && (
        <div className="rounded-card border border-brand-200 bg-white p-4 text-center text-sm text-ink" role="status">
          <p>{t('checkCancelled')}</p>
          <Link href="/pricing" className="btn-ghost mt-3">{t('backPlans')}</Link>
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
                className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full border border-accent-500 px-5 py-2 text-sm text-accent-600 transition-colors hover:bg-accent-500 hover:text-white"
              >
                {t('cancel')}
              </button>
            ) : (
              <div className="flex shrink-0 gap-2">
                <button onClick={doCancel} disabled={busy} className="inline-flex min-h-11 items-center justify-center rounded-full bg-accent-600 px-4 py-2 text-sm text-white disabled:opacity-60">
                  {busy ? '…' : t('cancelYes')}
                </button>
                <button onClick={() => setConfirming(false)} className="inline-flex min-h-11 items-center justify-center rounded-full border border-brand-100 px-4 py-2 text-sm text-muted">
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
                  <p className="text-xs text-muted">
                    {fmtDate(r.createdAt)}{r.subject ? ` · ${r.subject}` : ''}
                  </p>
                </div>
                <Link href={`/reports/${r.slug}?report=${r.id}`} className="inline-flex min-h-11 min-w-11 items-center justify-end text-xs text-brand-600">{t('view')}</Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {data.loggedIn && (
        <form action={signOut} className="text-center">
          <button type="submit" className="inline-flex min-h-11 items-center gap-1 px-3 text-xs text-muted hover:text-brand-600">
            <LogOut size={14} /> {t('logout')}
          </button>
        </form>
      )}
    </div>
  )
}
