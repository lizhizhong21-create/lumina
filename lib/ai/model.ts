// 统一的模型工厂：支持官方 OpenAI / Anthropic，也支持任何 OpenAI 兼容的中转网关。
// 配置方式（.env.local）：
//   AI_PROVIDER=openai
//   AI_BASE_URL=https://tokenhub.tencentmaas.com/v1   ← 自定义网关（可选）
//   OPENAI_API_KEY=sk-...                              ← 网关 key
//   AI_MODEL=deepseek/deepseek-flash                   ← 网关支持的快速模型（结构化输出稳定）
// 不配 AI_BASE_URL 时走 OpenAI 官方；不配 key 时全部降级 mock。

import type { LanguageModelV1 } from 'ai'

export interface ModelSetup {
  model: LanguageModelV1
  modelName: string
  provider: string
}

export function aiConfigured(): boolean {
  const provider = (process.env.AI_PROVIDER || 'openai').toLowerCase()
  if (provider === 'none') return false
  if (provider === 'anthropic') return Boolean(process.env.ANTHROPIC_API_KEY)
  return Boolean(process.env.OPENAI_API_KEY)
}

/** 按环境变量返回模型实例。业务代码只调这个函数，不关心底层是哪家。 */
export async function getModel(): Promise<ModelSetup> {
  const provider = (process.env.AI_PROVIDER || 'openai').toLowerCase()
  const baseURL = process.env.AI_BASE_URL?.trim() || undefined

  if (provider === 'anthropic') {
    const { anthropic } = await import('@ai-sdk/anthropic')
    const modelName = process.env.AI_MODEL || 'claude-3-5-haiku-latest'
    return { model: anthropic(modelName), modelName, provider: 'anthropic' }
  }

  const { createOpenAI } = await import('@ai-sdk/openai')
  const modelName = process.env.AI_MODEL || (baseURL ? 'deepseek/deepseek-flash' : 'gpt-4o-mini')
  const openai = createOpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    ...(baseURL ? { baseURL } : {}),
  })
  return { model: openai(modelName), modelName, provider: baseURL ? 'openai-compatible' : 'openai' }
}
