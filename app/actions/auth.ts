'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { SUPPORTED_LOCALES, type Locale } from '@/lib/i18n'

export type AuthResult = { error?: string; success?: boolean }

// 邮箱密码注册
export async function signUp(formData: FormData): Promise<AuthResult> {
  const email = String(formData.get('email') || '').trim()
  const password = String(formData.get('password') || '')
  const locale = String(formData.get('locale') || 'en')
  const rawNext = String(formData.get('next') || '')
  const next = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/onboarding'

  if (!email || !password) return { error: 'Email and password are required.' }
  if (password.length < 6) return { error: 'Password must be at least 6 characters.' }

  const supabase = await createClient()
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/confirm?next=${encodeURIComponent(next)}`,
      data: { locale: SUPPORTED_LOCALES.includes(locale as Locale) ? locale : 'en' },
    },
  })

  if (error) return { error: error.message }
  return { success: true }
}

// 邮箱密码登录
export async function signIn(formData: FormData): Promise<AuthResult> {
  const email = String(formData.get('email') || '').trim()
  const password = String(formData.get('password') || '')

  if (!email || !password) return { error: 'Email and password are required.' }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) {
    // 不区分「用户不存在」与「密码错误」，避免账号枚举
    return { error: 'Invalid email or password.' }
  }
  return { success: true }
}

// 找回密码：无论邮箱是否存在都返回同一提示，避免账号枚举
export async function requestPasswordReset(formData: FormData): Promise<AuthResult> {
  const email = String(formData.get('email') || '').trim()
  if (!email) return { error: 'Email is required.' }
  const supabase = await createClient()
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/confirm?type=recovery&next=/reset-password`,
  })
  if (error) return { error: 'Could not send the reset link. Please try again.' }
  return { success: true }
}

// 重置密码：需在邮箱验证回调建立的登录态下调用
export async function updatePassword(formData: FormData): Promise<AuthResult> {
  const password = String(formData.get('password') || '')
  if (password.length < 6) return { error: 'Password must be at least 6 characters.' }
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Your reset link has expired. Please request a new one.' }
  const { error } = await supabase.auth.updateUser({ password })
  if (error) return { error: error.message }
  return { success: true }
}

// 重发邮箱验证邮件（登录页确认失败时的自助恢复）
export async function resendVerification(formData: FormData): Promise<AuthResult> {
  const email = String(formData.get('email') || '').trim()
  if (!email) return { error: 'Email is required.' }
  const supabase = await createClient()
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email,
    options: { emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/confirm?next=/onboarding` },
  })
  if (error) return { error: 'Could not resend the confirmation email. Please try again.' }
  return { success: true }
}

// 退出登录
export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath('/', 'layout')
  redirect('/login')
}
