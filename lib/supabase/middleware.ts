import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

type CookieToSet = { name: string; value: string; options?: CookieOptions }

export interface UpdateSessionOptions {
  // 需要内部重写的路径（去掉语言前缀后的路径），如 /horoscope
  rewritePath?: string | null
  // 传给下游页面的 request headers（含 x-lumina-locale / x-lumina-pathname）
  requestHeaders?: Headers
}

// Middleware 里的 Supabase 客户端：负责刷新过期 session
export function updateSession(request: NextRequest, opts?: UpdateSessionOptions) {
  // 用同一个工厂，保证 setAll 重建响应时仍保留 rewrite 与自定义 headers
  const makeResponse = () => {
    const init = opts?.requestHeaders
      ? { request: { headers: opts.requestHeaders } }
      : { request }
    return opts?.rewritePath
      ? NextResponse.rewrite(new URL(opts.rewritePath, request.url), init)
      : NextResponse.next(init)
  }

  let supabaseResponse = makeResponse()

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet: CookieToSet[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = makeResponse()
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // 重要：调用 getUser 会触发 token 刷新，并写入 cookie
  return supabase.auth.getUser().then(() => supabaseResponse)
}
