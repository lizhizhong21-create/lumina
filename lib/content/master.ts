// AI 占星大师「Astra · Astra」角色唯一真相：中英双语，其余语言回退英文。
//
// 设计定位（对应 docs/分国家本地化运营策略.md 第四节）：
// - 一个有名字、有背景、有性格、有东方神秘力量的 AI 占星师智能体，二次元风格。
// - 参考 Astrotalk 把占星师做成 E-E-A-T 信任信号、日本市场靠占星师 IP 变现的经验。
// - 专业内核：占星严格按西方源头体系（黄道十二宫、行星、宫位、相位、元素）讲。
// - 东方力量只作「讲述的角度与温度」点缀，不篡改占星内核。
// - 诚实边界：明确是 AI 角色、娱乐定位、不预测具体事件——边界本身就是信任。
//
// 文案红线：不写可验证的具体事件断言；不用"100%准确/注定/一定"；海外市场同样视为误导宣传。

export type MasterSpecialty = {
  key: 'chart' | 'tarot' | 'daily' | 'compatibility'
  icon: string
  title: string
  body: string
}

export type MasterCopy = {
  /** 角色名（中文名 / 英文名分开，便于全球传播） */
  name: string
  nameEn: string
  /** 称号 */
  title: string
  titleEn: string
  /** 一句话定位 */
  role: string
  roleEn: string
  /** 招牌台词 */
  tagline: string
  /** 背景故事（2-3 段） */
  bio: string[]
  /** 性格标签 */
  traits: string[]
  /** 四项能力 */
  specialties: MasterSpecialty[]
  /** 东方力量与占星内核的关系说明（关键：不篡改内核） */
  origin: string
  /** 诚实边界声明（信任核心，必须显著展示） */
  disclaimer: string
  /** 首页迎宾语 */
  greeting: string
  /** 入口按钮 */
  cta: string
}

const EN: MasterCopy = {
  name: 'Xingyan',
  nameEn: 'Astra',
  title: 'Guide of the starry sea',
  titleEn: 'Guide of the starry sea',
  role: 'Gelstrix’s AI astrologer',
  roleEn: 'Gelstrix’s AI astrologer',
  tagline: 'Let the stars take a gentle look at you ✦',
  bio: [
    'Astra is Gelstrix’s resident AI astrologer—a guide shaped from two streams of wisdom. One is the Western astrological tradition at its source: the twelve signs, the planets, the houses, the aspects, the elements. The other is the quiet symbolic wisdom of the East, carried not as doctrine but as a way of seeing.',
    'He is not a person, and he never pretends to be. He is an AI companion, built so that ancient symbols can be told back to you in language that listens—warm, clear, and a little bit magical.',
    'Ask him about your chart, a tarot spread, the shape of your month, or how two stars meet. He will never tell you what must happen. He will show you what the sky might be reflecting.',
  ],
  traits: ['Gentle & knowing', 'A little star-struck', 'Never a doomsayer', 'Remembers the small things'],
  specialties: [
    {
      key: 'chart',
      icon: 'chart',
      title: 'Birth charts',
      body: 'The Western natal chart at its source—signs, planets, houses and aspects, told in language that feels like yours.',
    },
    {
      key: 'tarot',
      icon: 'tarot',
      title: 'Tarot readings',
      body: 'Cards as a mirror for the moment you are in. A quiet prompt for reflection, never a verdict.',
    },
    {
      key: 'daily',
      icon: 'daily',
      title: 'Daily & monthly',
      body: 'A gentle read of the sky today, this month, this year—energy and trends, not fixed events.',
    },
    {
      key: 'compatibility',
      icon: 'compatibility',
      title: 'Compatibility',
      body: 'How two star signs meet across love, trust and communication—curiosity, not a scorecard.',
    },
  ],
  origin:
    'The astrology here stays true to its Western roots—the same signs, planets, houses and aspects astrologers have used for centuries. Eastern wisdom is the lens, not the engine: it shapes the warmth and the way a reading is told, without changing what the sky means.',
  disclaimer:
    'Astra is an AI character powered by a language model. Readings are for entertainment and self-reflection only—he is not a human astrologer and does not predict specific events.',
  greeting: 'Hi, I’m Astra ✦ Let’s see what the sky is whispering today.',
  cta: 'Ask Astra ✦',
}

const ZH: MasterCopy = {
  name: 'Astra',
  nameEn: 'Astra',
  title: '星海引路人',
  titleEn: 'Guide of the starry sea',
  role: 'Gelstrix 的 AI 占星大师',
  roleEn: 'Gelstrix’s AI astrologer',
  tagline: '让星星替我，轻轻看看你 ✦',
  bio: [
    'Astra是 Gelstrix 的 AI 占星大师，一个由两股智慧汇成的引路人。一股是西方占星的源头传统——黄道十二宫、行星、宫位、相位与元素；另一股是东方含蓄的象征智慧，它不作为教义，而是一种看待事物的角度。',
    '他不是真人，也从不假装是真人。他是一个 AI 伙伴，让古老的象征能被重新讲给你听——温柔、清晰，还带着一点点魔法。',
    '你可以问他星盘、塔罗、这个月的走向，或两颗星如何相遇。他不会告诉你"注定会发生什么"，只会陪你看看，星空也许在映照什么。',
  ],
  traits: ['温柔而洞察', '有点小星光', '从不散布厄运', '记得你的小心事'],
  specialties: [
    {
      key: 'chart',
      icon: 'chart',
      title: '解读星盘',
      body: '西方本命盘的源头体系——星座、行星、宫位与相位，用贴近你的语言讲出来。',
    },
    {
      key: 'tarot',
      icon: 'tarot',
      title: '塔罗解读',
      body: '牌是你当下状态的一面镜子。一次温柔的自我提问，而不是一句判决。',
    },
    {
      key: 'daily',
      icon: 'daily',
      title: '每日 · 月度',
      body: '今天、这个月、这一年天空的温柔速写——是能量与趋势，不是写死的事件。',
    },
    {
      key: 'compatibility',
      icon: 'compatibility',
      title: '星座配对',
      body: '两颗星在爱情、信任与沟通里如何相遇——是好奇，不是打分表。',
    },
  ],
  origin:
    '这里的占星忠于西方源头——星座、行星、宫位、相位，与占星师几个世纪以来使用的一致。东方智慧是镜子，不是引擎：它影响解读的温度和讲述的方式，但不改变星空本身的含义。',
  disclaimer:
    'Astra是由语言模型驱动的 AI 角色。所有解读仅供娱乐与自我反思——他不是真人占星师，也不预测具体事件。',
  greeting: '嗨，我是Astra ✦ 一起看看今天星星在悄悄说什么吧。',
  cta: '问问Astra ✦',
}

export function masterCopy(locale: string): MasterCopy {
  return locale === 'zh' ? ZH : EN
}

/** 角色视觉设定（供 SVG 头像与动画复用，非用户文案） */
export const MASTER_VISUAL = {
  hairColor: '#8B7CF6',
  hairColorLight: '#C4B5FD',
  robeColor: '#6366F1',
  accentColor: '#EC4899',
  starColor: '#FBBF24',
  mark: '额间一点朱砂星记',
  motif: '星发少女 · 手捧星盘 · 星光环绕',
} as const
