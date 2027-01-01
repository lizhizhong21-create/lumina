// 转化漏斗事件埋点（第一方、隐私友好，不收集姓名/邮箱/IP 原文）。
// 每次浏览器会话生成一个随机 session_id，写入 cookie；服务端用 service_role 落库到 funnel_events。
// 任何网络/数据库异常都静默吞掉，绝不影响页面体验。

export const FUNNEL_SESSION_COOKIE = 'gelstrix_sid'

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

function getOrCreateSessionId(): string {
  const match = document.cookie.match(new RegExp(`(?:^|; )${FUNNEL_SESSION_COOKIE}=([^;]*)`))
  if (match && match[1].length >= 16) return match[1]
  const sid = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`
  const secure = window.location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = `${FUNNEL_SESSION_COOKIE}=${sid}; path=/; max-age=${60 * 60 * 24 * 90}; SameSite=Lax${secure}`
  return sid
}

export function trackEvent(event: FunnelEvent, props?: Record<string, string | number | boolean | null>): void {
  if (typeof window === 'undefined') return
  try {
    const payload = {
      event,
      sessionId: getOrCreateSessionId(),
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
