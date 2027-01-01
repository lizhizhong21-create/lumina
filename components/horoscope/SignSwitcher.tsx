'use client'

import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import { ZODIAC_SIGNS, signName, type SignKey } from '@/lib/astrology/signs'
import { LocaleLink } from '@/components/layout/LocaleLink'

/** 12 星座横向滑动切换卡。选中态用靛蓝填充，符合方案 B 亮色主题。
 *  服务端渲染需要 1–3 秒，点击时先乐观高亮并显示读取提示，避免被误认为「切换没反应」。
 *  prefetch={false}：避免首屏一次预取 12 个动态页把服务端拖慢。
 */
export function SignSwitcher({
  current,
  locale,
  mySign,
}: {
  current: SignKey
  locale: string
  mySign?: SignKey | null
}) {
  const [pending, setPending] = useState<SignKey | null>(null)
  const zh = locale === 'zh'

  // 新页面的 current 到达后清除待切换状态；导航失败时 8 秒后兜底清除
  useEffect(() => {
    setPending(null)
  }, [current])
  useEffect(() => {
    if (!pending) return
    const timer = setTimeout(() => setPending(null), 8000)
    return () => clearTimeout(timer)
  }, [pending])

  const activeSign = pending || current

  return (
    <div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {ZODIAC_SIGNS.map((sign) => {
          const active = sign.key === activeSign
          return (
            <LocaleLink
              key={sign.key}
              href={`/horoscope?sign=${sign.key}`}
              scroll={false}
              prefetch={false}
              onClick={() => setPending(sign.key)}
              className={cn(
                'relative flex w-full flex-col items-center justify-center rounded-card border px-1 py-3 transition-all',
                active
                  ? 'border-transparent bg-gradient-to-br from-brand-500 to-accent-500 text-white shadow-lift'
                  : 'border-brand-100 bg-white text-ink hover:border-brand-500'
              )}
            >
              {mySign === sign.key && (
                <span className={cn(
                  'absolute -top-1.5 right-1 rounded-full px-1.5 py-0.5 font-mono text-[9px] leading-none',
                  active ? 'bg-white text-brand-600' : 'bg-brand-100 text-brand-700'
                )}>
                  {zh ? '我' : 'YOU'}
                </span>
              )}
              <span className="text-2xl leading-none sm:text-3xl">{sign.symbol}</span>
              <span className="mt-2 whitespace-nowrap font-display text-[11px] sm:text-xs">
                {signName(sign.key as SignKey, locale)}
              </span>
            </LocaleLink>
          )
        })}
      </div>
      <p className="mt-2.5 text-center text-[11px] leading-5 text-muted">
        {zh
          ? '点任意星座查看当天运势' + (mySign ? ' · 标「我」的是你的太阳星座' : ' · 填出生日期可自动定位你的星座')
          : 'Tap any sign for today’s reading' + (mySign ? ' · “YOU” marks your Sun sign' : ' · add your birth date to find yours')}
      </p>
      {pending && pending !== current && (
        <p
          role="status"
          aria-live="polite"
          className="mt-3 text-center font-mono text-[11px] tracking-[0.12em] text-brand-600"
        >
          ✦{' '}
          {zh
            ? `Astra 正在读取${signName(pending, locale)}的今日星象…`
            : `Astra is reading ${signName(pending, locale)}'s stars…`}
        </p>
      )}
    </div>
  )
}
