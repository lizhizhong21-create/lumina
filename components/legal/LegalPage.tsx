// 合规页面通用容器。
// 正式文案已完成；上线前只需在 lib/content/legal.ts 填入真实公司名/邮箱/地址/日期。
// 法律文本建议上线前请律师或合规顾问审阅，尤其是自动续费与退款条款。
import { LocaleLink } from '@/components/layout/LocaleLink'
import { EFFECTIVE_DATE, SUPPORT_EMAIL } from '@/lib/content/legal'

export function LegalPage({
  title,
  updated,
  children,
}: {
  title: string
  updated?: string
  children: React.ReactNode
}) {
  return (
    <main className="min-h-screen bg-canvas pb-28">
      <div className="mx-auto max-w-2xl px-5 pt-10">
        <LocaleLink href="/" className="text-xs text-muted hover:text-brand-600">
          ← Home
        </LocaleLink>
        <h1 className="mt-6 font-display text-4xl font-semibold text-ink">{title}</h1>
        <p className="mt-2 text-xs text-muted">
          Effective date: {updated || EFFECTIVE_DATE}
        </p>
        <div className="mt-8 space-y-6 text-sm leading-7 text-ink/85">{children}</div>
        <div className="mt-8 rounded-2xl bg-brand-50 p-5 text-sm leading-7 text-ink/80">
          Questions about this policy? Contact us at{' '}
          <a href={`mailto:${SUPPORT_EMAIL}`} className="text-brand-600 underline">
            {SUPPORT_EMAIL}
          </a>
          .
        </div>
        <div className="mt-10 flex flex-wrap gap-4 border-t border-brand-100 pt-6 text-xs text-brand-600">
          <LocaleLink href="/privacy">Privacy</LocaleLink>
          <LocaleLink href="/terms">Terms</LocaleLink>
          <LocaleLink href="/refund">Refund</LocaleLink>
          <LocaleLink href="/faq">FAQ</LocaleLink>
          <LocaleLink href="/about">About</LocaleLink>
        </div>
      </div>
    </main>
  )
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="font-display text-xl text-ink">{title}</h2>
      <div className="mt-2 space-y-3">{children}</div>
    </section>
  )
}
