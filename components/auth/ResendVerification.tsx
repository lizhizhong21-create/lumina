'use client'

import { useState } from 'react'
import { resendVerification } from '@/app/actions/auth'

export function ResendVerification({ locale = 'en' }: { locale?: string }) {
  const [email, setEmail] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const zh = locale === 'zh'

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setMsg('')
    const fd = new FormData()
    fd.set('email', email)
    const res = await resendVerification(fd)
    setMsg(res.error || (zh ? '验证邮件已重新发送，请查收收件箱。' : 'Confirmation email resent. Please check your inbox.'))
    setBusy(false)
  }

  return (
    <form onSubmit={submit} className="mx-auto mt-3 flex max-w-md flex-wrap items-center justify-center gap-2">
      <label htmlFor="resend-email" className="sr-only">{zh ? '注册邮箱' : 'Your signup email'}</label>
      <input
        id="resend-email"
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder={zh ? '输入注册邮箱' : 'Your signup email'}
        className="min-h-11 flex-1 rounded-full border border-brand-200 bg-white px-4 text-xs text-ink outline-none focus:ring-2 focus:ring-brand-500"
      />
      <button type="submit" disabled={busy} className="inline-flex min-h-11 items-center rounded-full bg-brand-600 px-4 text-xs font-medium text-white disabled:opacity-60">
        {busy ? '…' : zh ? '重发验证邮件' : 'Resend confirmation'}
      </button>
      {msg && <p className="w-full text-xs" aria-live="polite">{msg}</p>}
    </form>
  )
}
