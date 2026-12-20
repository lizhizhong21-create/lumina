// 后台任务处理：由 Vercel Cron 每 5 分钟触发。
// 领取 generate_report 任务 → 调生成引擎 → 写回 reports 内容 → 标记任务完成。
// 失败按 attempts 重试，超过上限标记 failed 并记录错误。
import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { generateReport } from '@/lib/ai/generate-report'
import { REPORT_PROMPT_VERSION } from '@/lib/ai/generate-report'
import type { ReportGenerationInput } from '@/lib/ai/types'

export const dynamic = 'force-dynamic'
export const maxDuration = 300

function authorized(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET
  // 生产环境必须配置 CRON_SECRET，否则拒绝（防止任何人触发任务处理）
  if (!secret) return process.env.NODE_ENV !== 'production'
  return req.headers.get('authorization') === `Bearer ${secret}`
}

export async function GET(req: NextRequest) {
  if (!authorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceKey) {
    return NextResponse.json(
      { error: 'Supabase not configured.', hint: 'Report pages use mock data until configured.' },
      { status: 200 }
    )
  }

  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  // 原子领取任务，防止多实例重复处理
  const { data: jobs, error: claimError } = await supabase
    .rpc('claim_jobs', { p_limit: 5 })

  if (claimError) {
    return NextResponse.json({ error: claimError.message }, { status: 500 })
  }

  let processed = 0
  let failed = 0
  const errors: string[] = []

  for (const job of jobs || []) {
    if (job.type !== 'generate_report') {
      // 其它任务类型先标记跳过，后续模块处理
      await supabase.from('jobs').update({
        status: 'done', completed_at: new Date().toISOString(),
        last_error: 'unsupported job type (skipped)',
      }).eq('id', job.id)
      continue
    }

    try {
      const payload = job.payload as unknown as {
        reportId: string
        input: ReportGenerationInput
      }
      const result = await generateReport(payload.input)
      const c = result.object

      const { error: updateError } = await supabase
        .from('reports')
        .update({
          status: 'ready',
          content_json: c,
          model: result.model,
          prompt_version: REPORT_PROMPT_VERSION,
          completed_at: new Date().toISOString(),
        })
        .eq('id', payload.reportId)

      if (updateError) throw new Error(updateError.message)

      await supabase.from('jobs')
        .update({ status: 'done', completed_at: new Date().toISOString() })
        .eq('id', job.id)
      processed++
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      const attempts = job.attempts || 0
      const shouldRetry = attempts < (job.max_attempts || 3)
      const maxAttempts = job.max_attempts || 3
      await supabase.from('jobs').update({
        status: attempts >= maxAttempts ? 'failed' : 'queued',
        run_at: new Date(Date.now() + 60 * 1000).toISOString(),
        last_error: message,
      }).eq('id', job.id)
      failed++
      errors.push(`${job.id}: ${message}`)
    }
  }

  return NextResponse.json({ processed, failed, errors: errors.slice(0, 10) })
}
