'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { LocaleLink } from '@/components/layout/LocaleLink'
import { signIn, signUp } from '@/app/actions/auth'
import { FUNNEL_EVENTS, trackEvent } from '@/lib/funnel'

type Mode = 'login' | 'signup'

export function AuthForm({ mode, locale = 'en', next }: { mode: Mode; locale?: string; next?: string }) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setMessage(null)
    setPending(true)
    const formData = new FormData(e.currentTarget)
    formData.set('locale', locale)
    if (next) formData.set('next', next)
    trackEvent(FUNNEL_EVENTS.AUTH_START, { mode })

    try {
      const result = mode === 'login' ? await signIn(formData) : await signUp(formData)
      if (result.error) {
        setError(result.error)
      } else if (mode === 'login') {
        // 优先回到来源页（如 /account、/pricing），否则进出生档案
        router.push(next ? `${prefix}${next}` : `${prefix}/onboarding`)
        router.refresh()
      } else {
        setMessage('Check your inbox to confirm your email address.')
      }
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setPending(false)
    }
  }

  const isSignup = mode === 'signup'
  const prefix = locale && locale !== 'en' ? `/${locale}` : ''

  return (
    <div className="mx-auto w-full max-w-md px-5 py-16">
      <div className="mb-8 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.35em] text-brand-500">Gelstrix</p>
        <h1 className="mt-3 font-display text-4xl text-ink">
          {isSignup ? 'Create your account' : 'Welcome back'}
        </h1>
        <p className="mt-2 text-sm text-muted">
          {isSignup
            ? 'Begin your gentle daily cosmic practice.'
            : 'Your stars are waiting.'}
        </p>
      </div>

      <form onSubmit={onSubmit} className="card-soft space-y-4 p-8">
        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium text-ink">Email</label>
          <input
            id="email" name="email" type="email" autoComplete="email" spellCheck={false} required
            className="w-full min-h-11 rounded-xl border border-brand-100 bg-canvas px-4 py-3 text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            placeholder="you@example.com"
          />
        </div>
        <div>
          <label htmlFor="password" className="mb-1 block text-sm font-medium text-ink">Password</label>
          <input
            id="password" name="password" type="password"
            autoComplete={isSignup ? 'new-password' : 'current-password'}
            required minLength={6}
            className="w-full min-h-11 rounded-xl border border-brand-100 bg-canvas px-4 py-3 text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            placeholder="At least 6 characters"
          />
        </div>

        <div aria-live="polite">
          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
          {message && <p className="rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-700">{message}</p>}
        </div>

        <button type="submit" disabled={pending} className="btn-gradient w-full disabled:opacity-60">
          {pending ? 'Please wait…' : isSignup ? 'Create account' : 'Sign in'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        {isSignup ? 'Already have an account?' : 'New to Gelstrix?'}{' '}
        <LocaleLink href={isSignup ? '/login' : '/signup'} className="inline-flex min-h-11 items-center font-medium text-brand-600 hover:underline">
          {isSignup ? 'Sign in' : 'Create one'}
        </LocaleLink>
      </p>
      {!isSignup && (
        <p className="-mt-2 text-center text-xs text-muted">
          <LocaleLink href="/forgot-password" className="inline-flex min-h-11 items-center text-muted hover:text-brand-600 hover:underline">
            Forgot password?
          </LocaleLink>
        </p>
      )}
      <p className="mt-5 text-center text-[11px] leading-5 text-muted">
        ✦ Cancel anytime in one tap · 7-day refund · Your birth data is private and never sold.
      </p>
    </div>
  )
}
