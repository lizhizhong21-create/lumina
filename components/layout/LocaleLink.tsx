'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { SUPPORTED_LOCALES, type Locale } from '@/lib/i18n'

// 带语言前缀的站内链接：从当前 URL 推断语言，保持用户在 /es、/hi 等语言版本中跳转。
// 若当前 URL 无前缀（x-default 自动检测版），则不强制加前缀，保持原行为。
export function localePrefix(pathname: string): string {
  const first = pathname.split('/')[1]
  return SUPPORTED_LOCALES.includes(first as Locale) ? `/${first}` : ''
}

export function LocaleLink({
  href,
  children,
  className,
  ...rest
}: Omit<React.ComponentProps<typeof Link>, 'href'> & {
  href: string
}) {
  const pathname = usePathname()
  // middleware 内部 rewrite 会去掉语言前缀，挂载后同步浏览器真实地址以保留 /{locale} 前缀
  const [browserPath, setBrowserPath] = useState<string | null>(null)
  useEffect(() => { setBrowserPath(window.location.pathname) }, [pathname])
  const rawPath = browserPath || pathname
  const prefix = localePrefix(rawPath)
  const target = href.startsWith('/') ? `${prefix}${href}` : href
  return (
    <Link href={target} className={className} {...rest}>
      {children}
    </Link>
  )
}
