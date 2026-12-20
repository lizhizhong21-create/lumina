import { Heart, Briefcase, Activity, Smile, Plane, Sparkles } from 'lucide-react'
import type { HoroscopeDimensionKey } from '@/lib/ai/schema'

const ICONS: Record<HoroscopeDimensionKey, typeof Heart> = {
  personal_life: Heart,
  career: Briefcase,
  health: Activity,
  mood: Smile,
  travel: Plane,
  luck: Sparkles,
}

export function DimensionCard({
  dimensionKey,
  label,
  body,
  locked,
}: {
  dimensionKey: HoroscopeDimensionKey
  label: string
  body: string
  locked: boolean
}) {
  const Icon = ICONS[dimensionKey] || Sparkles
  return (
    <article className="card-soft p-5">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-50 text-brand-600">
          <Icon size={18} strokeWidth={2} />
        </span>
        <h3 className="font-display text-xl text-ink">{label}</h3>
      </div>
      <p className={`mt-3 text-sm leading-7 text-ink/80 ${locked ? 'paywall-blur' : ''}`}>
        {body}
      </p>
    </article>
  )
}
