import { createBrowserClient } from '@supabase/ssr'

// 浏览器端 Supabase 客户端（用于登录表单等客户端交互）
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
