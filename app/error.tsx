'use client'

import { useEffect } from 'react'
import Link from 'next/link'

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // 生产环境只记录摘要，避免把用户输入或敏感数据写进 console
    console.error('Gelstrix page error:', error.digest || error.message)
  }, [error])

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-canvas px-5 py-16">
      <div className="card-soft max-w-md p-9 text-center" role="alert">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-brand-600">✦ Astra</p>
        <h1 className="mt-4 font-display text-4xl font-semibold text-ink">
          Something went wrong
        </h1>
        <p className="mt-3 text-sm leading-7 text-muted">
          The sky is a little cloudy right now. Your account and readings are safe — please try again in a moment.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className="btn-gradient">
            Try again ✦
          </button>
          <Link href="/" className="btn-ghost">
            Back to home
          </Link>
        </div>
      </div>
    </main>
  )
}
