// 严格 24 小时交付逻辑集中在这里，全站唯一真相。
// 本地验收可设 REPORT_DELAY_HOURS=0（立即交付），线上必须是 24。
import { getReport } from './catalog'

export function getDelayHours(slug: string): number {
  const def = getReport(slug)
  const configured = process.env.REPORT_DELAY_HOURS
  if (configured !== undefined && !Number.isNaN(Number(configured))) {
    return Math.max(0, Number(configured))
  }
  return def?.delayHours ?? 24
}

/** 计算交付时间：创建时间 + 延时小时。 */
export function computeDeliverAt(createdAt: Date, slug: string): Date {
  return new Date(createdAt.getTime() + getDelayHours(slug) * 60 * 60 * 1000)
}

/** 是否已到交付时间。 */
export function isDelivered(deliverAt: string | Date | null | undefined): boolean {
  if (!deliverAt) return false
  return new Date(deliverAt).getTime() <= Date.now()
}
