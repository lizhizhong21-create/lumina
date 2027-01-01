'use client'

import { usePathname } from 'next/navigation'
import { Sparkles, BookOpen, Heart, User } from 'lucide-react'
import { cn } from '@/lib/utils'
import { navLabels, type NavLabels } from '@/lib/content/ui'
import { LocaleLink, localePrefix } from './LocaleLink'

export function BottomNav({ locale = 'en' }: { locale?: string }) {
  const pathname = usePathname()
  const prefix = localePrefix(pathname)
  const nav: NavLabels = navLabels((prefix.slice(1) as string) || locale)
  const items = [
    { href: '/horoscope', label: nav.today, icon: Sparkles },
    { href: '/reports', label: nav.reports, icon: BookOpen },
    { href: '/compatibility', label: nav.match, icon: Heart },
    { href: '/account', label: nav.account, icon: User },
  ]
  // 去掉语言前缀再判断当前页，保证 /es/horoscope 也能高亮 Today
  const bare = prefix ? pathname.slice(prefix.length) || '/' : pathname
  return (
    <nav
      aria-label={locale === 'zh' ? '主导航' : 'Primary navigation'}
      className="fixed inset-x-0 bottom-0 z-50 border-t border-brand-100 bg-white/90 backdrop-blur-lg md:hidden"
    >
      <div className="mx-auto flex max-w-md items-center justify-around px-2">
        {items.map(({ href, label, icon: Icon }) => {
          const active = bare === '/' ? href === '/horoscope' : bare.startsWith(href)
          return (
            <LocaleLink
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex min-h-12 min-w-16 flex-col items-center justify-center gap-1 rounded-xl px-3 py-1.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
                active ? 'text-brand-600' : 'text-muted'
              )}
            >
              <Icon size={20} strokeWidth={active ? 2.4 : 1.8} aria-hidden="true" />
              {label}
            </LocaleLink>
          )
        })}
      </div>
    </nav>
  )
}
