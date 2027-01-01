import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// 邮箱验证 / 密码重置链接回调：兼容 code（PKCE）与 token_hash（Supabase 邮件模板）
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const tokenHash = searchParams.get('token_hash')
  const type = searchParams.get('type')
  const rawNext = searchParams.get('next') || (type === 'recovery' ? '/reset-password' : '/onboarding')
  const next = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/onboarding'

  const supabase = await createClient()
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) return NextResponse.redirect(`${origin}${next}`)
  } else if (tokenHash) {
    const otpType = type === 'recovery' ? 'recovery' : 'email'
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: otpType })
    if (!error) return NextResponse.redirect(`${origin}${next}`)
  }

  // 验证失败：回到登录页并带上错误标记，由 AuthForm 显示具体恢复指引
  return NextResponse.redirect(`${origin}/login?error=confirm`)
}
