'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { LOCALE_REGIONS, LANG_LABEL_NATIVE, type Locale } from '@/lib/i18n'
import { localePrefix } from './LocaleLink'

// 语言切换器：面向全球用户，显示母语名称（绝不给海外用户看中文名）。
// 选择后跳转到同样页面、带目标语言前缀的 URL，便于 Google 按语言收录。
// current 由 layout 从 middleware 注入，保证未带前缀的自动检测页面也显示正确语言。
export function LocaleSwitcher({ locale: current }: { locale?: Locale }) {
  const pathname = usePathname()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [showAll, setShowAll] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  // middleware 内部 rewrite 去掉了语言前缀，usePathname() 可能返回 rewrite 后的路径；
  // 挂载后同步浏览器真实地址，确保切换语言时停留在同一页面而不是跳回首页。
  const [browserPath, setBrowserPath] = useState<string | null>(null)
  useEffect(() => { setBrowserPath(window.location.pathname) }, [pathname])
  const rawPath = browserPath || pathname
  const prefix = localePrefix(rawPath)
  const detected: Locale = (prefix.slice(1) as Locale) || current || 'en'
  // 去掉当前前缀，得到无前缀路径
  const bare = prefix ? rawPath.slice(prefix.length) || '/' : rawPath

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', onKey)
    }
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
        aria-label={detected === 'zh' ? '切换语言' : 'Change language'}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex min-h-11 min-w-11 max-w-[140px] items-center truncate rounded-full border border-brand-100 bg-white px-3 text-xs text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
      >
        {LANG_LABEL_NATIVE[detected]} ▾
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-12 z-50 max-h-[70vh] w-56 overflow-y-auto rounded-xl border border-brand-100 bg-white p-1 shadow-lg">
          {LOCALE_REGIONS.map((group) => {
            if (group.label === 'More languages' && !showAll) {
              return (
                <button
                  key={group.label}
                  type="button"
                  onClick={() => setShowAll(true)}
                  className="block w-full rounded-lg px-3 py-2 text-left text-xs text-brand-600 hover:bg-brand-50"
                >
                  + More languages ({group.locales.length})
                </button>
              )
            }
            return (
              <div key={group.label}>
                <p className="px-3 pb-1 pt-2 font-mono text-[10px] uppercase tracking-widest text-muted">
                  {group.label}
                </p>
                {group.locales.map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => pick(loc)}
                    className={`block w-full rounded-lg px-3 py-1.5 text-left text-xs hover:bg-brand-50 ${
                      loc === detected ? 'font-semibold text-brand-600' : 'text-ink'
                    }`}
                  >
                    {LANG_LABEL_NATIVE[loc]}
                  </button>
                ))}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
