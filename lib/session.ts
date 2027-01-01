// 访问会话标识（第一方、隐私友好，不存 IP 原文）。
//
// 为什么需要它：visits 原本只有 visitor_hash（IP+UA+当日盐值），是「当日去重访客」，
// 无法区分同一天内的多次访问，因此算不出跳出率（进站只看 1 个页面就离开的会话占比）。
//
// 会话定义：同一个浏览器，30 分钟无操作即视为新会话（业界通用口径）。
// 与漏斗事件共用同一个 id，这样「看了几个页面」和「做了哪些转化动作」能对上。
//
// 存储双写 cookie + sessionStorage：cookie 不可用（被禁用/隐私模式）时退到 sessionStorage，
// 保证同一标签页内仍是一个会话，不会因为拿不到 cookie 而把每个页面都当成新会话。

export const SESSION_COOKIE = 'gelstrix_sid'
export const SESSION_TS_COOKIE = 'gelstrix_sid_at'
/** 30 分钟无操作即开新会话 */
export const SESSION_IDLE_MS = 30 * 60 * 1000
/** cookie 保留 90 天（仅用于在未过期时复用 id，不影响 30 分钟会话判定） */
const COOKIE_MAX_AGE = 60 * 60 * 24 * 90

function readCookie(name: string): string {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))
  return match ? match[1] : ''
}

function writeCookie(name: string, value: string): void {
  const secure = window.location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = `${name}=${value}; path=/; max-age=${COOKIE_MAX_AGE}; SameSite=Lax${secure}`
}

function readLocal(key: string): string {
  try {
    return window.sessionStorage.getItem(key) || ''
  } catch {
    return ''
  }
}

function writeLocal(key: string, value: string): void {
  try {
    window.sessionStorage.setItem(key, value)
  } catch {
    // sessionStorage 也不可用时静默放弃：退化为一次性 id，不影响页面
  }
}

function newSessionId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`
}

export interface SessionInfo {
  id: string
  /** 本次调用是否开启了新会话（用于只在进站那一刻记录外部来源） */
  isNew: boolean
}

/**
 * 取得当前会话 id；超过 30 分钟无操作则换新。
 * 任何异常都退化为一次性 id，绝不抛错影响页面。
 */
export function getSession(): SessionInfo {
  if (typeof document === 'undefined') return { id: '', isNew: false }
  try {
    const now = Date.now()
    // cookie 优先（跨标签页共享），sessionStorage 兜底（同标签页内有效）
    const existing = readCookie(SESSION_COOKIE) || readLocal(SESSION_COOKIE)
    const lastActive = Number(readCookie(SESSION_TS_COOKIE) || readLocal(SESSION_TS_COOKIE)) || 0
    const alive = existing.length >= 16 && lastActive > 0 && now - lastActive < SESSION_IDLE_MS

    const id = alive ? existing : newSessionId()
    const ts = String(now)
    try {
      writeCookie(SESSION_COOKIE, id)
      writeCookie(SESSION_TS_COOKIE, ts)
    } catch {
      // cookie 被禁用：只写 sessionStorage
    }
    writeLocal(SESSION_COOKIE, id)
    writeLocal(SESSION_TS_COOKIE, ts)
    return { id, isNew: !alive }
  } catch {
    return { id: newSessionId(), isNew: true }
  }
}

/** 只取 id，不关心是否新会话（漏斗埋点用）。 */
export function getSessionId(): string {
  return getSession().id
}
