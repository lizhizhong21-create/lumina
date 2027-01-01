'use server'

// 配对解读的 Server Action：客户端组件调用它，在服务端生成文案（可安全使用 API key）。
import { generateCompatibility } from '@/lib/compatibility/generate'
import { requestCountry } from '@/lib/ai/country'
import type { ScoreKey } from '@/lib/compatibility/scores'

export async function getCompatibilityReading(input: {
  signA: string
  signB: string
  locale: string
  strengths: ScoreKey[]
  challenges: ScoreKey[]
}) {
  const validSigns = ['aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces']
  const a = validSigns.includes(input.signA) ? input.signA : 'aries'
  const b = validSigns.includes(input.signB) ? input.signB : 'libra'
  return generateCompatibility({
    signA: a as Parameters<typeof generateCompatibility>[0]['signA'],
    signB: b as Parameters<typeof generateCompatibility>[0]['signB'],
    locale: input.locale,
    strengths: input.strengths,
    challenges: input.challenges,
    country: await requestCountry(),
  })
}
