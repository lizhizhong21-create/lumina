// 12 星座基础数据：符号、元素、日期区间、多语言名称、掌管星。
// 太阳星座计算只依赖出生月日，纯本地计算，不调用任何外部服务。

export const ZODIAC_SIGNS = [
  { key: 'aries',       symbol: '♈︎', element: 'fire',   planet: 'Mars',    start: [3, 21],  end: [4, 19],
    names: { en: 'Aries',       zh: '白羊座', id: 'Aries',       ar: 'الحمل',   sw: 'Aries',      ms: 'Aries' } },
  { key: 'taurus',      symbol: '♉︎', element: 'earth',  planet: 'Venus',   start: [4, 20],  end: [5, 20],
    names: { en: 'Taurus',      zh: '金牛座', id: 'Taurus',      ar: 'الثور',   sw: 'Taurus',     ms: 'Taurus' } },
  { key: 'gemini',      symbol: '♊︎', element: 'air',    planet: 'Mercury', start: [5, 21],  end: [6, 21],
    names: { en: 'Gemini',      zh: '双子座', id: 'Gemini',      ar: 'الجوزاء', sw: 'Gemini',     ms: 'Gemini' } },
  { key: 'cancer',      symbol: '♋︎', element: 'water',  planet: 'Moon',    start: [6, 22],  end: [7, 22],
    names: { en: 'Cancer',      zh: '巨蟹座', id: 'Cancer',      ar: 'السرطان', sw: 'Cancer',     ms: 'Cancer' } },
  { key: 'leo',         symbol: '♌︎', element: 'fire',   planet: 'Sun',     start: [7, 23],  end: [8, 22],
    names: { en: 'Leo',         zh: '狮子座', id: 'Leo',         ar: 'الأسد',   sw: 'Leo',        ms: 'Leo' } },
  { key: 'virgo',       symbol: '♍︎', element: 'earth',  planet: 'Mercury', start: [8, 23],  end: [9, 22],
    names: { en: 'Virgo',       zh: '处女座', id: 'Virgo',       ar: 'العذراء', sw: 'Virgo',      ms: 'Virgo' } },
  { key: 'libra',       symbol: '♎︎', element: 'air',    planet: 'Venus',   start: [9, 23],  end: [10, 23],
    names: { en: 'Libra',       zh: '天秤座', id: 'Libra',       ar: 'الميزان', sw: 'Libra',      ms: 'Libra' } },
  { key: 'scorpio',     symbol: '♏︎', element: 'water',  planet: 'Pluto',   start: [10, 24], end: [11, 22],
    names: { en: 'Scorpio',     zh: '天蝎座', id: 'Scorpio',     ar: 'العقرب',  sw: 'Scorpio',    ms: 'Scorpio' } },
  { key: 'sagittarius', symbol: '♐︎', element: 'fire',   planet: 'Jupiter', start: [11, 23], end: [12, 21],
    names: { en: 'Sagittarius', zh: '射手座', id: 'Sagittarius', ar: 'القوس',   sw: 'Sagittarius',ms: 'Sagittarius' } },
  { key: 'capricorn',   symbol: '♑︎', element: 'earth',  planet: 'Saturn',  start: [12, 22], end: [1, 19],
    names: { en: 'Capricorn',   zh: '摩羯座', id: 'Capricorn',   ar: 'الجدي',   sw: 'Capricorn',  ms: 'Capricorn' } },
  { key: 'aquarius',    symbol: '♒︎', element: 'air',    planet: 'Uranus',  start: [1, 20],  end: [2, 18],
    names: { en: 'Aquarius',    zh: '水瓶座', id: 'Aquarius',    ar: 'الدلو',   sw: 'Aquarius',   ms: 'Aquarius' } },
  { key: 'pisces',      symbol: '♓︎', element: 'water',  planet: 'Neptune', start: [2, 19],  end: [3, 20],
    names: { en: 'Pisces',      zh: '双鱼座', id: 'Pisces',      ar: 'الحوت',   sw: 'Pisces',     ms: 'Pisces' } },
] as const

export type SignKey = (typeof ZODIAC_SIGNS)[number]['key']
export type LocaleNameMap = (typeof ZODIAC_SIGNS)[number]['names']

export function isValidSign(value: string): value is SignKey {
  return ZODIAC_SIGNS.some((s) => s.key === value)
}

export function getSign(key: SignKey) {
  return ZODIAC_SIGNS.find((s) => s.key === key)!
}

export function signName(key: SignKey, locale: string): string {
  const sign = getSign(key)
  const names = sign.names as Record<string, string>
  return names[locale] || names.en
}

/** 由出生月日计算太阳星座。month 为 1-12。 */
export function sunSignFromBirth(month: number, day: number): SignKey {
  for (const s of ZODIAC_SIGNS) {
    const [sm, sd] = s.start
    const [em, ed] = s.end
    if (sm <= em) {
      if (month === sm && day >= sd) return s.key
      if (month === em && day <= ed) return s.key
      if (month > sm && month < em) return s.key
    } else {
      // 跨年区间（摩羯座：12/22 - 1/19）
      if (month === sm && day >= sd) return s.key
      if (month === em && day <= ed) return s.key
      if (month > sm || month < em) return s.key
    }
  }
  return 'pisces'
}

/** 太阳星座的关键词，用于生成 prompt 和 mock 文案，让内容有星座个性。 */
export const SIGN_TRAITS: Record<SignKey, { en: string; zh: string }> = {
  aries:       { en: 'initiative, courage and a fresh start', zh: '主动、勇气与新的开始' },
  taurus:      { en: 'steadiness, comfort and practical value', zh: '稳定、舒适与实际价值' },
  gemini:      { en: 'curiosity, conversation and fresh ideas', zh: '好奇、交流与新想法' },
  cancer:      { en: 'care, intuition and a sense of belonging', zh: '关怀、直觉与归属感' },
  leo:         { en: 'warmth, creativity and quiet confidence', zh: '温暖、创造力与从容的自信' },
  virgo:       { en: 'order, reflection and small improvements', zh: '条理、反思与细微的改进' },
  libra:       { en: 'balance, harmony and fair perspective', zh: '平衡、和谐与公正的视角' },
  scorpio:     { en: 'depth, focus and honest emotion', zh: '深度、专注与真诚的情感' },
  sagittarius: { en: 'exploration, optimism and wide horizons', zh: '探索、乐观与开阔的视野' },
  capricorn:   { en: 'patience, structure and long-term goals', zh: '耐心、结构与长期目标' },
  aquarius:    { en: 'originality, fresh perspectives and community', zh: '独特、新颖视角与社群' },
  pisces:      { en: 'imagination, empathy and gentle flow', zh: '想象、共情与柔和的节奏' },
}
