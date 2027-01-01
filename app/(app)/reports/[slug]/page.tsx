import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { ReportDetail } from '@/components/reports/ReportDetail'
import { getLocale } from '@/lib/locale-server'
import { getEntitlement, hasReportInstanceAccess } from '@/lib/entitlements'
import { getBirthProfile } from '@/lib/personalization/profile'
import { createClient } from '@/lib/supabase/server'
import { getReport, REPORTS, localize } from '@/lib/reports/catalog'
import { reportMock } from '@/lib/ai/report-mock'
import { getLatestUserReport, getUserReportById, isLoggedIn } from '@/lib/reports/store'
import type { GeneratedReport } from '@/lib/ai/generate-report'
import { hreflangAlternates, currentLocale, SITE_URL } from '@/lib/seo-locale'
import { LocaleLink } from '@/components/layout/LocaleLink'
import { REPORT_SEO } from '@/lib/content/report-seo'
import { faqSchema, safeJsonLd } from '@/lib/seo/jsonld'

export const dynamic = 'force-dynamic'

const AI_REPORT_FAQ = {
  q: 'Is this report written by an AI astrologer?',
  a: 'Yes. Astra, Gelstrix’s AI astrologer, generates each report from your birth details or question using AI models and traditional symbolic systems. Astra is an AI character, not a human astrologer, and the report is for self-reflection and entertainment only — never a prediction.',
}

export function generateStaticParams() {
  return REPORTS.map((r) => ({ slug: r.slug }))
}

// 每个报告详情页独立 SEO：标题、描述、规范链接、结构化数据。
export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const report = getReport(params.slug)
  if (!report) return {}
  const seo = REPORT_SEO[params.slug]
  const title = seo?.seoTitle || report.title.en
  const description = seo?.seoDescription || report.summary.en
  // 与 layout 的 hreflang 保持一致：canonical 用当前语言的规范 URL
  const alt = await hreflangAlternates()
  const locale = await currentLocale()
  const url = `${SITE_URL}/${locale}/reports/${report.slug}`
  return {
    title,
    description,
    keywords: [...(seo?.keywords || []), 'AI tarot reading', 'AI astrologer', 'AI horoscope'],
    alternates: { canonical: alt.canonical, languages: alt.languages },
    openGraph: { title, description, url, type: 'article' },
  }
}

function reportJsonLd(slug: string, locale: string) {
  const report = getReport(slug)
  if (!report) return null
  const seo = REPORT_SEO[slug]
  const title = seo?.seoTitle || report.title.en
  const description = seo?.seoDescription || report.summary.en
  const url = `${SITE_URL}/${locale}/reports/${report.slug}`
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Product',
        name: title,
        description,
        url,
        brand: { '@type': 'Brand', name: 'Gelstrix' },
        offers: {
          '@type': 'Offer',
          price: (report.priceUsdCents / 100).toFixed(2),
          priceCurrency: 'USD',
          availability: 'https://schema.org/InStock',
        },
      },
      faqSchema([...(seo?.faq || []), AI_REPORT_FAQ]),
    ],
  }
}

