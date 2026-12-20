// 二次元年轻化文案层：界面元素（标题/标签/CTA/能量词）统一语气。
// 面向海外年轻用户（女性占比高），温和二次元风格。
// 注意：这里只放界面短文案；运势正文由 AI prompt（lib/ai/types.ts）统一生成。
// 文案红线：不写可验证的具体事件断言（如"12月必定升职"），用"能量/趋势/好运"表达。

export type ToneCopy = {
  eyebrow: string
  dailyTitle: string
  monthlyTitle: string
  yearlyTitle: string
  energyHigh: string
  energySoft: string
  luckyLabel: string
  ctaExplore: string
  ctaUnlock: string
}

const EN: ToneCopy = {
  eyebrow: '✧ your star vibes ✧',
  dailyTitle: 'Today’s star vibes',
  monthlyTitle: 'Your monthly cosmos',
  yearlyTitle: 'Your year in the stars',
  energyHigh: 'Energy is glowing ✦',
  energySoft: 'Soft and steady vibes',
  luckyLabel: 'Lucky nudge',
  ctaExplore: 'Peek at my reading ✦',
  ctaUnlock: 'Unlock the full magic',
}

const ZH: ToneCopy = {
  eyebrow: '✧ 今日星之能量 ✧',
  dailyTitle: '今日星象能量',
  monthlyTitle: '本月星空物语',
  yearlyTitle: '你的年度星运',
  energyHigh: '能量满格 ✦',
  energySoft: '温柔而稳定的气场',
  luckyLabel: '开运小提示',
  ctaExplore: '看看我的运势 ✦',
  ctaUnlock: '解锁完整星运',
}

export function toneCopy(locale: string): ToneCopy {
  return locale === 'zh' ? ZH : EN
}
