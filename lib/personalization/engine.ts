// 自有个性化内容引擎（Gelstrix Personalization Engine）。
// 设计原则：
//   1. 底座内容（sign × date × locale）保持全局缓存，SEO 与爬虫看到稳定完整的页面；
//   2. 有出生档案的登录用户叠加「个人星盘层」——真实月亮/上升/过境相位决定维度顺序、
//      导语、幸运牌与推荐，零 token、毫秒级、千人千面；
//   3. AI 增强层按需异步生成并缓存，所有调用统一带 prompt_version 与日志，便于持续迭代；
//   4. 任何环节失败都优雅降级到底座内容，绝不空白、绝不阻塞页面。
import { generateObject } from 'ai'
import { createClient } from '@supabase/supabase-js'
import { aiConfigured, getModel } from '@/lib/ai/model'
import { horoscopeObjectSchema, type HoroscopeObject } from '@/lib/ai/schema'
import { CONTENT_GUARDRAILS } from '@/lib/ai/types'
import { LANG_NAME, type Locale } from '@/lib/i18n'
import { signName, type SignKey } from '@/lib/astrology/signs'
import { buildPersonalChart, type BirthProfile, type PersonalChart } from '@/lib/astrology/personal'

export const PROMPT_VERSION = 'personal-v1'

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

// 22 张大阿卡纳按「月亮元素 + 相位」确定性映射，同一类星盘不会每次换牌
const CARDS_BY_TONE: Record<string, { en: { name: string; meaning: string }; zh: { name: string; meaning: string } }> = {
  'conjunction-fire': { en: { name: 'The Sun', meaning: 'Let warmth lead, but leave space for others to shine too.' }, zh: { name: '太阳', meaning: '让热情带路，也为别人的光留出空间。' } },
  'conjunction-earth': { en: { name: 'The Empress', meaning: 'Nourish something steady today — a habit, a meal, or a quiet plan.' }, zh: { name: '女皇', meaning: '今天滋养一件踏实的事：一个习惯、一顿饭，或一份安静的计划。' } },
  'conjunction-air': { en: { name: 'The Magician', meaning: 'Your words and tools are aligned; start with one clear intention.' }, zh: { name: '魔术师', meaning: '语言与工具正合拍，从一个清晰的意图开始。' } },
  'conjunction-water': { en: { name: 'The High Priestess', meaning: 'Trust the quiet knowing underneath the noise.' }, zh: { name: '女祭司', meaning: '相信喧嚣之下那份安静的知道。' } },
  'trine-fire': { en: { name: 'The Chariot', meaning: 'Momentum is on your side — choose a direction and move gently forward.' }, zh: { name: '战车', meaning: '势能在你这边，选定方向，温和向前。' } },
  'trine-earth': { en: { name: 'The World', meaning: 'A small sense of completion is available; acknowledge how far you have come.' }, zh: { name: '世界', meaning: '今天容易感到阶段性的圆满，认一认自己已走过的路。' } },
  'trine-air': { en: { name: 'The Star', meaning: 'Hope feels practical today; share an idea with someone you trust.' }, zh: { name: '星星', meaning: '希望今天很具体，把想法说给信任的人听。' } },
  'trine-water': { en: { name: 'The Lovers', meaning: 'Connection deepens when you speak honestly about what matters.' }, zh: { name: '恋人', meaning: '坦诚说出在意的事，关系便更近一步。' } },
  'square-fire': { en: { name: 'Temperance', meaning: 'Mix patience with energy; the middle path holds more than you expect.' }, zh: { name: '节制', meaning: '把耐心与热情调和，中间路线比想象中更有力。' } },
  'square-earth': { en: { name: 'The Hermit', meaning: 'Step back for a moment and let your own lantern set the pace.' }, zh: { name: '隐者', meaning: '退后半步，让自己的灯来定节奏。' } },
  'square-air': { en: { name: 'Justice', meaning: 'Sort facts from assumptions before answering.' }, zh: { name: '正义', meaning: '回应之前，先把事实与猜测分开。' } },
  'square-water': { en: { name: 'The Moon', meaning: 'Not everything needs solving tonight; some feelings simply need naming.' }, zh: { name: '月亮', meaning: '今晚不必解决所有事，有些情绪只需要被说出口。' } },
  'opposition-fire': { en: { name: 'Strength', meaning: 'Gentleness is a form of courage when wills meet.' }, zh: { name: '力量', meaning: '意志相遇时，温柔本身也是一种勇气。' } },
  'opposition-earth': { en: { name: 'The Hanged Man', meaning: 'A pause is not a setback; look at the situation from the other side.' }, zh: { name: '倒吊人', meaning: '暂停不是退步，换个角度看一看。' } },
  'opposition-air': { en: { name: 'Judgement', meaning: 'Listen to the other view before deciding what is fair.' }, zh: { name: '审判', meaning: '在判断公平之前，先听听另一边的声音。' } },
  'opposition-water': { en: { name: 'The Tower', meaning: 'A sudden shift can clear space for something more honest.' }, zh: { name: '高塔', meaning: '突如其来的变化，也许正为更真实的东西腾出位置。' } },
  'sextile-fire': { en: { name: 'The Emperor', meaning: 'A little structure turns enthusiasm into something lasting.' }, zh: { name: '皇帝', meaning: '一点结构感，让热情变成能留存的东西。' } },
  'sextile-earth': { en: { name: 'The Hierophant', meaning: 'A trusted routine or mentor offers a useful anchor.' }, zh: { name: '教皇', meaning: '熟悉的节奏或值得信赖的人，今天是不错的锚点。' } },
  'sextile-air': { en: { name: 'Wheel of Fortune', meaning: 'Stay curious — a small opening may arrive from an unexpected place.' }, zh: { name: '命运之轮', meaning: '保持好奇，一个小机会可能从意料之外的地方来。' } },
  'sextile-water': { en: { name: 'The Star', meaning: 'A kind word lands further than you know.' }, zh: { name: '星星', meaning: '一句善意的话，会比你知道的传得更远。' } },
  'other-fire': { en: { name: 'The Fool', meaning: 'Begin lightly; curiosity is enough of a plan.' }, zh: { name: '愚者', meaning: '轻轻开始，好奇心本身就够了。' } },
  'other-earth': { en: { name: 'The Emperor', meaning: 'Small, steady habits are quietly doing the heavy lifting.' }, zh: { name: '皇帝', meaning: '细小而稳定的习惯，正在默默托住你。' } },
  'other-air': { en: { name: 'The Magician', meaning: 'You already have what you need for the next small step.' }, zh: { name: '魔术师', meaning: '迈出下一步需要的东西，你其实已经有了。' } },
  'other-water': { en: { name: 'The High Priestess', meaning: 'Let the quiet hours tell you what they have been holding.' }, zh: { name: '女祭司', meaning: '让安静的片刻告诉你，它一直替你装着什么。' } },
}

