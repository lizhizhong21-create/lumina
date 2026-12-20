'use client'

import { usePathname } from 'next/navigation'
import { Sparkles, BookOpen, Heart, User } from 'lucide-react'
import { cn } from '@/lib/utils'
import { LocaleLink, localePrefix } from './LocaleLink'

const items = [
  { href: '/horoscope', label: 'Today', icon: Sparkles },
  { href: '/reports', label: 'Reports', icon: BookOpen },
  { href: '/compatibility', label: 'Match', icon: Heart },
  { href: '/account', label: 'Account', icon: User },
]

export function BottomNav() {
  const pathname = usePathname()
  const prefix = localePrefix(pathname)
  // 去掉语言前缀再判断当前页，保证 /es/horoscope 也能高亮 Today
  const bare = prefix ? pathname.slice(prefix.length) || '/' : pathname
  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-brand-100 bg-white/90 backdrop-blur-lg">
      <div className="mx-auto flex max-w-md items-center justify-around px-4 py-2">
        {items.map(({ href, label, icon: Icon }) => {
          const active = bare.startsWith(href)
          return (
            <LocaleLink
              key={href}
              href={href}
              className={cn(
                'flex flex-col items-center gap-1 rounded-xl px-4 py-2 text-[11px] transition-colors',
                active ? 'text-brand-600' : 'text-muted'
              )}
            >
              <Icon size={20} strokeWidth={active ? 2.4 : 1.8} />
              {label}
            </LocaleLink>
          )
        })}
      </div>
    </nav>
  )
}
