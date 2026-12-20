'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { SUPPORTED_LOCALES, LANG_LABEL_ZH, type Locale } from '@/lib/i18n'
import { localePrefix } from './LocaleLink'

// 语言切换器：选择后跳转到同样的页面、但带目标语言前缀的 URL。
// 这样 Google 能看到每种语言的独立页面，用户也能手动切换。
export function LocaleSwitcher() {
  const pathname = usePathname()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const prefix = localePrefix(pathname)
  const current: Locale = (prefix.slice(1) as Locale) || 'en'
  // 去掉当前前缀，得到无前缀路径
  const bare = prefix ? pathname.slice(prefix.length) || '/' : pathname

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const pick = (loc: Locale) => {
    const target = `/${loc}${bare === '/' ? '' : bare}`
    // 锁定语言，避免 middleware 又按浏览器语言改回去
    document.cookie = 'lumina_locale_locked=1; path=/; max-age=31536000; samesite=lax'
    document.cookie = `lumina_locale=${loc}; path=/; max-age=31536000; samesite=lax`
    setOpen(false)
    router.push(target)
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Change language"
        className="rounded-full border border-brand-100 bg-white px-3 py-1.5 text-xs text-muted"
      >
        {current.toUpperCase()} ▾
      </button>
      {open && (
        <div className="absolute right-0 top-9 z-50 max-h-80 w-44 overflow-y-auto rounded-xl border border-brand-100 bg-white p-1 shadow-lg">
          {SUPPORTED_LOCALES.map((loc) => (
            <button
              key={loc}
              type="button"
              onClick={() => pick(loc)}
              className={`block w-full rounded-lg px-3 py-1.5 text-left text-xs hover:bg-brand-50 ${
                loc === current ? 'font-semibold text-brand-600' : 'text-ink'
              }`}
            >
              <span className="font-mono">{loc}</span>
              <span className="ml-2 text-muted">{LANG_LABEL_ZH[loc]}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
