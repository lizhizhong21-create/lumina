'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { requestPasswordReset, updatePassword } from '@/app/actions/auth'

const COPY = {
  en: {
    forgotTitle: 'Reset your password',
    forgotSub: 'Enter your email and we will send you a secure reset link.',
    email: 'Email',
    send: 'Send reset link',
    sent: 'If an account exists for that email, a reset link is on its way. Check your inbox and spam folder.',
    back: 'Back to sign in',
    resetTitle: 'Choose a new password',
    resetSub: 'At least 6 characters.',
    password: 'New password',
    save: 'Save new password',
    saved: 'Password updated. You can now sign in with your new password.',
    expired: 'Reset link expired?',
  },
  zh: {
    forgotTitle: '重置密码',
    forgotSub: '输入注册邮箱，我们会发送一封安全的重置链接。',
    email: '邮箱',
    send: '发送重置链接',
    sent: '如果该邮箱已注册，重置链接已发送，请查看收件箱与垃圾邮件箱。',
    back: '返回登录',
    resetTitle: '设置新密码',
    resetSub: '至少 6 位字符。',
    password: '新密码',
    save: '保存新密码',
    saved: '密码已更新，现在可以用新密码登录。',
    expired: '链接已失效？',
  },
}

function Shell({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-canvas">
      <div className="mx-auto w-full max-w-md px-5 py-16">
        <div className="mb-8 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.35em] text-brand-600">Gelstrix</p>
          <h1 className="mt-3 font-display text-4xl text-ink">{title}</h1>
          <p className="mt-2 text-sm text-muted">{sub}</p>
        </div>
        {children}
      </div>
    </main>
  )
}

export function ForgotPasswordForm({ locale = 'en' }: { locale?: string }) {
  const t = locale === 'zh' ? COPY.zh : COPY.en
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setBusy(true)
    setError('')
    setMsg('')
    const res = await requestPasswordReset(new FormData(e.currentTarget))
    if (res.error) setError(res.error)
    else setMsg(t.sent)
    setBusy(false)
  }

  return (
    <Shell title={t.forgotTitle} sub={t.forgotSub}>
      <form onSubmit={submit} className="card-soft space-y-4 p-8">
        <div>
          <label htmlFor="reset-email" className="mb-1 block text-sm font-medium text-ink">{t.email}</label>
          <input
            id="reset-email" name="email" type="email" autoComplete="email" required
            className="w-full min-h-11 rounded-xl border border-brand-100 bg-canvas px-4 py-3 text-ink outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            placeholder="you@example.com"
          />
        </div>
        <div aria-live="polite">
          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          {msg && <p className="rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-700">{msg}</p>}
        </div>
        <button type="submit" disabled={busy} className="btn-gradient w-full disabled:opacity-60">
          {busy ? '…' : t.send}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        <Link href="/login" className="inline-flex min-h-11 items-center font-medium text-brand-600 hover:underline">
          ← {t.back}
        </Link>
      </p>
    </Shell>
  )
}

export function ResetPasswordForm({ locale = 'en' }: { locale?: string }) {
  const t = locale === 'zh' ? COPY.zh : COPY.en
  const router = useRouter()
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const res = await updatePassword(new FormData(e.currentTarget))
    setBusy(false)
    if (res.error) setError(res.error)
    else {
      setMsg(t.saved)
      window.setTimeout(() => router.push('/account'), 1500)
    }
  }

  return (
    <Shell title={t.resetTitle} sub={t.resetSub}>
      <form onSubmit={submit} className="card-soft space-y-4 p-8">
        <div>
          <label htmlFor="new-password" className="mb-1 block text-sm font-medium text-ink">{t.password}</label>
          <input
            id="new-password" name="password" type="password" autoComplete="new-password" required minLength={6}
            className="w-full min-h-11 rounded-xl border border-brand-100 bg-canvas px-4 py-3 text-ink outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            placeholder="At least 6 characters"
          />
        </div>
        <div aria-live="polite">
          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          {msg && <p className="rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-700">{msg}</p>}
        </div>
        <button type="submit" disabled={busy} className="btn-gradient w-full disabled:opacity-60">
          {busy ? '…' : t.save}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        <Link href="/forgot-password" className="inline-flex min-h-11 items-center font-medium text-brand-600 hover:underline">
          {t.expired} →
        </Link>
      </p>
    </Shell>
  )
}
