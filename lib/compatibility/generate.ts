// 配对解读生成：有 key 调大模型，无 key / 失败降级到确定性 mock。
// 放在 lib/compatibility 而非 lib/ai 是为了按功能模块就近查找；prompt 仍在 lib/ai 集中管理。
import { z } from 'zod'
import { generateObject } from 'ai'
import { compatibilityPrompt } from '../ai/compatibility-prompts'
import { signName, type SignKey } from '../astrology/signs'
import { aiConfigured } from '../ai/model'
import { runWithFallback } from '../ai/router'
import type { ScoreKey } from './scores'

const schema = z.object({
  overview: z.string(),
  strength: z.string(),
  challenge: z.string(),
  advice: z.string(),
  disclaimer: z.string(),
})
export type CompatibilityReading = z.infer<typeof schema>

interface GenInput {
  signA: SignKey
  signB: SignKey
  locale: string
  /** 请求来源国家，用于 auto 路由选 provider */
  country?: string | null
  strengths: ScoreKey[]
  challenges: ScoreKey[]
}

const MOCK: Record<string, CompatibilityReading> = {
  en: {
    overview: 'This pairing brings together two different ways of meeting the world. The dynamic is at its best when both people stay curious about the differences rather than trying to smooth them away.',
    strength: 'There is a natural complement here: where one is quick to act, the other offers perspective. Shared moments tend to feel richer when you each bring your usual style.',
    challenge: 'Your rhythms may not always match. A little patience — and the willingness to ask rather than assume — can turn small friction into understanding.',
    advice: 'Try setting aside regular time to talk about what matters, and make room for each other’s different pace without treating it as a problem.',
    disclaimer: 'For reflection and entertainment only.',
  },
  zh: {
    overview: '这对组合把两种面对世界的方式带到一起。当双方都对差异保持好奇，而不是急着抹平时，相处状态最好。',
    strength: '这里有天然的互补：一方行动快，另一方提供不同视角。当你们各自带着惯常的风格，共同的时光往往更丰富。',
    challenge: '你们的节奏未必总是一致。多一点耐心——愿意询问而不是猜测——就能把小小的摩擦变成理解。',
    advice: '试着留出固定的时间聊聊重要的事，并接纳彼此不同的节奏，而不把它当成问题。',
    disclaimer: '仅供娱乐与自我探索参考。',
  },
}

function mockReading(input: GenInput): CompatibilityReading {
  if (MOCK[input.locale]) return MOCK[input.locale]
  return {
    ...MOCK.en,
    disclaimer: 'For reflection and entertainment only.',
  }
}

export async function generateCompatibility(input: GenInput): Promise<CompatibilityReading> {
  if (!aiConfigured()) return mockReading(input)
  const prompt = compatibilityPrompt({
    signA: signName(input.signA, input.locale),
    signB: signName(input.signB, input.locale),
    locale: input.locale,
    strengths: input.strengths,
    challenges: input.challenges,
  })
  const outcome = await runWithFallback({
    country: input.country,
    maxModelsPerProvider: 3,
    run: async ({ model }) => {
      const { object } = await generateObject({
        model, system: prompt.system, prompt: prompt.user, schema, maxRetries: 2,
      })
      return object
    },
  })
  if (!outcome.ok) {
    console.error('[AI] compatibility generation failed, falling back to mock:', outcome.error)
    return mockReading(input)
  }
  return outcome.result
}
