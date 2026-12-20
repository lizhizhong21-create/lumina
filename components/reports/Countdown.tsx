'use client'

import { useEffect, useState } from 'react'
import { StardustLoader } from './StardustLoader'

const LABELS: Record<string, string> = {
  en: 'Your report is being prepared',
  zh: '你的报告正在准备中',
  id: 'Laporan Anda sedang disiapkan',
  ar: 'تقريرك قيد التحضير',
  sw: 'Ripoti yako inatayarishwa',
  ms: 'Laporan anda sedang disediakan',
}

function parts(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  return { h, m, s }
}

/** 倒计时：按 deliver_at 实时刷新，到期自动调用 onReady（父组件切换到内容视图）。 */
export function Countdown({
  deliverAt,
  locale = 'en',
  onReady,
}: {
  deliverAt: string
  locale?: string
  onReady?: () => void
}) {
  const [now, setNow] = useState(() => Date.now())
  const target = new Date(deliverAt).getTime()

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    if (now >= target) onReady?.()
  }, [now, target, onReady])

  const { h, m, s } = parts(target - now)
  const pad = (n: number) => String(n).padStart(2, '0')

  return (
    <div className="card-soft mt-6 p-6">
      <StardustLoader label={LABELS[locale] || LABELS.en} />
      <div className="mt-4 flex items-center justify-center gap-3 font-mono text-2xl text-ink">
        <span className="flex flex-col items-center"><span>{pad(h)}</span><span className="text-[10px] text-muted">hrs</span></span>
        <span className="text-brand-500">:</span>
        <span className="flex flex-col items-center"><span>{pad(m)}</span><span className="text-[10px] text-muted">min</span></span>
        <span className="text-brand-500">:</span>
        <span className="flex flex-col items-center"><span>{pad(s)}</span><span className="text-[10px] text-muted">sec</span></span>
      </div>
      <p className="mt-4 text-center text-xs text-muted">
        Great things take a little time. We’ll be right here when it’s ready.
      </p>
    </div>
  )
}
