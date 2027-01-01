'use client'

// 一键社交分享：X/Twitter、Facebook、WhatsApp、Telegram（中东/埃及/印尼重点）、
// 系统原生分享（移动端最常用，可调起本机所有应用）与复制链接。
// 分享链接自动带 UTM 参数，配合来源归因追踪。二次元风格，中英双语。
// 只依赖当前 URL，不收集任何用户信息。

import { useEffect, useState } from 'react'
import type { Locale } from '@/lib/i18n'

const LABELS = {
  en: { title: 'Share this ✦', copied: 'Copied!', copy: 'Copy link', x: 'X', fb: 'Facebook', wa: 'WhatsApp', tg: 'Telegram', more: 'More' },
  zh: { title: '分享给朋友 ✦', copied: '已复制！', copy: '复制链接', x: 'X', fb: '脸书', wa: 'WhatsApp', tg: 'Telegram', more: '更多' },
}

function buildUrl(platform: string): string {
  if (typeof window === 'undefined') return ''
  const u = new URL(window.location.href)
  u.searchParams.set('utm_source', platform)
  u.searchParams.set('utm_medium', 'social')
  u.searchParams.set('utm_campaign', 'share')
  return u.toString()
}

export default function ShareButtons({ locale, title }: { locale: Locale; title?: string }) {
  const [copied, setCopied] = useState(false)
  // 原生分享能力只能在客户端判断，用 effect 设置避免 SSR 水合不一致
  const [canNativeShare, setCanNativeShare] = useState(false)
  const l = locale === 'zh' ? LABELS.zh : LABELS.en
  const shareTitle = title || 'Gelstrix — Your stars, read by AI astrologer Astra'

  useEffect(() => {
    setCanNativeShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function')
  }, [])

  const open = (network: 'x' | 'facebook' | 'whatsapp' | 'telegram') => {
    const url = buildUrl(network)
    const text = encodeURIComponent(`${shareTitle} ✦`)
    const encoded = encodeURIComponent(url)
    const targets: Record<typeof network, string> = {
      x: `https://twitter.com/intent/tweet?text=${text}&url=${encoded}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encoded}`,
      whatsapp: `https://api.whatsapp.com/send?text=${text}%20${encoded}`,
      telegram: `https://t.me/share/url?url=${encoded}&text=${text}`,
    }
    window.open(targets[network], '_blank', 'noopener,noreferrer,width=600,height=520')
  }

  // 系统原生分享：在 Android 低端机上最实用，可一次调起本机所有聊天/社交应用
  const nativeShare = async () => {
    try {
      await navigator.share({
        title: shareTitle,
        text: `${shareTitle} ✦`,
        url: buildUrl('native'),
      })
    } catch {
      // 用户取消分享属正常行为，静默处理
    }
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(buildUrl('copy'))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // 剪贴板不可用时不打扰用户，静默失败
    }
  }

  return (
    <div className="mt-8 flex flex-wrap items-center justify-center gap-2 border-t border-brand-100 pt-6">
      <span className="mr-1 font-display text-sm text-muted">{l.title}</span>
      <button
        type="button"
        onClick={() => open('x')}
        aria-label="Share on X"
        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-brand-200 bg-white px-4 py-2 text-xs font-medium text-ink transition-all hover:-translate-y-0.5 hover:border-brand-400 hover:shadow-soft"
      >
        𝕏 {l.x}
      </button>
      <button
        type="button"
        onClick={() => open('facebook')}
        aria-label="Share on Facebook"
        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-brand-200 bg-white px-4 py-2 text-xs font-medium text-ink transition-all hover:-translate-y-0.5 hover:border-brand-400 hover:shadow-soft"
      >
        {l.fb}
      </button>
      <button
        type="button"
        onClick={() => open('whatsapp')}
        aria-label="Share on WhatsApp"
        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-brand-200 bg-white px-4 py-2 text-xs font-medium text-ink transition-all hover:-translate-y-0.5 hover:border-brand-400 hover:shadow-soft"
      >
        {l.wa}
      </button>
      <button
        type="button"
        onClick={() => open('telegram')}
        aria-label="Share on Telegram"
        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-brand-200 bg-white px-4 py-2 text-xs font-medium text-ink transition-all hover:-translate-y-0.5 hover:border-brand-400 hover:shadow-soft"
      >
        {l.tg}
      </button>
      {canNativeShare && (
        <button
          type="button"
          onClick={nativeShare}
          aria-label="Share via your apps"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-brand-200 bg-white px-4 py-2 text-xs font-medium text-ink transition-all hover:-translate-y-0.5 hover:border-brand-400 hover:shadow-soft"
        >
          {l.more}
        </button>
      )}
      <button
        type="button"
        onClick={copy}
        aria-label="Copy link"
        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-gradient-to-r from-brand-500 to-accent-500 px-4 py-2 text-xs font-medium text-white transition-all hover:-translate-y-0.5 hover:shadow-glow"
      >
        {copied ? l.copied : l.copy}
      </button>
    </div>
  )
}
