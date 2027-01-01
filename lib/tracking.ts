// 轻量第一方来源归因：捕获 UTM 参数与 referrer，写入 cookie 供后续分析。
// 隐私友好：只存来源分类与落地页，不收集姓名/邮箱/IP 等个人信息，符合 GDPR/海外隐私标准。
// 纯前端，无第三方依赖、无外部请求。

export const ATTRIBUTION_COOKIE = 'lumina_attribution'
export const ATTRIBUTION_MAX_AGE = 60 * 60 * 24 * 90 // 90 天

export interface Attribution {
  source: string
  medium: string
  campaign: string
  landingPath: string
  firstSeen: string
  /** 广告平台点击 ID（gclid / fbclid / ttclid / msclkid），用于把订单回传给广告平台做优化 */
  clickId?: string
}

/** 从当前 URL + referrer 解析来源。UTM 优先，其次 referrer，最后 direct。 */
export function parseAttribution(href: string, referrer: string): Attribution {
  const url = new URL(href)
  const source = url.searchParams.get('utm_source') || referrerDomain(referrer) || 'direct'
  const medium = url.searchParams.get('utm_medium') || (referrer ? 'referral' : 'none')
  const campaign = url.searchParams.get('utm_campaign') || ''
  const clickId = ['gclid', 'fbclid', 'ttclid', 'msclkid']
    .map((k) => url.searchParams.get(k))
    .find(Boolean) || ''
  return {
    source: safe(source),
    medium: safe(medium),
    campaign: safe(campaign),
    landingPath: url.pathname.slice(0, 200),
    firstSeen: new Date().toISOString(),
    ...(clickId ? { clickId: safe(clickId) } : {}),
  }
}

function referrerDomain(referrer: string): string {
  if (!referrer) return ''
  try {
    return new URL(referrer).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

/** 限制长度与字符，防止把恶意内容写进 cookie。 */
function safe(value: string): string {
  return value.replace(/[^a-zA-Z0-9._-]/g, '').slice(0, 80)
}

/** 写入 cookie（JS 可读，SameSite=Lax，Secure 在 https 下）。 */
export function writeAttributionCookie(data: Attribution): void {
  const value = encodeURIComponent(JSON.stringify(data))
  const secure = typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = `${ATTRIBUTION_COOKIE}=${value}; path=/; max-age=${ATTRIBUTION_MAX_AGE}; SameSite=Lax${secure}`
}

/** 读取已存的来源（供注册/付费页做归因展示或写入后端）。 */
export function readAttribution(): Attribution | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${ATTRIBUTION_COOKIE}=([^;]*)`))
  if (!match) return null
  try {
    return JSON.parse(decodeURIComponent(match[1])) as Attribution
  } catch {
    return null
  }
}
