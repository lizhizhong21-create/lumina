'use client'

import Link from 'next/link'
import { cn } from '@/lib/utils'
import { ZODIAC_SIGNS, signName, type SignKey } from '@/lib/astrology/signs'

/** 12 星座横向滑动切换卡。选中态用靛蓝填充，符合方案 B 亮色主题。 */
export function SignSwitcher({
  current,
  locale,
}: {
  current: SignKey
  locale: string
}) {
  return (
    <div className="flex gap-3 overflow-x-auto pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {ZODIAC_SIGNS.map((sign) => {
        const active = sign.key === current
        return (
          <Link
            key={sign.key}
            href={`/horoscope?sign=${sign.key}`}
            scroll={false}
            className={cn(
              'flex min-w-[92px] shrink-0 flex-col items-center rounded-card border py-4 transition-all',
              active
                ? 'border-transparent bg-gradient-to-br from-brand-500 to-accent-500 text-white shadow-lift'
                : 'border-brand-100 bg-white text-ink hover:border-brand-500'
            )}
          >
            <span className="text-3xl leading-none">{sign.symbol}</span>
            <span className="mt-2 font-display text-sm">
              {signName(sign.key as SignKey, locale)}
            </span>
          </Link>
        )
      })}
    </div>
  )
}
