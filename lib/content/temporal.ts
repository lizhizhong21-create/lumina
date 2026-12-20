// 月度 / 年度运势数据层：本地确定性生成，零 API 调用、零延迟、永不空白。
// 思路与配对评分一致：星座特质 + 时间 + 双语模板组合出有信息量的内容。
// 文案：温和二次元语气，面向海外年轻用户；不写可验证的具体事件断言。
import { SIGN_TRAITS, type SignKey } from '../astrology/signs'

export type TemporalSection = { label: string; body: string }
export type TemporalReading = {
  headline: string
  energy: string
  sections: TemporalSection[]
  lucky: string
}

function hash(input: string): number {
  let h = 2166136261
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

const MONTHS_EN = ['January','February','March','April','May','June','July','August','September','October','November','December']
const MONTHS_ZH = ['一月','二月','三月','四月','五月','六月','七月','八月','九月','十月','十一月','十二月']

// 每月一个"季节能量"主题，让不同月份内容有区分度
const MONTH_THEME_EN = [
  'a fresh start and quiet planning', 'warming connections and small joys', 'momentum and new ideas',
  'steady growth and practical steps', 'a lighter, more social mood', 'reflection and gentle recalibration',
  'confidence and creative spark', 'a slower, more intentional pace', 'focus and fresh routines',
  'balance and honest conversation', 'deeper bonds and shared moments', 'celebration and looking ahead',
]
const MONTH_THEME_ZH = [
  '新的开始与安静的规划', '回暖的关系与小确幸', '前进的动力与新点子',
  '稳步成长与务实步伐', '更轻盈、更爱社交的心情', '反思与温柔的调整',
  '自信与创造的火花', '更慢、更有意识的节奏', '专注与新的日常',
  '平衡与坦诚的对话', '更深的羁绊与共处时光', '庆祝与展望未来',
]

function traitZh(sign: SignKey): string {
  // SIGN_TRAITS 已有中英两版，这里直接取中文
  return SIGN_TRAITS[sign].zh
}
function traitEn(sign: SignKey): string {
  return SIGN_TRAITS[sign].en
}

/** 月度运势 */
export function monthlyReading(sign: SignKey, month: number, locale: string): TemporalReading {
  const zh = locale === 'zh'
  const m = Math.max(0, Math.min(11, month))
  const seed = hash(`${sign}-${m}`)
  const trait = zh ? traitZh(sign) : traitEn(sign)
  const theme = zh ? MONTH_THEME_ZH[m] : MONTH_THEME_EN[m]
  const monthName = zh ? MONTHS_ZH[m] : MONTHS_EN[m]
  const signName = zh ? signNameZh(sign) : signNameEn(sign)

  if (zh) {
    return {
      headline: `${monthName} · ${signName}星运`,
      energy: seed % 3 === 0 ? '能量满格 ✦' : seed % 3 === 1 ? '温柔上升中' : '稳稳发光中',
      sections: [
        { label: '整体氛围', body: `${monthName}的星空，对${signName}来说围绕「${theme}」展开。你天生的${trait}会在这段时间找到舒服的着力点——不必急着冲刺，顺着自己的节奏走，反而更容易遇到小惊喜。` },
        { label: '爱情 & 人际', body: `感情线的能量偏向${seed % 2 === 0 ? '靠近与坦诚' : '轻松与陪伴'}。适合一次不设 agenda 的聊天，或把想说的话温柔说出口。单身的话，多参与喜欢的活动，容易遇到频率相同的人。` },
        { label: '事业 & 财运', body: `工作方面，${trait}是你的隐藏加分项。把大目标拆成几个小步骤，会比一次硬冲更稳妥。财务上适合做一次简单的整理，看清手里的资源，心里也更踏实。` },
        { label: '身心小叮咛', body: `记得给自己留白。规律作息、出门走走、少一点自我苛责——这些小事累积起来，就是你这个月最稳的开运符。` },
      ],
      lucky: `开运关键词：${['好奇心', '深呼吸', '小步走', '说出来', '慢一点'][seed % 5]}`,
    }
  }

  return {
    headline: `${monthName} · ${signName} horoscope`,
    energy: seed % 3 === 0 ? 'Energy is glowing ✦' : seed % 3 === 1 ? 'Softly rising vibes' : 'Steady, shining energy',
    sections: [
      { label: 'Overall vibe', body: `For ${signName}, ${monthName} unfolds around ${theme}. Your natural ${trait} finds a comfortable rhythm here — there’s no rush to push hard. Following your own pace tends to bring the sweetest little surprises.` },
      { label: 'Love & connections', body: `The energy in relationships leans toward ${seed % 2 === 0 ? 'closeness and honesty' : 'ease and companionship'}. It’s a lovely time for an unhurried chat, or for saying something kind you’ve been holding in. If you’re single, joining activities you genuinely enjoy makes meeting like-minded people feel natural.` },
      { label: 'Career & money', body: `At work, ${trait} is your quiet advantage. Breaking a big goal into smaller steps will serve you better than one big push. On the money front, a simple tidy-up of what you have brings a welcome sense of calm.` },
      { label: 'Wellbeing note', body: `Leave a little space for yourself. Steady sleep, a short walk, and a bit less self-criticism add up to your most reliable good-luck charm this month.` },
    ],
    lucky: `Lucky nudge: ${['curiosity', 'a deep breath', 'small steps', 'speaking up', 'slowing down'][seed % 5]}`,
  }
}

/** 年度运势 */
export function yearlyReading(sign: SignKey, year: number, locale: string): TemporalReading {
  const zh = locale === 'zh'
  const seed = hash(`${sign}-y${year}`)
  const trait = zh ? traitZh(sign) : traitEn(sign)
  const signName = zh ? signNameZh(sign) : signNameEn(sign)

  if (zh) {
    return {
      headline: `${year}年 · ${signName}年度星运`,
      energy: seed % 2 === 0 ? '闪闪发光的一年 ✦' : '稳步展开的一年',
      sections: [
        { label: '年度主题', body: `${year}年，${signName}的关键词是「${['自我探索', '关系升温', '稳步积累', '勇敢尝试', '内在成长'][seed % 5]}」。你天生的${trait}会贯穿整年，成为你面对变化时的稳定底气。` },
        { label: '爱情 & 关系', body: `感情这年更看重质量而非数量。无论是单身还是有伴，真诚表达与好好倾听，都会让关系更靠近你期待的样子。下半年适合给重要的人多一点时间和耐心。` },
        { label: '事业 & 成长', body: `事业上，${trait}会帮你在适合自己的方向上慢慢积累。与其频繁切换目标，不如认准一两件事深耕。这一年 reward「持续」更胜过「一时冲刺」。` },
        { label: '身心 & 好运', body: `照顾好精力，就是全年最好的开运方式。建立一两个能长期坚持的小习惯，比宏大的计划更改变生活。记得：星象是陪伴，真正点亮日子的是你的选择。` },
      ],
      lucky: `年度幸运色：${['奶油紫', '樱花粉', '星空蓝', '薄荷绿', '暖金色'][seed % 5]}`,
    }
  }

  return {
    headline: `${year} · ${signName} yearly horoscope`,
    energy: seed % 2 === 0 ? 'A year full of sparkle ✦' : 'A gently unfolding year',
    sections: [
      { label: 'Yearly theme', body: `For ${signName}, ${year} carries the theme of ${['self-discovery', 'deeper connections', 'steady building', 'brave new tries', 'inner growth'][seed % 5]}. Your natural ${trait} runs through the year as a steady source of confidence when things shift.` },
      { label: 'Love & relationships', body: `This year, quality matters more than quantity in love. Whether single or partnered, honest expression and good listening bring relationships closer to what you hope for. The second half is lovely for giving important people more time and patience.` },
      { label: 'Career & growth', body: `At work, ${trait} helps you build slowly in the direction that fits you. Rather than switching goals often, going deep on one or two things pays off. This year rewards consistency more than a single sprint.` },
      { label: 'Wellbeing & luck', body: `Caring for your energy is the best good-luck charm all year. One or two small habits you can keep beat grand plans. Remember: the stars are a companion — your choices are what truly light up the days.` },
    ],
    lucky: `Yearly lucky color: ${['cream violet', 'sakura pink', 'starry blue', 'mint green', 'warm gold'][seed % 5]}`,
  }
}

function signNameEn(sign: SignKey): string {
  return sign.charAt(0).toUpperCase() + sign.slice(1)
}
function signNameZh(sign: SignKey): string {
  const map: Record<string, string> = {
    aries: '白羊座', taurus: '金牛座', gemini: '双子座', cancer: '巨蟹座', leo: '狮子座', virgo: '处女座',
    libra: '天秤座', scorpio: '天蝎座', sagittarius: '射手座', capricorn: '摩羯座', aquarius: '水瓶座', pisces: '双鱼座',
  }
  return map[sign] || sign
}
