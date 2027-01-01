import { NextResponse, type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'
import { detectLocale, detectCurrency, SUPPORTED_LOCALES, type Locale } from '@/lib/i18n'
import { isRestrictedCountry, isSearchCrawler, restrictedPageHtml } from '@/lib/compliance/restricted'

// 判断路径首段是否为支持的语言码，如 /es/horoscope → es
function localeFromPath(pathname: string): Locale | null {
  const first = pathname.split('/')[1]
  return SUPPORTED_LOCALES.includes(first as Locale) ? (first as Locale) : null
}

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname
  const pathLocale = localeFromPath(pathname)

  const countryCode =
    request.headers.get('x-vercel-ip-country') ||
    request.headers.get('cf-ipcountry') ||
    undefined
  const acceptLanguage = request.headers.get('accept-language') || undefined
  const userLocale = request.cookies.get('lumina_locale')?.value
  const localeLocked = request.cookies.get('lumina_locale_locked')?.value === '1'
  const ua = request.headers.get('user-agent') || ''

  // 合规拦截：受限国家/地区不提供页面、AI 生成与支付服务（451）。
  // 放行公开 SEO/GEO 入口与搜索引擎/AI 爬虫，避免影响站点收录；
  // Webhook / 统计接口已在下方 matcher 中排除，不受影响。
  if (countryCode && isRestrictedCountry(countryCode) && !isSearchCrawler(ua)) {
    const browserLang = acceptLanguage?.slice(0, 2).toLowerCase()
    const localeHint = pathLocale || userLocale || browserLang || 'en'
    return new NextResponse(restrictedPageHtml(localeHint), {
      status: 451,
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'no-store',
        'x-gelstrix-restricted': countryCode.toUpperCase(),
        'x-content-type-options': 'nosniff',
        'x-frame-options': 'DENY',
        'referrer-policy': 'strict-origin-when-cross-origin',
        'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'",
      },
    })
  }

  // URL 语言前缀 > 用户手选 > 浏览器语言 > IP 国家码 > 英语
  const locale = pathLocale ?? detectLocale({
    userLocale,
    localeLocked,
    acceptLanguage,
    countryCode,
  })

  // 先更新 request cookie，让下游 Server Component 通过 cookies() 读到当前语言
  request.cookies.set('lumina_locale', locale)

  // 构造传给下游的 headers：带语言前缀的原始路径用于生成 hreflang
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-lumina-locale', locale)
  requestHeaders.set('x-lumina-pathname', pathname)

  // 有语言前缀 → 内部重写到去掉前缀的路径（页面结构无需改动，用户看到的 URL 不变）
  const rewritePath = pathLocale
    ? ('/' + pathname.split('/').slice(2).join('/')).replace(/\/$/, '') || '/'
    : null

  // 1. 刷新 Supabase session（同时处理 rewrite）
  const response = await updateSession(request, { rewritePath, requestHeaders })

  // 2. 写语言/币种/country cookie（语言前缀访问时锁定，保证站内跳转保持语言）
  const maxAge = 60 * 60 * 24 * 365
  response.cookies.set('lumina_locale', locale, { path: '/', maxAge, sameSite: 'lax' })
  if (pathLocale && !localeLocked) {
    response.cookies.set('lumina_locale_locked', '1', { path: '/', maxAge, sameSite: 'lax' })
  }
  response.cookies.set('lumina_currency', detectCurrency(countryCode), {
    path: '/', maxAge, sameSite: 'lax',
  })
  response.cookies.set('lumina_country', countryCode || '', {
    path: '/', maxAge, sameSite: 'lax',
  })

  return response
}

export const config = {
  // 静态 SEO/GEO 入口与 Webhook/统计接口无需刷新 Supabase session：
  // 排除后可避免每次 sitemap/robots/llms.txt 抓取都触发一次 auth.getUser()，显著加快爬虫响应。
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|llms.txt|api/webhooks|api/track|api/stats|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
