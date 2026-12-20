import type { Metadata } from 'next'
import { CompatibilityTool } from '@/components/compatibility/CompatibilityTool'
import ShareButtons from '@/components/ShareButtons'
import { getLocale } from '@/lib/locale-server'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Zodiac Compatibility — Love & Match Calculator | Lumina',
  description:
    'Check compatibility between any two star signs across love, friendship, trust, communication and values. A gentle guide to how zodiac signs meet.',
  keywords: [
    'zodiac compatibility', 'star sign compatibility', 'love compatibility',
    'aries taurus compatibility', '星座配对', '十二星座配对', '爱情配对',
  ],
  // hreflang / canonical 由 layout 统一注入
}

const INTRO: Record<string, string> = {
  en: 'Choose two signs to explore how their energies meet — across love, friendship, trust, communication and shared values.',
  zh: '选择两个星座，看看它们的能量如何交汇——涵盖爱情、友情、信任、沟通与价值观。',
  id: 'Pilih dua tanda untuk melihat bagaimana energi mereka bertemu.',
  ar: 'اختر برجين لاستكشاف كيف تتقاطع طاقاتهما.',
  sw: 'Chagua nyota mbili kuona jinsi nishati zinavyokutana.',
  ms: 'Pilih dua tanda untuk lihat bagaimana tenaga mereka bertemu.',
}

export default async function CompatibilityPage({
  searchParams,
}: {
  searchParams: { a?: string; b?: string }
}) {
  const locale = await getLocale()
  return (
    <main className="min-h-screen bg-canvas pb-28">
      <div className="mx-auto max-w-2xl px-5 pt-10">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-brand-500">
          Compatibility
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold text-ink">
          {locale === 'zh' ? '星座配对' : 'How two stars meet'}
        </h1>
        <p className="mt-3 text-sm leading-7 text-muted">{INTRO[locale] || INTRO.en}</p>

        <CompatibilityTool
          locale={locale}
          initialA={searchParams.a}
          initialB={searchParams.b}
        />

        <ShareButtons locale={locale} title="Zodiac compatibility ✦ Lumina" />

        <p className="mx-auto mt-6 max-w-md text-center text-xs leading-relaxed text-muted">
          Compatibility here is a lens for reflection, not a verdict on any relationship.
        </p>
      </div>
    </main>
  )
}
