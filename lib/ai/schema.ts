// 结构化输出契约：AI 返回的数据必须严格符合这个 schema，前端才能稳定渲染。
// 用 zod 定义一次，AI SDK 生成 + 运行时校验共用。
import { z } from 'zod'

export const HOROSCOPE_DIMENSION_KEYS = [
  'personal_life', 'career', 'health', 'mood', 'travel', 'luck',
] as const
export type HoroscopeDimensionKey = (typeof HOROSCOPE_DIMENSION_KEYS)[number]

export const horoscopeObjectSchema = z.object({
  dimensions: z
    .array(
      z.object({
        key: z.enum(HOROSCOPE_DIMENSION_KEYS),
        body: z.string().min(40),
      })
    )
    .length(6),
  ritualCard: z.object({
    name: z.string().min(1),
    meaning: z.string().min(1),
  }),
  luckySign: z.string().min(1),
})
export type HoroscopeObject = z.infer<typeof horoscopeObjectSchema>

export const DEFAULT_DISCLAIMER =
  'For reflection and entertainment only. Nothing here predicts a fixed outcome.'
