// 交付延时逻辑集中在这里，全站唯一真相。
// 2026-12-21 起默认即时交付（REPORT_DELAY_HOURS=0）：报告几分钟生成好即解锁。
// 想恢复延迟，设 REPORT_DELAY_HOURS 为想要的小时数即可。
import { getReport } from './catalog'

export function getDelayHours(slug: string): number {
  const def = getReport(slug)
  const configured = process.env.REPORT_DELAY_HOURS
  if (configured !== undefined && !Number.isNaN(Number(configured))) {
    return Math.max(0, Number(configured))
  }
  return def?.delayHours ?? 0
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
