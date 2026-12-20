// 深度报告生成引擎（服务端专用）。
// 有 key 调大模型按结构化段落输出；无 key / 失败降级到确定性 mock。
import { z } from 'zod'
import { generateObject } from 'ai'
import { getReportPromptSpec, reportSystemPrompt, reportUserPrompt } from './report-prompts'
import { reportMock } from './report-mock'
import { getReport, type LangCode } from '../reports/catalog'
import type { ReportGenerationInput } from './types'
import { aiConfigured, getModel } from './model'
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

  try {
    const spec = getReportPromptSpec(input.reportSlug)
    const { model, modelName } = await getModel()

    const locale = (input.locale as LangCode) || 'en'
    const p = input.profile
    const birthInfo = [
      p.birthDate ? `born ${p.birthDate}` : '',
      p.birthTime ? `at ${p.birthTime}` : '',
      p.birthPlace ? `in ${p.birthPlace}` : '',
      p.sunSign ? `sun sign ${p.sunSign}` : '',
    ].filter(Boolean).join(', ')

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
      maxRetries: 2,
    })

    return { object, model: modelName, isMock: false }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error('[AI] report generation failed, falling back to mock:', message)
    return fallback(message)
  }
}
