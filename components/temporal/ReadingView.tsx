import { LocaleLink } from '@/components/layout/LocaleLink'
import { safeJsonLd } from '@/lib/seo/jsonld'

type Section = { label: string; body: string }
type Reading = {
  headline: string
  energy: string
  sections: Section[]
  lucky: string
}

// 月度 / 年度运势共用视图：干净路径、结构化数据、月份/年份切换与相关内链。
export function ReadingView({
  reading,
  locale,
  jsonLd,
  switcher,
  related,
}: {
  reading: Reading
  locale: string
  jsonLd: Record<string, unknown>
  switcher: React.ReactNode
  related: Array<{ href: string; label: string }>
}) {
  const zh = locale === 'zh'
  return (
    <main className="min-h-screen bg-canvas pb-28">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }} />
      <div className="mx-auto max-w-2xl px-5 pt-10">
        <LocaleLink href="/" className="text-xs text-muted hover:text-brand-600">← {zh ? '首页' : 'Home'}</LocaleLink>
        <header className="dream-panel mt-6 px-6 py-8 text-center">
          <p className="sparkle text-2xl">✧</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-ink">{reading.headline}</h1>
          <p className="mt-2 text-sm text-accent-600">{reading.energy}</p>
        </header>
        <div className="mt-6 flex flex-wrap justify-center gap-2">{switcher}</div>
        <div className="mt-6 space-y-4">
          {reading.sections.map((s, i) => (
            <section key={i} className="card-soft p-5">
              <h2 className="font-display text-xl text-ink">{s.label}</h2>
              <p className="mt-2 text-sm leading-7 text-ink/85">{s.body}</p>
            </section>
          ))}
        </div>
        <div className="dream-panel mt-6 p-5 text-center">
          <p className="font-display text-lg text-ink">{reading.lucky}</p>
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-3 text-sm">
          {related.map((r) => (
            <LocaleLink key={r.href} href={r.href} className="text-brand-600 hover:underline">
              {r.label}
            </LocaleLink>
          ))}
        </div>
        <p className="mt-8 text-center text-xs leading-6 text-muted">
          {zh ? '仅供娱乐与自我反思，不构成预测或专业建议。' : 'For entertainment and self-reflection only — never a prediction.'}
        </p>
      </div>
    </main>
  )
}
