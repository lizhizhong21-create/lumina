'use client'

// 页面加载后异步触发运势生成，不阻塞渲染。
// 当服务端返回的是 mock（尚未生成）时，后台请求 /api/horoscope/ensure 生成并写库，
// 完成后 router.refresh() 让页面拿到真实内容。用户全程无需等待。
import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'

export function HoroscopeWarmer({
  sign,
  locale,
  needsGeneration,
}: {
  sign: string
  locale: string
  needsGeneration: boolean
}) {
  const router = useRouter()
  const fired = useRef(false)

  useEffect(() => {
    if (!needsGeneration || fired.current) return
    fired.current = true

    // 用 sessionStorage 做去重：同一会话同一 sign+locale+date 只触发一次，避免频繁烧 token
    const today = new Date().toISOString().slice(0, 10)
    const key = `horoscope-warm:${sign}:${locale}:${today}`
    try {
      if (sessionStorage.getItem(key)) return
      sessionStorage.setItem(key, '1')
    } catch {
      // 隐私模式下 sessionStorage 不可用，忽略，仍继续生成
    }

    fetch('/api/horoscope/ensure', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sign, locale }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data?.ok && !data?.cached) {
          // 生成完成，刷新页面以显示真实内容
          router.refresh()
        }
      })
      .catch(() => {
        // 生成失败不影响页面：用户看到的 mock 内容依然完整可读
      })
  }, [needsGeneration, sign, locale, router])

  return null
}
