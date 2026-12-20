// 星座配对五维评分：爱情 / 友情 / 信任 / 沟通 / 价值观（0-100）。
// 纯本地、确定性、不依赖 AI 或数据库。基于占星的元素关系 + 黄道相位距离，
// 让结果有可解释的逻辑，而不是随机数。仅为娱乐参考。
import { getSign, isValidSign, type SignKey, ZODIAC_SIGNS } from '../astrology/signs'

export type ScoreKey = 'love' | 'friendship' | 'trust' | 'communication' | 'values'
export const SCORE_KEYS: ScoreKey[] = ['love', 'friendship', 'trust', 'communication', 'values']

export interface CompatibilityScores {
  love: number
  friendship: number
  trust: number
  communication: number
  values: number
  overall: number
  strengths: ScoreKey[]
  challenges: ScoreKey[]
}

type Element = 'fire' | 'earth' | 'air' | 'water'

// 元素亲和度：同元素与互补元素（火/风、土/水）通常更顺；对宫元素有张力但也互补。
const ELEMENT_AFFINITY: Record<Element, Record<Element, number>> = {
  fire:  { fire: 82, earth: 58, air: 88, water: 55 },
  earth: { fire: 58, earth: 84, air: 54, water: 86 },
  air:   { fire: 88, earth: 54, air: 83, water: 57 },
  water: { fire: 55, earth: 86, air: 57, water: 85 },
}

// 黄道角度差 → 相位分数。0同相/60六合/90四分/120三分/180对宫。
function aspectScore(diff: number): number {
  const d = Math.min(diff, 12 - diff) // 星座序号差折算到 0-6
  if (d === 0) return 80   // 同星座：理解但易共振放大
  if (d === 1) return 58   // 半六合：轻微摩擦
  if (d === 2) return 90   // 六合：协作
  if (d === 3) return 52   // 四分：张力
  if (d === 4) return 92   // 三分：和谐
  if (d === 5) return 60   // 梅花：需要磨合
  return 68                 // 对宫：吸引与互补并存
}

const clamp = (n: number) => Math.max(35, Math.min(98, Math.round(n)))

function indexOf(sign: SignKey): number {
  return ZODIAC_SIGNS.findIndex((s) => s.key === sign)
}

/** 计算两星座五维分数。a、b 顺序不影响结果。 */
export function computeScores(aRaw: string, bRaw: string): CompatibilityScores | null {
  if (!isValidSign(aRaw) || !isValidSign(bRaw)) return null
  const a = aRaw as SignKey
  const b = bRaw as SignKey
  const ea = getSign(a).element as Element
  const eb = getSign(b).element as Element
  const affinity = ELEMENT_AFFINITY[ea][eb]
  const idxDiff = Math.abs(indexOf(a) - indexOf(b))
  const aspect = aspectScore(idxDiff)
  const base = affinity * 0.55 + aspect * 0.45

  // 每个维度在基础分上做小幅、有逻辑的偏移
  const same = a === b ? 1 : 0
  const scores: CompatibilityScores = {
    love:         clamp(base + (ea === eb ? 4 : 0) + (aspect >= 90 ? 3 : 0)),
    friendship:   clamp(base + (ea === 'air' || eb === 'air' ? 6 : 0)),
    trust:        clamp(base + (ea === 'earth' || eb === 'earth' ? 5 : 0) - same * 2),
    communication:clamp(base + ((ea === 'air' && eb === 'air') ? 8 : 0) + ((ea === 'fire' && eb === 'air') ? 5 : 0)),
    values:       clamp(base + (ea === eb ? 5 : 0)),
    overall: 0,
    strengths: [],
    challenges: [],
  }

  const values = SCORE_KEYS.map((k) => scores[k])
  scores.overall = clamp(Math.round(values.reduce((s, n) => s + n, 0) / values.length))

  // 最高两项为优势，最低一项为挑战
  const ranked = [...SCORE_KEYS].sort((x, y) => scores[y] - scores[x])
  scores.strengths = ranked.slice(0, 2)
  scores.challenges = [ranked[ranked.length - 1]]

  return scores
}

export const SCORE_LABELS: Record<string, Record<string, string>> = {
  en: { love: 'Love', friendship: 'Friendship', trust: 'Trust', communication: 'Communication', values: 'Values' },
  zh: { love: '爱情', friendship: '友情', trust: '信任', communication: '沟通', values: '价值观' },
  id: { love: 'Cinta', friendship: 'Persahabatan', trust: 'Kepercayaan', communication: 'Komunikasi', values: 'Nilai' },
  ar: { love: 'الحب', friendship: 'الصداقة', trust: 'الثقة', communication: 'التواصل', values: 'القيم' },
  sw: { love: 'Mapenzi', friendship: 'Urafiki', trust: 'Uaminifu', communication: 'Mawasiliano', values: 'Maadili' },
  ms: { love: 'Cinta', friendship: 'Persahabatan', trust: 'Kepercayaan', communication: 'Komunikasi', values: 'Nilai' },
}
