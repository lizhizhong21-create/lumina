import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { ReportDetail } from '@/components/reports/ReportDetail'
import { getLocale } from '@/lib/locale-server'
import { getEntitlement, hasReportAccess } from '@/lib/entitlements'
import { createClient } from '@/lib/supabase/server'
import { getReport, REPORTS } from '@/lib/reports/catalog'
import { reportMock } from '@/lib/ai/report-mock'
import { getLatestUserReport, isLoggedIn } from '@/lib/reports/store'
import type { GeneratedReport } from '@/lib/ai/generate-report'
import { hreflangAlternates, currentLocale, SITE_URL } from '@/lib/seo-locale'

export const dynamic = 'force-dynamic'

export function generateStaticParams() {
  return REPORTS.map((r) => ({ slug: r.slug }))
}

// 每个报告详情页独立 SEO：标题、描述、规范链接、结构化数据。
export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const report = getReport(params.slug)
  if (!report) return {}
  const title = report.title.en
  const description = report.summary.en
  // 与 layout 的 hreflang 保持一致：canonical 用当前语言的规范 URL
  const alt = await hreflangAlternates()
  const locale = await currentLocale()
  const url = `${SITE_URL}/${locale}/reports/${report.slug}`
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: title,
    description,
    url,
    brand: { '@type': 'Brand', name: 'Lumina' },
    offers: {
      '@type': 'Offer',
      price: (report.priceUsdCents / 100).toFixed(2),
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
    },
  }
  return {
    title,
    description,
    alternates: { canonical: alt.canonical, languages: alt.languages },
    openGraph: { title, description, url, type: 'article' },
    other: { 'application/ld+json': JSON.stringify(jsonLd) },
  }
}

export default async function ReportDetailPage({
  params,
}: {
  params: { slug: string }
}) {
  const report = getReport(params.slug)
  if (!report) notFound()

  const locale = await getLocale()
  const [entitlement, existing, loggedIn] = await Promise.all([
    getEntitlement(),
    getLatestUserReport(params.slug),
    isLoggedIn(),
  ])

  // 判断当前用户是否已单独购买这份报告（含匿名用户）
  let boughtAccess = false
  if (loggedIn) {
    try {
      const supabase = await createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (user) boughtAccess = await hasReportAccess(user.id, params.slug)
    } catch {
      boughtAccess = false
    }
  }

  // 演示内容：无 key 时的示例正文（客户端不能直接 import 服务端库）。
  // 若用户已有真实生成内容，则用它替换。
  let content: GeneratedReport = reportMock(params.slug, locale, {
    birthDate: '', birthTime: null, birthPlace: '', timezone: '', sunSign: 'Aries',
  })
  if (existing?.content?.sections?.length) content = existing.content

  // 未配置 Supabase（纯演示阶段）：报告正文直接可见，方便验收；接入账号后恢复付费墙。
  const demoMode = !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL === 'https://placeholder.supabase.co'

  return (
    <ReportDetail
      report={report}
      locale={locale}
      demoContent={content}
      initialDeliverAt={existing?.deliverAt || undefined}
      initialReady={existing?.ready || false}
      isPro={entitlement.isPro}
      isLoggedIn={loggedIn}
      hasAccess={boughtAccess}
      previewOpen={demoMode}
    />
  )
}
