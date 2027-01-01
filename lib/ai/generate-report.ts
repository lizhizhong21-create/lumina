// 深度报告生成引擎（服务端专用）。
// 有 key 调大模型按结构化段落输出；无 key / 失败降级到确定性 mock。
import { z } from 'zod'
import { generateObject } from 'ai'
import { getReportPromptSpec, reportSystemPrompt, reportUserPrompt } from './report-prompts'
import { reportMock } from './report-mock'
import { getReport, type LangCode } from '../reports/catalog'
import type { ReportGenerationInput } from './types'
import { aiConfigured } from './model'
import { runWithFallback } from './router'
import { LANG_NAME } from '@/lib/i18n'

export const REPORT_PROMPT_VERSION = 'report-v1'

const reportSchema = z.object({
  sections: z.array(z.object({
    key: z.string(),
    heading: z.string(),
    body: z.string().min(20),
  })),
  disclaimer: z.string(),
})
export type GeneratedReport = z.infer<typeof reportSchema>

export interface ReportGenResult {
  object: GeneratedReport
  model: string | null
  isMock: boolean
  error?: string
}

export async function generateReport(input: ReportGenerationInput): Promise<ReportGenResult> {
  const def = getReport(input.reportSlug)
  const fallback = (error?: string): ReportGenResult => ({
    object: reportMock(input.reportSlug, input.locale, input.profile, input.extra),
    model: null,
    isMock: true,
    error,
  })

  if (!aiConfigured()) return fallback()

  const spec = getReportPromptSpec(input.reportSlug)
  const locale = (input.locale as LangCode) || 'en'
  const p = input.profile
  const birthInfo = [
    p.birthDate ? `born ${p.birthDate}` : '',
    p.birthTime ? `at ${p.birthTime}` : '',
    p.birthPlace ? `in ${p.birthPlace}` : '',
    p.sunSign ? `sun sign ${p.sunSign}` : '',
  ].filter(Boolean).join(', ')

  // 报告是最贵的生成：两个 provider 都要试，额度耗尽换模型、网络慢换区域。
  const outcome = await runWithFallback({
    country: input.country,
    maxModelsPerProvider: 6,
    run: async ({ model }) => {
      const { object } = await generateObject({
        model,
        system: reportSystemPrompt(spec.focus),
        prompt: reportUserPrompt({
          localeName: LANG_NAME[locale] || LANG_NAME.en,
          sunSign: p.sunSign || 'the subject',
          birthInfo,
          question: input.extra?.question || '',
          sections: spec.sections,
        }),
        schema: reportSchema,
        maxRetries: 1,
      })
      return object
    },
  })
  if (!outcome.ok) {
    console.error('[AI] report generation failed, falling back to mock:', outcome.error)
    return fallback(outcome.error)
  }
  return { object: outcome.result, model: outcome.model, isMock: false }
}
