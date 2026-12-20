'use client'

// 来源归因初始化：首次访问时捕获 UTM/referrer 写入 cookie，只记录一次（不覆盖首次来源）。
// 放在 layout 全站生效。隐私友好，无外部请求。

import { useEffect } from 'react'
import { parseAttribution, readAttribution, writeAttributionCookie } from '@/lib/tracking'

export default function TrackingInit() {
  useEffect(() => {
    // 已有首次来源则不覆盖，保证归因是"首次触达"而非最后一次点击
    if (readAttribution()) return
    const attribution = parseAttribution(window.location.href, document.referrer)
    writeAttributionCookie(attribution)
  }, [])

  return null
}
