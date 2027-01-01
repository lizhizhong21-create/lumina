// 转化漏斗事件埋点（第一方、隐私友好，不收集姓名/邮箱/IP 原文）。
// 会话 id 由 lib/session.ts 统一管理（30 分钟无操作开新会话），与访问统计共用，
// 这样「看了几个页面」和「做了哪些转化动作」能对上同一个会话。
// 任何网络/数据库异常都静默吞掉，绝不影响页面体验。

import { getSessionId } from './session'

export const FUNNEL_EVENTS = {
  LANDING: 'landing_view',
  BIRTH_DATE_ENTERED: 'birth_date_entered',
  SIGN_RESULT_SHOWN: 'sign_result_shown',
  PROFILE_SAVE: 'profile_saved',
  AUTH_START: 'auth_start',
  PAYWALL_VIEW: 'paywall_view',
  PRICING_VIEW: 'pricing_view',
  CHECKOUT_START: 'checkout_start',
  CHECKOUT_SUCCESS: 'checkout_success',
  REPORT_GENERATE: 'report_generate',
  REPORT_UNLOCK: 'report_unlock',
  SUBSCRIPTION_CANCEL: 'subscription_cancel',
} as const

export type FunnelEvent = (typeof FUNNEL_EVENTS)[keyof typeof FUNNEL_EVENTS]

export function trackEvent(event: FunnelEvent, props?: Record<string, string | number | boolean | null>): void {
  if (typeof window === 'undefined') return
  try {
    const payload = {
      event,
      sessionId: getSessionId(),
      path: window.location.pathname,
      locale: document.documentElement.lang || 'en',
      props: props || {},
    }
    // keepalive 保证跳转（如进入结账页）时事件仍能送达
    void fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {})
  } catch {
    // ignore
  }
}
