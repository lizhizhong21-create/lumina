// 统一的模型工厂 + 多 provider 路由。
//
// 背景：主 provider 是 TokenHub（腾讯云网关，baseURL 在亚太）。Vercel 函数默认运行在
// iad1（美国东部），到亚太网关的 RTT 明显高于到 OpenAI/Anthropic 官方端点；
// 反过来，面向亚太用户时 TokenHub 往往更稳。因此支持两个 provider 并存、按地区排序、
// 失败自动互为兜底，而不是「配置一个就只用那一个」。
//
// 主 provider（保持原有行为，不配海外 key 时完全不变）：
//   AI_PROVIDER=openai
//   AI_BASE_URL=https://tokenhub.tencentmaas.com/v1
//   OPENAI_API_KEY=sk-...
//   AI_MODEL=deepseek-v4.1-flash-1214
//
// 海外 provider（新增，全部留空则不启用）：
//   AI_OVERSEAS_PROVIDER=openai            # openai | anthropic
//   AI_OVERSEAS_BASE_URL=                  # 留空=官方端点；也可填 OpenRouter / Cloudflare AI Gateway
//   AI_OVERSEAS_API_KEY=sk-...
//   AI_OVERSEAS_MODEL=gpt-4o-mini
//   AI_OVERSEAS_MODELS=                    # 可选：逗号分隔，按序尝试
//
// 路由策略：
//   AI_ROUTING=auto                        # auto | tokenhub-first | overseas-first
//   auto = 按请求来源国家排序（亚太→TokenHub 优先，其余→海外优先）
//   另有内存级熔断：某个 provider 连续失败 2 次后冷却 90 秒，避免每次请求都白等超时。

import type { LanguageModelV1 } from 'ai'

export interface ModelSetup {
  model: LanguageModelV1
  modelName: string
  provider: string
}

export type ProviderId = 'primary' | 'overseas'

export interface ProviderEndpoint {
  id: ProviderId
  kind: 'openai' | 'anthropic'
  baseURL?: string
  apiKey: string
  models: string[]
}

// TokenHub 免费额度自动切换池：所有模型均实测 200 且可输出结构化 JSON。
// 每个语言模型有独立免费额度；遇到 402/额度耗尽时切下一个，绝不自动启用后付费。
export const TOKENHUB_MODEL_POOL = [
  'deepseek-v4.1-flash-1017',
  'deepseek-v4.1-flash-1214',
  'deepseek-v4.1-flash',
  'deepseek-v4.1-flash-economy',
  'deepseek-v4.1-pro-0813',
  'glm-5.4',
  'glm-5.3-flashx',
  'minimax-m4-highspeed',
  'mimo-v2.6-flash',
  'hy4',
  'step-5-preview',
]

// 亚太国家/地区：这些地区的用户请求优先走 TokenHub（网关离得近、免费额度多）。
const APAC_COUNTRIES = new Set([
  'CN', 'HK', 'MO', 'TW', 'JP', 'KR', 'SG', 'MY', 'TH', 'VN', 'ID', 'PH',
  'IN', 'PK', 'BD', 'LK', 'AU', 'NZ', 'KH', 'MM', 'LA', 'MN',
])

/** 解析主 provider（TokenHub / 官方 OpenAI / Anthropic），保持原有语义。 */
export function primaryProvider(): ProviderEndpoint | null {
  const provider = (process.env.AI_PROVIDER || 'openai').toLowerCase()
  if (provider === 'none') return null
  const baseURL = process.env.AI_BASE_URL?.trim() || undefined
  const preferred = process.env.AI_MODEL?.trim()

  if (provider === 'anthropic') {
    const apiKey = process.env.ANTHROPIC_API_KEY
    if (!apiKey) return null
    return {
      id: 'primary',
      kind: 'anthropic',
      apiKey,
      models: [preferred || 'claude-3-5-haiku-latest'],
    }
  }

  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) return null
  const models = baseURL
    ? [...new Set(preferred ? [preferred, ...TOKENHUB_MODEL_POOL.filter((m) => m !== preferred)] : TOKENHUB_MODEL_POOL)]
    : [preferred || 'gpt-4o-mini']
  return { id: 'primary', kind: 'openai', baseURL, apiKey, models }
}

