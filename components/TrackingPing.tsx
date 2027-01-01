'use client'

// 异步上报一次页面访问到自建统计接口。
// - 完全不阻塞页面渲染（fire-and-forget）
// - 按「会话 + 路径」去重：同一会话内刷新/SPA 切回不重复计数；新会话（30 分钟无操作后）重新计
// - 不采集 IP、指纹或任何个人身份信息
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { getSession } from '@/lib/session'

/** 外部来源只在进站那一刻记录：返回本站自己的域名视为无外部来源。 */
function externalReferrer(): string {
  try {
    const ref = document.referrer
    if (!ref) return ''
    const refHost = new URL(ref).hostname.toLowerCase()
    const selfHost = window.location.hostname.toLowerCase()
    if (refHost === selfHost || refHost.endsWith('.' + selfHost)) return ''
    return ref
  } catch {
    return ''
  }
}

export default function TrackingPing() {
  const pathname = usePathname()
  useEffect(() => {
    const path = pathname || '/'
    const locale = document.documentElement.lang || 'en'

    let session = { id: '', isNew: false }
    try {
      session = getSession()
    } catch {
      // 拿不到会话 id 仍照常上报，服务端会退化为按 visitor_hash 统计
    }

    // 去重键带上会话 id：同一天内开了新会话再访问同一路径，应当重新计一次
    const key = `lumina_ping:${session.id || 'nosession'}:${path}`
    try {
      if (window.sessionStorage.getItem(key)) return
      window.sessionStorage.setItem(key, '1')
    } catch {
      // 隐私模式下 sessionStorage 不可用，仍照常上报
    }

    try {
      void fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          path,
          locale,
          sessionId: session.id,
          // 只在进站那一刻带外部来源；站内跳转不带，避免覆盖成 direct
          externalReferrer: session.isNew ? externalReferrer() : '',
        }),
        keepalive: true,
      }).catch(() => {})
    } catch {
      // 网络异常静默忽略
    }
  }, [pathname])

  return null
}
