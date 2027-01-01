'use client'

import { useState } from 'react'
import { submitSupportTicket, type SupportErrorCode } from '@/app/actions/support'

const COPY = {
  en: {
    title: 'Contact support',
    sub: 'Refunds, billing, account access or a problem with a reading — tell us and we will reply by email within one business day.',
    email: 'Your email (the one you signed up with)',
    topic: 'Topic',
    topics: {
      refund: 'Refund request (7-day policy)',
      billing: 'Billing or subscription',
      account: 'Account / password / login',
      report: 'A report or reading problem',
      general: 'Something else',
    },
    message: 'How can we help?',
    messageHint: 'Include the transaction date or report name if relevant. At least 10 characters.',
    send: 'Send request',
    sent: 'Thank you — we received your request and will reply by email within one business day.',
    again: 'Send another request',
    privacy: 'We only use your email to answer this request. See our Privacy Policy.',
    errors: {
      invalid_email: 'Please enter a valid email address.',
      too_short: 'Please add a few more details (at least 10 characters).',
      too_long: 'Please keep your message under 2000 characters.',
      unavailable: 'Support is temporarily unavailable. Please try again later.',
      rate_limited: 'You have already sent several requests today. Our team will reply to the latest one.',
      failed: 'Could not send your request. Please try again.',
    },
  },
  zh: {
    title: '联系客服',
    sub: '退款、账单、账号访问或解读异常 —— 告诉我们，我们会在一个工作日内通过邮件回复。',
    email: '你的邮箱（注册时使用的那个）',
    topic: '问题类型',
    topics: {
      refund: '退款申请（7 天政策）',
      billing: '账单或订阅',
      account: '账号 / 密码 / 登录',
      report: '报告或解读问题',
      general: '其他',
    },
    message: '需要什么帮助？',
    messageHint: '如涉及订单，请附上扣款日期或报告名称。至少 10 个字符。',
    send: '提交请求',
    sent: '已收到你的请求，我们会在一个工作日内通过邮件回复。',
    again: '再提交一条',
    privacy: '我们只用你的邮箱回复本次请求，详见隐私政策。',
    errors: {
      invalid_email: '请输入有效的邮箱地址。',
      too_short: '请再补充一些细节（至少 10 个字符）。',
      too_long: '留言请控制在 2000 个字符以内。',
      unavailable: '客服暂时不可用，请稍后再试。',
      rate_limited: '你今天已经提交过多条请求，我们会回复最新的一条。',
      failed: '请求发送失败，请重试。',
    },
  },
}

export function SupportForm({ locale = 'en', defaultEmail = '' }: { locale?: string; defaultEmail?: string }) {
  const t = locale === 'zh' ? COPY.zh : COPY.en
  const [error, setError] = useState<SupportErrorCode | ''>('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const fd = new FormData(e.currentTarget)
    fd.set('locale', locale)
    const res = await submitSupportTicket(fd)
    setBusy(false)
    if (res.error) setError(res.error)
    else setSent(true)
  }

  if (sent) {
    return (
      <div className="card-soft p-8 text-center" role="status">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-brand-600">✦ Gelstrix</p>
        <p className="mt-4 text-sm leading-7 text-ink">{t.sent}</p>
        <button type="button" onClick={() => setSent(false)} className="btn-ghost mt-5">
          {t.again}
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={submit} className="card-soft space-y-4 p-7">
      {/* 蜜罐字段：对真人隐藏，阻止自动化垃圾提交 */}
      <div aria-hidden="true" className="hidden">
        <label htmlFor="support-website">Website</label>
        <input id="support-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div>
        <label htmlFor="support-email" className="mb-1 block text-sm font-medium text-ink">{t.email}</label>
        <input
          id="support-email" name="email" type="email" required defaultValue={defaultEmail} autoComplete="email"
          className="w-full min-h-11 rounded-xl border border-brand-100 bg-canvas px-4 py-3 text-ink outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          placeholder="you@example.com"
        />
      </div>
      <div>
        <label htmlFor="support-topic" className="mb-1 block text-sm font-medium text-ink">{t.topic}</label>
        <select
          id="support-topic" name="topic" defaultValue="general"
          className="w-full min-h-11 rounded-xl border border-brand-100 bg-canvas px-4 py-3 text-ink outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          {Object.entries(t.topics).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="support-message" className="mb-1 block text-sm font-medium text-ink">{t.message}</label>
        <textarea
          id="support-message" name="message" required minLength={10} maxLength={2000} rows={5}
          className="w-full rounded-xl border border-brand-100 bg-canvas px-4 py-3 text-ink outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        />
        <p className="mt-1 text-xs text-muted">{t.messageHint}</p>
      </div>
      <div aria-live="polite">
        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {t.errors[error]}
          </p>
        )}
      </div>
      <button type="submit" disabled={busy} className="btn-gradient w-full disabled:opacity-60">
        {busy ? '…' : t.send}
      </button>
      <p className="text-center text-[11px] leading-5 text-muted">{t.privacy}</p>
    </form>
  )
}
