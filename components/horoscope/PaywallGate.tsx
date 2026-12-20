import Link from 'next/link'
import { Sparkles, Check } from 'lucide-react'

const PERKS = [
  'All six daily dimensions, every day',
  'Daily tarot card & lucky sign',
  '12 in-depth AI reports',
  'Cancel anytime in one tap',
]

/** 付费墙升级卡：盖在模糊内容下方，明确价格与无理由退款，退订入口显眼。 */
export function PaywallGate() {
  return (
    <div className="relative -mt-6 rounded-card border border-brand-100 bg-white p-7 text-center shadow-lift">
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-accent-500 text-white">
        <Sparkles size={22} />
      </span>
      <h2 className="mt-4 font-display text-2xl text-ink">Unlock your full daily guide</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
        You’ve read the free preview. Go deeper with all six dimensions, your daily tarot and more.
      </p>

      <ul className="mx-auto mt-5 max-w-xs space-y-2 text-left">
        {PERKS.map((perk) => (
          <li key={perk} className="flex items-center gap-2 text-sm text-ink/80">
            <Check size={16} className="shrink-0 text-accent-500" />
            {perk}
          </li>
        ))}
      </ul>

      <Link href="/account#plans" className="btn-gradient mt-6 w-full">
        Start 7-day trial for $1
      </Link>
      <p className="mt-3 text-xs text-muted">
        Then $9.99/month · Cancel anytime · 7-day refund
      </p>
    </div>
  )
}