/** 解析海外 provider；未配置 key 时返回 null（行为与改动前完全一致）。 */
export function overseasProvider(): ProviderEndpoint | null {
  const apiKey = (process.env.AI_OVERSEAS_API_KEY || '').trim()
  if (!apiKey) return null
  const kind = (process.env.AI_OVERSEAS_PROVIDER || 'openai').toLowerCase() === 'anthropic' ? 'anthropic' : 'openai'
  const baseURL = process.env.AI_OVERSEAS_BASE_URL?.trim() || undefined
  const explicit = (process.env.AI_OVERSEAS_MODELS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  const preferred = process.env.AI_OVERSEAS_MODEL?.trim()
  const models = explicit.length ? explicit : [preferred || (kind === 'anthropic' ? 'claude-3-5-haiku-latest' : 'gpt-4o-mini')]
  return { id: 'overseas', kind, baseURL, apiKey, models }
}

export function aiConfigured(): boolean {
  return Boolean(primaryProvider() || overseasProvider())
}

/** 返回本次请求要按序尝试的模型列表（主 provider 语义，供老代码使用）。 */
export function modelPool(): string[] {
  const p = primaryProvider()
  return p ? p.models : []
}

/** 判断是否为「免费额度耗尽 / 需要开通后付费」类错误，用于触发自动切换。 */
export function isQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err)
  return /402|401008|quota|exhausted|payment required|insufficient balance/i.test(msg)
}

/** 判断是否为「网络慢 / 超时 / 5xx」类错误 —— 这类才应该跨 provider 兜底。 */
export function isTransientError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err)
  return /timeout|timed out|abort|ECONNREFUSED|ECONNRESET|ETIMEDOUT|ENOTFOUND|socket|fetch failed|50[0234]|429|rate.?limit/i.test(msg)
}

// ───────────────────────── 熔断器（内存级，按实例）─────────────────────────
// Serverless 实例可能并发多个请求，这里只做「连续失败 → 冷却」的最简实现：
// 冷却期内跳过该 provider，直接用另一个，避免用户每次都白等一次超时。
const FAIL_THRESHOLD = 2
const COOLDOWN_MS = 90_000

const breaker = new Map<ProviderId, { fails: number; until: number }>()

export function isCoolingDown(id: ProviderId): boolean {
  const st = breaker.get(id)
  return Boolean(st && st.until > Date.now())
}

export function recordSuccess(id: ProviderId): void {
  breaker.delete(id)
}

export function recordFailure(id: ProviderId): void {
  const st = breaker.get(id) || { fails: 0, until: 0 }
  st.fails += 1
  if (st.fails >= FAIL_THRESHOLD) {
    st.until = Date.now() + COOLDOWN_MS
    st.fails = 0
    console.warn(`[AI] provider=${id} 连续失败，冷却 ${COOLDOWN_MS / 1000}s`)
  }
  breaker.set(id, st)
}

/** 按路由策略与来源国家给 provider 排序（熔断中的排到最后）。 */
export function orderedProviders(country?: string | null): ProviderEndpoint[] {
  const primary = primaryProvider()
  const overseas = overseasProvider()
  if (!primary && !overseas) return []
  if (!overseas) return [primary!]
  if (!primary) return [overseas]

  const mode = (process.env.AI_ROUTING || 'auto').toLowerCase()
  let overseasFirst: boolean
  if (mode === 'overseas-first') overseasFirst = true
  else if (mode === 'tokenhub-first' || mode === 'primary-first') overseasFirst = false
  else overseasFirst = !APAC_COUNTRIES.has((country || '').toUpperCase())

  const ordered = overseasFirst ? [overseas, primary] : [primary, overseas]
  // 熔断中的排到后面，但不丢弃 —— 全部熔断时仍要尝试，否则会无谓降级 mock
  return [...ordered.filter((p) => !isCoolingDown(p.id)), ...ordered.filter((p) => isCoolingDown(p.id))]
}

/** 按 provider 配置返回模型实例。 */
export async function getModel(modelName?: string, provider?: ProviderEndpoint): Promise<ModelSetup> {
  const p = provider || primaryProvider() || overseasProvider()
  if (!p) throw new Error('AI provider 未配置')

  if (p.kind === 'anthropic') {
    const { createAnthropic } = await import('@ai-sdk/anthropic')
    const name = modelName || p.models[0]
    const anthropic = createAnthropic({ apiKey: p.apiKey, ...(p.baseURL ? { baseURL: p.baseURL } : {}) })
    return { model: anthropic(name), modelName: name, provider: p.id === 'overseas' ? 'overseas-anthropic' : 'anthropic' }
  }

  const { createOpenAI } = await import('@ai-sdk/openai')
  const name = modelName || p.models[0]
  const openai = createOpenAI({ apiKey: p.apiKey, ...(p.baseURL ? { baseURL: p.baseURL } : {}) })
  const tag = p.id === 'overseas' ? 'overseas-openai' : p.baseURL ? 'openai-compatible' : 'openai'
  return { model: openai(name), modelName: name, provider: tag }
}
