'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { confirmDemoPayment } from '@/app/actions/demo-checkout'

export function DemoCheckoutButton({
  session, purpose, product,
}: {
  session: string
  purpose: string
  product: string
}) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function confirm() {
    setBusy(true)
    setError('')
    const res = await confirmDemoPayment({ session, purpose, product })
    if (res.ok) {
      router.push('/account?checkout=success')
    } else {
      setError(res.error || 'Failed')
      setBusy(false)
    }
  }

  return (
    <div className="mt-6">
      <button onClick={confirm} disabled={busy} className="btn-gradient w-full disabled:opacity-60">
        {busy ? '处理中…' : '确认支付（演示）'}
      </button>
      {error && <p className="mt-2 text-xs text-accent-600">{error}</p>}
    </div>
  )
}
