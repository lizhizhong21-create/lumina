// 自有个性化内容引擎（Gelstrix Personalization Engine）。
// 设计原则：
//   1. 底座内容（sign × date × locale）保持全局缓存，SEO 与爬虫看到稳定完整的页面；
//   2. 有出生档案的登录用户叠加「个人星盘层」——真实月亮/上升/过境相位决定维度顺序、
//      导语、幸运牌与推荐，零 token、毫秒级、千人千面；
//   3. AI 增强层按需异步生成并缓存，所有调用统一带 prompt_version 与日志，便于持续迭代；
//   4. 任何环节失败都优雅降级到底座内容，绝不空白、绝不阻塞页面。
import { generateObject } from 'ai'
import { createClient } from '@supabase/supabase-js'
import { aiConfigured, getModel, isQuotaError, modelPool } from '@/lib/ai/model'
import { horoscopeObjectSchema, type HoroscopeObject } from '@/lib/ai/schema'
import { CONTENT_GUARDRAILS } from '@/lib/ai/types'
import { LANG_NAME, type Locale } from '@/lib/i18n'
import { isValidSign, signName, type SignKey } from '@/lib/astrology/signs'
import { buildPersonalChart, type BirthProfile, type PersonalChart } from '@/lib/astrology/personal'
import { cardFor } from './cards'

export const PROMPT_VERSION = 'personal-v2'

export type FocusKey = PersonalChart['focusOrder'][number]

export interface PersonalBrief {
  chart: PersonalChart
  headline: string
  intro: string
  focusLabels: string[]
  aspectNote: string
  ritualCard: { name: string; meaning: string }
  recommendedCta: 'natal-chart' | 'compatibility-reading' | 'annual-forecast'
}

const FOCUS_LABELS: Record<string, { en: string; zh: string }> = {
  personal_life: { en: 'Personal life', zh: '个人生活' },
  career: { en: 'Career', zh: '事业' },
  health: { en: 'Energy & rest', zh: '精力与休息' },
  mood: { en: 'Emotional tone', zh: '情绪' },
  travel: { en: 'Places & movement', zh: '出行' },
  luck: { en: 'Momentum', zh: '运势节奏' },
}

const ASPECT_NOTES: Record<PersonalChart['aspect'], { en: string; zh: string }> = {
  conjunction: { en: 'Today’s Moon sits close to your natal Moon — emotions and intuition run close to the surface.', zh: '今日月亮贴近你的本命月亮，情绪与直觉都更贴近表面。' },
  sextile: { en: 'A gentle sextile supports small, practical steps and open conversations.', zh: '柔和的六合支持踏实的小步推进与坦诚交流。' },
  square: { en: 'A tense square asks for patience; slow down and give yourself room to breathe.', zh: '四分相位带来一点张力，放慢节奏、给自己留出呼吸空间。' },
  trine: { en: 'A flowing trine makes today well suited to creative work and steady progress.', zh: '顺畅的三分相位适合创作与稳步推进。' },
  opposition: { en: 'An opposing Moon highlights balance between your own needs and those around you.', zh: '对分相位提醒你在自己的需要与他人的期待之间找平衡。' },
  other: { en: 'The Moon moves through a quiet stretch today — a good day to notice small details.', zh: '今日月亮行经平缓区间，适合留意生活里的小细节。' },
}

