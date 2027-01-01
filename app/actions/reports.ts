'use server'

// 触发深度报告生成：检查登录与档案 → 同步生成内容 → 写回 reports → 立即可见。
// 2026-12-21 改为即时交付：不再写 jobs 队列、不依赖每5分钟的 cron（Vercel 免费版不支持）。
// 未配置 Supabase 时走"演示模式"：不写库，返回一个演示交付时间，前端照样能看倒计时与内容。
import { createClient } from '@supabase/supabase-js'
import { createClient as createServerSupabase } from '@/lib/supabase/server'
import { getReport } from '@/lib/reports/catalog'
import { computeDeliverAt } from '@/lib/reports/delivery'
import { generateReport, REPORT_PROMPT_VERSION } from '@/lib/ai/generate-report'
import { requestCountry } from '@/lib/ai/country'
import { reportMock } from '@/lib/ai/report-mock'
import { signName, sunSignFromBirth } from '@/lib/astrology/signs'
import type { ReportGenerationInput } from '@/lib/ai/types'

/** 单次查询对象：可以是本人，也可以是朋友或任意出生日期；不写入 profiles 档案。 */
export interface ReportSubject {
  birthDate: string
  birthTime?: string | null
  birthPlace?: string | null
  timezone?: string | null
  label?: string | null
}

export interface StartReportResult {
  ok: boolean
  demo: boolean
  deliverAt?: string
  reportId?: string
  error?: string
  errorCode?: 'need_login' | 'need_profile' | 'rate_limit'
}

function supabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  return Boolean(url && url !== 'https://placeholder.supabase.co' && key)
}

export async function startReportGeneration(
  slug: string,
  question: string,
  locale: string = 'en',
  subject?: ReportSubject
): Promise<StartReportResult> {
  const def = getReport(slug)
  if (!def) return { ok: false, demo: false, error: 'Unknown report' }

  const deliverAt = computeDeliverAt(new Date(), slug)

  if (!supabaseConfigured()) {
    // 演示模式：没有数据库也能体验完整流程。
    // 交付时间缩到 8 秒，方便验收看到"倒计时→内容"效果；线上为即时交付（几分钟）。
    const demoDeliverAt = new Date(Date.now() + 8 * 1000)
    return { ok: true, demo: true, deliverAt: demoDeliverAt.toISOString() }
  }

  try {
    // 用用户 cookie 客户端拿登录态（遵守 RLS）
    const userClient = await createServerSupabase()
    const { data: { user } } = await userClient.auth.getUser()
    if (!user) {
      return { ok: false, demo: false, error: 'Please log in first', errorCode: 'need_login' }
    }

    // 防滥用：同一账号 24 小时最多 30 份（Pro 也受限，避免免费模型额度被刷爆）
    const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
    const { count } = await userClient
      .from('reports')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .gte('created_at', dayAgo)
    if ((count || 0) >= 30) {
      return { ok: false, demo: false, error: 'Daily report limit reached. Please try again tomorrow.', errorCode: 'rate_limit' }
    }

    // 优先使用本次输入的查询对象（可为本人或任意日期/他人），否则回退到已保存的出生档案
    const hasSubject = Boolean(subject?.birthDate && /^\d{4}-\d{2}-\d{2}$/.test(subject.birthDate))
    let profile: {
      birth_date: string | null
      birth_time: string | null
      birth_place: string | null
      birth_tz: string | null
    } | null = null
    if (!hasSubject) {
      const { data } = await userClient
        .from('profiles')
        .select('birth_date, birth_time, birth_place, birth_tz')
        .eq('id', user.id)
        .maybeSingle()
      profile = data
      if (def.needsBirthData && !profile?.birth_date) {
        return {
          ok: false, demo: false,
          error: 'Please enter a birth date or complete your birth profile first',
          errorCode: 'need_profile',
        }
      }
    }

    const birthDate = (hasSubject ? subject!.birthDate : profile?.birth_date) || ''
    const [, mm, dd] = birthDate.split('-').map(Number)
    const sunSign = Number.isFinite(mm) && Number.isFinite(dd)
      ? signName(sunSignFromBirth(mm, dd), 'en')
      : undefined

    const generationInput: ReportGenerationInput = {
      reportSlug: slug,
      locale,
      profile: {
        birthDate,
        birthTime: (hasSubject ? subject!.birthTime : profile?.birth_time) || null,
        birthPlace: (hasSubject ? subject!.birthPlace : profile?.birth_place) || '',
        timezone: (hasSubject ? subject!.timezone : profile?.birth_tz) || '',
        sunSign,
      },
      extra: {
        ...(question ? { question } : {}),
        ...(hasSubject && subject?.label ? { subjectLabel: subject.label } : {}),
      },
    }

    // 用 service_role 写实例（普通用户无写权限，防篡改）
    const admin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false } }
    )

    const { data: report, error: reportErr } = await admin
      .from('reports')
      .insert({
        user_id: user.id,
        catalog_slug: slug,
        locale,
        status: 'generating',
        input_json: generationInput as object,
        deliver_at: deliverAt.toISOString(),
      })
      .select('id')
      .single()

    if (reportErr || !report) {
      return { ok: false, demo: false, error: reportErr?.message || 'Failed to create report' }
    }

    // 同步生成内容（即时交付，不再依赖 cron 队列）
    let contentJson
    let modelName: string | null = null
    try {
      const result = await generateReport({ ...generationInput, country: await requestCountry() })
      contentJson = result.object
      modelName = result.model
    } catch (genErr) {
      // generateReport 内部已有 mock 兜底，这里再兜一层，确保报告不会卡在 generating
      console.error('[report] generation unexpected error:', genErr)
      contentJson = reportMock(slug, locale, generationInput.profile, generationInput.extra)
    }

    const { error: updateError } = await admin
      .from('reports')
      .update({
        status: 'ready',
        content_json: contentJson as object,
        model: modelName,
        prompt_version: REPORT_PROMPT_VERSION,
        completed_at: new Date().toISOString(),
      })
      .eq('id', report.id)

    if (updateError) {
      return { ok: false, demo: false, error: updateError.message }
    }

    return { ok: true, demo: false, deliverAt: deliverAt.toISOString(), reportId: report.id }
  } catch (err) {
    return { ok: false, demo: false, error: err instanceof Error ? err.message : String(err) }
  }
}
