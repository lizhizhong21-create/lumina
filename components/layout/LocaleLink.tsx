'use client'

import Link from 'next/link'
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
}: {
  href: string
  children: React.ReactNode
  className?: string
  [key: string]: unknown
}) {
  const pathname = usePathname()
  const prefix = localePrefix(pathname)
  const target = href.startsWith('/') ? `${prefix}${href}` : href
  return (
    <Link href={target} className={className} {...rest}>
      {children}
    </Link>
  )
}
