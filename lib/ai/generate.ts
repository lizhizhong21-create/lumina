// 大模型生成统一入口（服务端专用，绝不 import 到客户端组件）。
// 策略：配置了 key 就调模型；没配 / 调用失败就降级到 mock，保证功能永不空白。
// 想换模型厂商只改 AI_PROVIDER 环境变量，业务代码不动。
import { generateObject } from 'ai'
import { horoscopeObjectSchema, type HoroscopeObject } from './schema'
import { dailyHoroscopePrompt, type LangCode } from './prompts'
import { mockHoroscope } from './mock'
import { getSign, SIGN_TRAITS, type SignKey } from '../astrology/signs'
import { aiConfigured, getModel } from './model'

export const PROMPT_VERSION = 'daily-v1'

export interface GenerationResult {
  object: HoroscopeObject
  model: string | null
  isMock: boolean
  error?: string
}

/**
 * 生成某星座某天的运势。永远有返回值：
 * - 有 key 且成功 → 模型结果
 * - 没 key / 失败 → 确定性 mock，并带上 error 便于排查
 */
export async function generateDailyHoroscope(opts: {
  sign: SignKey
  date: string
  locale: string
}): Promise<GenerationResult> {
  const fallback = (error?: string): GenerationResult => ({
    object: mockHoroscope(opts.sign, opts.date, opts.locale),
    model: null,
    isMock: true,
    error,
  })

  if (!aiConfigured()) return fallback()

  try {
    const { model, modelName } = await getModel()

    const sign = getSign(opts.sign)
    const prompt = dailyHoroscopePrompt({
      signName: sign.names.en,
      trait: SIGN_TRAITS[opts.sign].en,
      date: opts.date,
      locale: (opts.locale as LangCode) || 'en',
    })

    const { object } = await generateObject({
      model,
      system: prompt.system,
      prompt: prompt.user,
      schema: horoscopeObjectSchema,
      // 不重试：模型慢时重试会把耗时翻倍，直接拖垮 Vercel Hobby 的 10s 函数上限。
      // 失败由调用方降级到 mock，下次后台任务再补生成。
      maxRetries: 0,
      abortSignal: AbortSignal.timeout(12000),
    })

    return { object, model: modelName, isMock: false }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error('[AI] daily horoscope generation failed, falling back to mock:', message)
    return fallback(message)
  }
}
