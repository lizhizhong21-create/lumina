// 统一的模型工厂：支持官方 OpenAI / Anthropic，也支持任何 OpenAI 兼容的中转网关。
// 配置方式（.env.local）：
//   AI_PROVIDER=openai
//   AI_BASE_URL=https://tokenhub.tencentmaas.com/v1   ← 自定义网关（可选）
//   OPENAI_API_KEY=sk-...                              ← 网关 key
//   AI_MODEL=deepseek-v4.1-flash-1214                  ← 首选模型（402 时自动切到池中下一个免费模型）
// 不配 AI_BASE_URL 时走 OpenAI 官方；不配 key 时全部降级 mock。

import type { LanguageModelV1 } from 'ai'

export interface ModelSetup {
  model: LanguageModelV1
  modelName: string
  provider: string
}

// TokenHub 免费额度自动切换池：所有模型均实测 200 且可输出结构化 JSON。
// 每个语言模型有独立免费额度；遇到 402/额度耗尽时切下一个，绝不自动启用后付费。
export const TOKENHUB_MODEL_POOL = [
  'deepseek-v4.1-flash-1017',
  'deepseek-v4.1-flash-1214',
  'deepseek-v4.1-flash',
  'deepseek-v4.1-flash-economy',
  'deepseek-v4-pro-0813',
  'glm-5.4',
  'glm-5.3-flashx',
  'minimax-m4-highspeed',
  'mimo-v2.6-flash',
  'hy4',
  'step-5-preview',
]

export function aiConfigured(): boolean {
  const provider = (process.env.AI_PROVIDER || 'openai').toLowerCase()
  if (provider === 'none') return false
  if (provider === 'anthropic') return Boolean(process.env.ANTHROPIC_API_KEY)
  return Boolean(process.env.OPENAI_API_KEY)
}

/** 返回本次请求要按序尝试的模型列表（首选 AI_MODEL 置顶，其余来自免费池）。 */
export function modelPool(): string[] {
  const baseURL = process.env.AI_BASE_URL?.trim()
  const preferred = process.env.AI_MODEL?.trim()
  if (!baseURL) return [preferred || 'gpt-4o-mini']
  const pool = preferred ? [preferred, ...TOKENHUB_MODEL_POOL.filter((m) => m !== preferred)] : [...TOKENHUB_MODEL_POOL]
  return [...new Set(pool)]
}

/** 判断是否为「免费额度耗尽 / 需要开通后付费」类错误，用于触发自动切换。 */
export function isQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err)
  return /402|401008|quota|exhausted|payment required|insufficient balance/i.test(msg)
}

/** 按环境变量返回模型实例，可通过 modelName 覆盖以在模型池中切换。 */
export async function getModel(modelName?: string): Promise<ModelSetup> {
  const provider = (process.env.AI_PROVIDER || 'openai').toLowerCase()
  const baseURL = process.env.AI_BASE_URL?.trim() || undefined

  if (provider === 'anthropic') {
    const { anthropic } = await import('@ai-sdk/anthropic')
    const name = modelName || process.env.AI_MODEL || 'claude-3-5-haiku-latest'
    return { model: anthropic(name), modelName: name, provider: 'anthropic' }
  }

  const { createOpenAI } = await import('@ai-sdk/openai')
  const name = modelName || process.env.AI_MODEL || (baseURL ? 'deepseek-v4.1-flash-1017' : 'gpt-4o-mini')
  const openai = createOpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    ...(baseURL ? { baseURL } : {}),
  })
  return { model: openai(name), modelName: name, provider: baseURL ? 'openai-compatible' : 'openai' }
}
