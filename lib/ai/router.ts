// 多 provider 统一执行器：把「按序尝试模型 + 跨 provider 兜底 + 熔断」集中在一处，
// 业务代码只管提供一次调用函数，不再自己遍历模型池。
//
// 尝试顺序：orderedProviders(country) → 每个 provider 内按 models 顺序。
//   - 额度类错误（402/quota）→ 换同 provider 的下一个模型
//   - 慢/超时/5xx/限流 → 直接跳到下一个 provider（另一个区域的网络往往就通了）
//   - 其他错误（schema 不符等）→ 换下一个模型
// 全部失败返回 { error }，由调用方决定降级 mock。

import {
  getModel, orderedProviders, recordFailure, recordSuccess,
  isQuotaError, isTransientError,
  type ModelSetup, type ProviderEndpoint,
} from './model'

export interface AttemptInfo {
  provider: string
  model: string
}

export interface RunOptions<T> {
  /** 请求来源国家（ISO 3166-1 alpha-2），用于 auto 路由；cron/队列可留空 */
  country?: string | null
  /** 每个 provider 最多尝试几个模型（主 provider 的免费池有 11 个，不必全试） */
  maxModelsPerProvider?: number
  run: (setup: ModelSetup, endpoint: ProviderEndpoint) => Promise<T>
  onAttempt?: (info: AttemptInfo) => void
}

export type RunOutcome<T> =
  | { ok: true; result: T; model: string; provider: string }
  | { ok: false; error: string }

export async function runWithFallback<T>(opts: RunOptions<T>): Promise<RunOutcome<T>> {
  const providers = orderedProviders(opts.country)
  if (!providers.length) return { ok: false, error: 'AI provider 未配置' }

  const errors: string[] = []
  const maxModels = opts.maxModelsPerProvider ?? 6

  for (const endpoint of providers) {
    let providerFailed = false
    for (const modelName of endpoint.models.slice(0, maxModels)) {
      try {
        const setup = await getModel(modelName, endpoint)
        opts.onAttempt?.({ provider: setup.provider, model: setup.modelName })
        const result = await opts.run(setup, endpoint)
        recordSuccess(endpoint.id)
        return { ok: true, result, model: setup.modelName, provider: setup.provider }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err)
        errors.push(`${endpoint.id}/${modelName}: ${msg}`)
        if (isQuotaError(err)) {
          console.warn(`[AI] ${endpoint.id}/${modelName} 额度耗尽，切换同 provider 下一个模型`)
          continue
        }
        if (isTransientError(err)) {
          // 网络类问题换区域更有效，不再在本 provider 里继续浪费超时
          providerFailed = true
          break
        }
        // schema 校验失败等：换下一个模型再试
      }
    }
    if (providerFailed || errors.length) recordFailure(endpoint.id)
  }

  return { ok: false, error: errors.join(' | ') }
}