/** 组装个人化摘要：纯计算，零 token，可供页面与 AI prompt 共用 */
export function composePersonalBrief(chart: PersonalChart, locale: string): PersonalBrief {
  const zh = locale === 'zh'
  const moon = chart.moon ? signName(chart.moon, locale) : ''
  const rising = chart.rising ? signName(chart.rising, locale) : ''
  const todayMoon = signName(chart.todayMoon, locale)
  const sun = signName(chart.sun, locale)
  const focus = chart.focusOrder.slice(0, 2).map((k) => FOCUS_LABELS[k][zh ? 'zh' : 'en'])

  const headline = zh
    ? `为 ${sun} · ${moon}月 · ${rising ? rising + '上升' : '上升未知'} 定制`
    : `Written for ${sun} sun · ${moon} moon${rising ? ` · ${rising} rising` : ''}`

  const intro = zh
    ? `今天月亮行经${todayMoon}，与你的本命月亮形成约 ${chart.moonSunAngle}° 的角度。${ASPECT_NOTES[chart.aspect].zh} 我们据此把${focus.join('与')}放在今天的阅读前面。`
    : `The Moon is moving through ${todayMoon}, forming roughly ${chart.moonSunAngle}° with your natal Moon. ${ASPECT_NOTES[chart.aspect].en} Today we bring ${focus.join(' and ')} to the front of your reading.`

  const recommendedCta: PersonalBrief['recommendedCta'] = chart.aspect === 'square' || chart.aspect === 'opposition'
    ? 'compatibility-reading'
    : chart.elements.water >= chart.elements.fire && chart.elements.water >= chart.elements.air
      ? 'natal-chart'
      : 'annual-forecast'

  return {
    chart,
    headline,
    intro,
    focusLabels: focus,
    aspectNote: ASPECT_NOTES[chart.aspect][zh ? 'zh' : 'en'],
    ritualCard: cardFor(chart, zh),
    recommendedCta,
  }
}

/**
 * 在通用底座上叠加个人星盘层：
 * - 按个人重点重排 6 个维度（顺序不同 → 首屏不同）
 * - 用基于星盘的幸运牌替换通用幸运牌
 * - 返回 PersonalBrief 供前端展示「为你定制」区块
 */
export function personalizeHoroscope(
  base: HoroscopeObject,
  chart: PersonalChart,
  locale: string
): { content: HoroscopeObject; brief: PersonalBrief } {
  const brief = composePersonalBrief(chart, locale)
  const byKey = new Map(base.dimensions.map((d) => [d.key, d]))
  const ordered = [...chart.focusOrder, ...base.dimensions.map((d) => d.key)]
    .filter((k, i, arr) => arr.indexOf(k) === i)
    .map((k) => byKey.get(k))
    .filter((d): d is HoroscopeObject['dimensions'][number] => Boolean(d))

  return {
    content: {
      dimensions: ordered.length ? ordered : base.dimensions,
      ritualCard: brief.ritualCard,
      luckySign: brief.aspectNote,
    },
    brief,
  }
}

/** 统一 AI 调用日志：写 ai_call_logs 表，表不存在时静默忽略，不阻塞业务 */
export async function logAiCall(entry: {
  purpose: string
  prompt_version: string
  model: string | null
  success: boolean
  latency_ms: number
  error?: string
  user_id?: string | null
}) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return
  try {
    const admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
    await admin.from('ai_call_logs').insert({
      ...entry,
      created_at: new Date().toISOString(),
    })
  } catch {
    // 表未建或网络异常时忽略，日志是观测能力而非主链路
  }
}