function cardFor(chart: PersonalChart, zh: boolean) {
  // chart.tone = `${aspect}-${dominantMoonElement}`，与 CARDS_BY_TONE 键一一对应
  const entry = CARDS_BY_TONE[chart.tone] || CARDS_BY_TONE['other-water']
  return entry[zh ? 'zh' : 'en']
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
}) {
  const lang = LANG_NAME[opts.locale] || LANG_NAME.en
  const { chart } = opts.brief
  const user = `Write a genuinely personal daily reflection for ${opts.date} in ${lang}.
The person's natal chart:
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
  Each body must explicitly reference the person's Moon/rising element or today's Moon aspect so two people with different charts receive visibly different advice.
- "ritualCard": { "name": "${opts.brief.ritualCard.name}", "meaning": "1-2 gentle sentences in ${lang} tailored to this chart" }
- "luckySign": one short line of guidance in ${lang} reflecting the ${chart.aspect} aspect.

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
}): Promise<{ object: HoroscopeObject; brief: PersonalBrief; isAi: boolean; error?: string }> {
  const chart = buildPersonalChart(opts.profile, new Date(opts.date + 'T12:00:00Z'))
  const brief = composePersonalBrief(chart, opts.locale)
  if (!aiConfigured()) {
    return { object: { dimensions: [], ritualCard: brief.ritualCard, luckySign: brief.aspectNote }, brief, isAi: false, error: 'AI not configured' }
  }
  const start = Date.now()
  try {
    const { model, modelName } = await getModel()
    const prompt = personalHoroscopePrompt({ brief, date: opts.date, locale: opts.locale })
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
    const message = err instanceof Error ? err.message : String(err)
    await logAiCall({
      purpose: 'personal_daily_horoscope',
      prompt_version: PROMPT_VERSION,
      model: null,
      success: false,
      latency_ms: Date.now() - start,
      error: message.slice(0, 300),
      user_id: opts.userId,
    })
    return { object: { dimensions: [], ritualCard: brief.ritualCard, luckySign: brief.aspectNote }, brief, isAi: false, error: message }
  }
}