export default async function ReportDetailPage({
  params,
  searchParams,
}: {
  params: { slug: string }
  searchParams: { report?: string }
}) {
  const report = getReport(params.slug)
  if (!report) notFound()

  const locale = await getLocale()
  const [entitlement, latest, loggedIn, birthProfile] = await Promise.all([
    getEntitlement(),
    getLatestUserReport(params.slug),
    isLoggedIn(),
    getBirthProfile(),
  ])
  // 账户历史带 ?report=<id> 时精确回看该份（同一 slug 可为不同日期生成多份）
  const existing = searchParams.report
    ? (await getUserReportById(searchParams.report, params.slug)) || latest
    : latest

  // 判断当前用户是否已单独购买这份报告（含匿名用户）
  let boughtAccess = false
  if (loggedIn) {
    try {
      const supabase = await createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (user && existing?.id) boughtAccess = await hasReportInstanceAccess(user.id, existing.id)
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

  const seo = REPORT_SEO[params.slug]
  const zh = locale === 'zh'

  // 服务端付费墙：未解锁时绝不把真实报告正文下发到浏览器（防 DevTools/复制文本绕过）
  if (!demoMode && !entitlement.isPro && !boughtAccess) {
    content = {
      disclaimer: content.disclaimer,
      sections: content.sections.map((s) => ({
        key: s.key,
        heading: s.heading,
        body: zh
          ? '解锁这份报告后即可阅读完整解读。'
          : 'Unlock this report to read the full section.',
      })),
    }
  }

  const jsonLd = reportJsonLd(params.slug, locale)
  return (
    <>
      {jsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
        />
      ) : null}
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
        hasProfile={Boolean(birthProfile?.birth_date)}
        profileBirthDate={birthProfile?.birth_date || null}
        currentReportId={existing?.id || null}
      />
      {/* 付费墙外的公开说明与 FAQ：承接搜索长尾词，同时让 AI 搜索有可引用的定义，
          不泄露付费报告正文。*/}
      {seo && (
        <section className="mx-auto max-w-2xl px-5 pb-24">
          <div className="border-t border-brand-100 pt-10">
            <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-brand-600">
              ✦ {zh ? 'ASTRA · AI 占星师为你解读' : 'ASTRA · AI ASTROLOGER READING'}
            </p>
            <p className="mt-2 text-sm leading-7 text-ink/80">
              {zh
                ? '这份报告由 Astra 根据你的出生信息或提问现场生成，不是模板拼凑；仅供自我觉察与娱乐参考。'
                : 'Astra, Gelstrix’s AI astrologer, writes this report for you from your birth details or question — never a template, and never a fixed prediction.'}
            </p>

            {zh && (
              <p className="mt-3 text-sm leading-7 text-ink/75">
                {localize(report.summary, 'zh')}
              </p>
            )}

            {/* 详细说明与 FAQ 收进折叠区：中文用户不再撞英文长文墙，SEO/GEO 内容仍完整保留在页面 */}
            <details className="card-soft mt-6 p-5">
              <summary className="flex min-h-11 cursor-pointer items-center font-medium text-ink">
                {zh ? '关于这份解读与常见问题（详细说明）' : 'About this reading & frequently asked questions'}
              </summary>
              <div className="mt-5">
                <h2 className="font-display text-2xl font-semibold text-ink">
                  {zh ? '关于这份解读' : 'About this reading'}
                </h2>
                {/* GEO：第一段直接定义报告是什么，便于 AI 引用 */}
                <p className="mt-4 text-sm leading-8 text-ink/85">{seo.lead}</p>

                <h3 className="mt-8 font-display text-lg font-semibold text-ink">
                  {zh ? '报告包含什么' : 'What is included'}
                </h3>
                <ul className="mt-3 space-y-2">
                  {seo.points.map((point, i) => (
                    <li key={i} className="flex gap-3 text-sm leading-7 text-ink/80">
                      <span className="text-brand-500" aria-hidden="true">✦</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                <h3 className="mt-8 font-display text-lg font-semibold text-ink">
                  {zh ? '常见问题' : 'Frequently asked questions'}
                </h3>
                <div className="mt-4 space-y-3">
                  {[...seo.faq, AI_REPORT_FAQ].map((item, i) => (
                    <details key={i} className="card-soft p-5">
                      <summary className="flex min-h-11 cursor-pointer items-center font-medium text-ink">{item.q}</summary>
                      <p className="mt-3 text-sm leading-7 text-ink/80">{item.a}</p>
                    </details>
                  ))}
                </div>
              </div>
            </details>

            <div className="mt-8 flex flex-wrap gap-3 border-t border-brand-100 pt-6">
              {seo.relatedGuide && (
                <LocaleLink href={`/guide/${seo.relatedGuide.slug}`} className="btn-ghost">
                  {seo.relatedGuide.label} →
                </LocaleLink>
              )}
              <LocaleLink href="/reports" className="btn-ghost">
                {zh ? '浏览全部报告' : 'Browse all reports'}
              </LocaleLink>
            </div>

            <p className="mt-6 text-xs leading-6 text-muted">
              {zh
                ? '以上内容仅供自我觉察与娱乐参考，不构成预测、医疗、法律或财务建议。'
                : 'For self-reflection and entertainment only — not a prediction, or medical, legal or financial advice.'}
            </p>
          </div>
        </section>
      )}
    </>
  )
}
