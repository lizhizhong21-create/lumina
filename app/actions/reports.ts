'use server'

// 触发深度报告生成：检查登录与档案 → 写 reports 实例 + jobs 任务 → 返回交付时间。
// 未配置 Supabase 时走"演示模式"：不写库，返回一个演示交付时间，前端照样能看倒计时与内容。
import { createClient } from '@supabase/supabase-js'
import { createClient as createServerSupabase } from '@/lib/supabase/server'
import { getReport } from '@/lib/reports/catalog'
import { computeDeliverAt } from '@/lib/reports/delivery'

export interface StartReportResult {
  ok: boolean
  demo: boolean
  deliverAt?: string
  reportId?: string
  error?: string
  errorCode?: 'need_login' | 'need_profile'
}

function supabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  return Boolean(url && url !== 'https://placeholder.supabase.co' && key)
}

export async function startReportGeneration(
  slug: string,
  question: string,
  locale: string = 'en'
): Promise<StartReportResult> {
  const def = getReport(slug)
  if (!def) return { ok: false, demo: false, error: 'Unknown report' }

  const deliverAt = computeDeliverAt(new Date(), slug)

  if (!supabaseConfigured()) {
    // 演示模式：没有数据库也能体验完整流程。
    // 交付时间缩到 8 秒，方便验收时快速看到"倒计时→内容"的完整效果；线上是严格 24 小时。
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

    // 需要出生数据的报告，先检查档案是否填好
    if (def.needsBirthData) {
      const { data: profile } = await userClient
        .from('profiles')
        .select('birth_date, birth_time, birth_place')
        .eq('id', user.id)
        .maybeSingle()
      if (!profile?.birth_date) {
        return {
          ok: false, demo: false,
          error: 'Please complete your birth profile first',
          errorCode: 'need_profile',
        }
      }
    }

    // 读取出生档案，组装完整生成输入（喂给大模型）
    const { data: profile } = await userClient
      .from('profiles')
      .select('birth_date, birth_time, birth_place, birth_tz, locale')
      .eq('id', user.id)
      .maybeSingle()

    const generationInput = {
      reportSlug: slug,
      locale,
      profile: {
        birthDate: profile?.birth_date || '',
        birthTime: profile?.birth_time || null,
        birthPlace: profile?.birth_place || '',
        timezone: profile?.birth_tz || '',
        sunSign: undefined as string | undefined,
      },
      extra: question ? { question } : undefined,
    }

    // 用 service_role 写实例和任务（普通用户无写权限，防篡改）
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
        status: 'queued',
        input_json: generationInput as object,
        deliver_at: deliverAt.toISOString(),
      })
      .select('id')
      .single()

    if (reportErr || !report) {
      return { ok: false, demo: false, error: reportErr?.message || 'Failed to create report' }
    }

    const { error: jobErr } = await admin.from('jobs').insert({
      type: 'generate_report',
      payload: { reportId: report.id, input: generationInput },
      run_at: new Date().toISOString(),
    })

    if (jobErr) {
      return { ok: false, demo: false, error: jobErr.message }
    }

    return { ok: true, demo: false, deliverAt: deliverAt.toISOString(), reportId: report.id }
  } catch (err) {
    return { ok: false, demo: false, error: err instanceof Error ? err.message : String(err) }
  }
}