/** 个人星盘增强 prompt（AI 可用时按需生成，带版本与日志） */
export function personalHoroscopePrompt(opts: {
  brief: PersonalBrief
  date: string
  locale: Locale
  viewingSign?: SignKey
}) {
  const lang = LANG_NAME[opts.locale] || LANG_NAME.en
  const { chart } = opts.brief
  const viewingLine = opts.viewingSign
    ? `The person is currently reading the ${signName(opts.viewingSign, 'en')} daily horoscope. Explicitly connect your reflection to that sign's themes while keeping it personal to this natal chart.\n`
    : ''
  const user = `Write a genuinely personal daily reflection for ${opts.date} in ${lang}.
${viewingLine}The person's natal chart:
- Sun: ${signName(chart.sun, 'en')}
- Moon: ${chart.moon ? signName(chart.moon, 'en') : 'unknown'}
- Rising: ${chart.rising ? signName(chart.rising, 'en') : 'unknown'}
- Element mix (fire/earth/air/water): ${JSON.stringify(chart.elements)}
Today's sky:
- Sun in ${signName(chart.todaySun, 'en')}, Moon in ${signName(chart.todayMoon, 'en')}
- Moon-to-natal-Moon angle: ${chart.moonSunAngle}° (${chart.aspect})
- Recommended focus order: ${chart.focusOrder.join(', ')}

Produce a JSON object with exactly these fields:
- "dimensions": array of exactly 6 objects with "key" (personal_life, career, health, mood, travel, luck) and "body" (90-160 characters in ${lang}).
  Craft requirements that make this feel uncannily personal, never generic horoscope filler:
  1. At least 3 of the 6 bodies must cite a concrete chart detail (the ${chart.moonSunAngle}° Moon angle, the person's Moon/rising sign or element mix) and explain what it means in everyday life.
  2. Every body must include ONE small, specific, doable action for today (e.g. "send one honest message", "put a 10-minute buffer before the call", "write down one thing you want to keep"), not vague encouragement.
  3. Never begin a body with "<sign> energy", "<sign> vibes", or "Today is a good day for". Vary sentence openings across all six; do not repeat the same aspect phrase in every dimension.
  4. Make the six dimensions feel like six different moments of the same day, not six rewrites of one idea.
- "ritualCard": { "name": "${opts.brief.ritualCard.name}", "meaning": "1-2 gentle sentences in ${lang} that tie this card to a specific detail of this chart" }
- "luckySign": one short line of guidance in ${lang} reflecting the ${chart.aspect} aspect and a concrete detail of today.

${CONTENT_GUARDRAILS}
For health, speak only about energy, rest and wellbeing — never medical claims.
Return ONLY valid JSON. No markdown fences.`
  return {
    system: `You are a gentle, thoughtful personal astrology writer for Gelstrix. ${CONTENT_GUARDRAILS} Return ONLY valid JSON.`,
    user,
  }
}

/**
 * AI 增强版个性化日运：统一入口，带 prompt 版本与调用日志，失败降级到确定性个性化底座。
 */
export async function generatePersonalHoroscope(opts: {
  profile: BirthProfile
  date: string
  locale: Locale
  userId?: string | null
  viewingSign?: SignKey
}): Promise<{ object: HoroscopeObject; brief: PersonalBrief; isAi: boolean; error?: string }> {
  const chart = buildPersonalChart(opts.profile, new Date(opts.date + 'T12:00:00Z'))
  const brief = composePersonalBrief(chart, opts.locale)
  if (!aiConfigured()) {
    return { object: { dimensions: [], ritualCard: brief.ritualCard, luckySign: brief.aspectNote }, brief, isAi: false, error: 'AI not configured' }
  }
  const start = Date.now()
  const prompt = personalHoroscopePrompt({ brief, date: opts.date, locale: opts.locale, viewingSign: opts.viewingSign })
  const errors: string[] = []
  // 与全站一致：免费模型池遇 402/额度耗尽自动切换，绝不启用后付费；全部失败降级确定性星盘层
  for (const candidate of modelPool().slice(0, 4)) {
    try {
      const { model, modelName } = await getModel(candidate)
      const { object } = await generateObject({
        model,
        system: prompt.system,
        prompt: prompt.user,
        schema: horoscopeObjectSchema,
        maxRetries: 0,
        abortSignal: AbortSignal.timeout(12000),
      })
      await logAiCall({
        purpose: 'personal_daily_horoscope',
        prompt_version: PROMPT_VERSION,
        model: modelName,
        success: true,
        latency_ms: Date.now() - start,
        user_id: opts.userId,
      })
      return { object, brief, isAi: true }
    } catch (err) {
      errors.push(`${candidate}: ${err instanceof Error ? err.message : String(err)}`)
      if (isQuotaError(err)) console.warn(`[AI] ${candidate} 免费额度耗尽，自动切换下一个模型`)
    }
  }
  const message = errors.join(' | ')
  await logAiCall({
    purpose: 'personal_daily_horoscope',
    prompt_version: PROMPT_VERSION,
    model: null,
    success: false,
    latency_ms: Date.now() - start,
    error: message.slice(0, 300),
    user_id: opts.userId,
  })
  return {
    object: { dimensions: [], ritualCard: brief.ritualCard, luckySign: brief.aspectNote },
    brief,
    isAi: false,
    error: message,
  }
}
