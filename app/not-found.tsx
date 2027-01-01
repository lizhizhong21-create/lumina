import Link from 'next/link'
import type { Metadata } from 'next'
import { getLocale } from '@/lib/locale-server'

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: false },
}

export default async function NotFound() {
  const locale = await getLocale()
  const zh = locale === 'zh'
  const prefix = locale === 'en' ? '' : `/${locale}`

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-canvas px-5 py-16">
      <div className="card-soft max-w-md p-9 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-brand-600">404 ✦</p>
        <h1 className="mt-4 font-display text-4xl font-semibold text-ink">
          {zh ? '这颗星暂时找不到了' : 'This star could not be found'}
        </h1>
        <p className="mt-3 text-sm leading-7 text-muted">
          {zh
            ? '页面可能已移动或链接有误。不如从今日运势重新开始，或回到首页找找你的星座。'
            : 'The page may have moved or the link is broken. Start again with today’s reading, or head back home to find your sign.'}
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href={`${prefix}/horoscope`} className="btn-gradient">
            {zh ? '看今日运势 ✦' : 'Read today’s horoscope ✦'}
          </Link>
          <Link href="/" className="btn-ghost">
            {zh ? '返回首页' : 'Back to home'}
          </Link>
        </div>
      </div>
    </main>
  )
}
