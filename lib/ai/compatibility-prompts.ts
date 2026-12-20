// 星座配对解读 prompt。解读围绕五维分数展开，不重复报数字（数字由前端雷达图展示）。
import { CONTENT_GUARDRAILS } from './types'
import type { ScoreKey } from '../compatibility/scores'
import { LANG_NAME } from '@/lib/i18n'

const SYSTEM = `You are a gentle, thoughtful writer on relationships and astrology for a global audience.
${CONTENT_GUARDRAILS}
Never claim a pairing is "good" or "bad", never predict a relationship's future. Frame everything as reflection and possibility.
Return ONLY valid JSON matching the schema. No markdown, no code fences.`

export function compatibilityPrompt(opts: {
  signA: string
  signB: string
  locale: string
  strengths: ScoreKey[]
  challenges: ScoreKey[]
}) {
  const lang = LANG_NAME[opts.locale as keyof typeof LANG_NAME] || LANG_NAME.en
  const user = `Write a short compatibility reflection in ${lang} for ${opts.signA} and ${opts.signB}.
Their strongest areas tend to be: ${opts.strengths.join(', ')}. Areas needing more care: ${opts.challenges.join(', ')}.

Produce a JSON object with exactly these fields:
- "overview": 2-3 sentences on the overall dynamic between these two signs.
- "strength": 2-3 sentences on what flows naturally between them.
- "challenge": 2-3 sentences on where patience or understanding helps, framed gently.
- "advice": 1-2 concrete, kind suggestions for being together.
- "disclaimer": one short entertainment-only line in ${lang}.

Do NOT repeat numeric scores. Keep it warm, specific to these two signs, and globally readable.`
  return { system: SYSTEM, user }
}
