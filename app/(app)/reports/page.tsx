import type { Metadata } from 'next'
import { ReportCard } from '@/components/reports/ReportCard'
import { getLocale } from '@/lib/locale-server'
import {
  REPORTS, CATEGORY_LABELS, localize, type ReportCategory,
} from '@/lib/reports/catalog'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Tarot & Astrology Reports — Love, Chart & Luck | Lumina',
  description:
    '12 in-depth AI reports: soulmate portrait, ex tarot, natal chart, numerology, annual forecast and more. Written around your details, delivered with care.',
  keywords: [
    'tarot reading', 'love tarot', 'ex tarot', 'birth chart', 'natal chart',
    'numerology', 'annual horoscope', 'soulmate reading', '转运', '塔罗占卜', '本命星盘',
  ],
  // hreflang / canonical 由 layout 的 generateMetadata 统一注入（含语言前缀），此处不覆盖
}

const ORDER: ReportCategory[] = ['love', 'personal', 'tarot']

const INTRO: Record<string, string> = {
  en: 'Go deeper. Each report is written around your details — a companion for a quiet moment of reflection.',
  zh: '更深入地了解自己。每份报告都围绕你的信息撰写——陪你安静地反思片刻。',
  id: 'Mendalam. Setiap laporan ditulis sesuai detail Anda.',
  ar: 'تعمق أكثر. كل تقرير مكتوب حول تفاصيلك.',
  sw: 'Endelea kina. Kila ripoti imeandikwa kulingana na maelezo yako.',
  ms: 'Mendalam. Setiap laporan ditulis mengikut butiran anda.',
}

export default async function ReportsPage() {
  const locale = await getLocale()

  return (
    <main className="min-h-screen bg-canvas pb-28">
      <div className="mx-auto max-w-2xl px-5 pt-10">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-brand-500">
          Deep Reports
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold text-ink">
          {locale === 'zh' ? '深度报告' : 'Explore your chart'}
        </h1>
        <p className="mt-3 text-sm leading-7 text-muted">
          {INTRO[locale] || INTRO.en}
        </p>

        {ORDER.map((cat) => {
          const items = REPORTS.filter((r) => r.category === cat)
          return (
            <section key={cat} className="mt-10">
              <h2 className="mb-4 font-display text-2xl text-ink">
                {localize(CATEGORY_LABELS[cat], locale)}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {items.map((report) => (
                  <ReportCard key={report.slug} report={report} locale={locale} />
                ))}
              </div>
            </section>
          )
        })}

        <p className="mx-auto mt-12 max-w-md text-center text-xs leading-relaxed text-muted">
          Reports are for entertainment and self-reflection only. Each is generated for you and ready in minutes.
        </p>
      </div>
    </main>
  )
}
