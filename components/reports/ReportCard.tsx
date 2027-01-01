import Link from 'next/link'
import { Clock3, ArrowUpRight } from 'lucide-react'
import { formatPrice, localize, type ReportDefinition } from '@/lib/reports/catalog'
import { reportIcon } from '@/lib/reports/icons'

export function ReportCard({
  report,
  locale,
}: {
  report: ReportDefinition
  locale: string
}) {
  const Icon = reportIcon(report.icon)
  return (
    <Link
      href={`/reports/${report.slug}`}
      className="card-soft group flex flex-col p-5 transition-transform hover:-translate-y-1"
    >
      <div className="flex items-start justify-between">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-600">
          <Icon size={20} strokeWidth={1.8} />
        </span>
        <ArrowUpRight size={18} className="text-muted opacity-0 transition-opacity group-hover:opacity-100" />
      </div>
      <h3 className="mt-4 font-display text-lg leading-snug text-ink">
        {localize(report.title, locale)}
      </h3>
      <p className="mt-2 flex-1 text-xs leading-6 text-muted">
        {localize(report.summary, locale)}
      </p>
      <div className="mt-4 flex items-center justify-between border-t border-brand-100 pt-3">
        <span className="font-mono text-sm text-ink">{formatPrice(report.priceUsdCents)}</span>
        <span className="flex items-center gap-1 text-[11px] text-muted">
          <Clock3 size={12} aria-hidden="true" />
          {report.delayHours === 0
            ? (locale === 'zh' ? '即时生成' : 'Instant')
            : `${report.delayHours}h`}
        </span>
      </div>
    </Link>
  )
}
