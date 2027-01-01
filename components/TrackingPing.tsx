'use client'

// 异步上报一次页面访问到自建统计接口。
// - 完全不阻塞页面渲染（fire-and-forget）
// - 同一标签页内按「当天 + 路径」去重，刷新/SPA 切回不重复计数
// - 不采集 IP、指纹或任何个人身份信息
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

export default function TrackingPing() {
  const pathname = usePathname()
  useEffect(() => {
    const path = pathname || '/'
    const locale = document.documentElement.lang || 'en'
    const today = new Date().toISOString().slice(0, 10)
    const key = `lumina_ping:${today}:${path}`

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
        body: JSON.stringify({ path, locale }),
        keepalive: true,
      }).catch(() => {})
    } catch {
      // 网络异常静默忽略
    }
  }, [pathname])

  return null
}
