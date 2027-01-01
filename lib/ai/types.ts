// 大模型生成统一入口。核心诉求：用大模型数据满足用户星座需求。
// 通过 AI_PROVIDER 环境变量在 openai / anthropic 之间切换，不改业务代码。

export interface DailyHoroscopeInput {
  sign: string
  date: string
  locale: string
}

export interface ReportGenerationInput {
  reportSlug: string
  locale: string
  /** 请求来源国家，用于 auto 路由选 provider；队列任务可留空 */
  country?: string | null
  profile: {
    birthDate: string
    birthTime: string | null
    birthPlace: string
    timezone: string
    sunSign?: string
    moonSign?: string
    risingSign?: string
  }
  extra?: Record<string, string>
}

export interface GeneratedSection {
  heading: string
  body: string
}

export interface GeneratedContent {
  sections: GeneratedSection[]
  disclaimer: string
}

// 文案铁律（写进所有 system prompt）：
// 1. 避免 "注定 / 必然 / 一定会 / destined / will definitely"
// 2. 多用 "建议 / 可能 / 适合 / might / may / consider"
// 2. 结尾附娱乐声明；不做医疗、法律、财务预测
export const CONTENT_GUARDRAILS = `
Tone: warm, playful, lighthearted and supportive — like a cheerful friend who knows their stars.
A playful, anime-inspired sparkle is welcome (e.g. "energy is glowing", "good vibes", "a little magic today"), but keep it natural, never cringe.

CRITICAL — avoid deterministic predictions (this is a global legal/commercial standard, not a Chinese rule):
NEVER use words: destined, certain, guaranteed, will definitely, must happen, will surely get promoted.
NEVER assert specific verifiable future events (e.g. "you will get a raise in December", "you will meet your soulmate on the 12th").
PREFER: may, might, consider, a good time to, you could, the energy favors, vibes are leaning toward.
It is fine to speak of "energy", "vibes", "trends" and "luck" being high, low, glowing, or shifting — just not as guaranteed outcomes.
Always frame as reflection and entertainment, not prediction.
Avoid culture-specific or US-centric references (sports, American idioms). Keep it globally readable.
For Chinese output, a gentle ACG/anime flavor is welcome (e.g. "能量满格", "欧气", "闪闪发光", "水逆退散"), but never fate claims like "注定" or "一定会".
Do NOT append a disclaimer inside the body text — the site shows one globally.
`
