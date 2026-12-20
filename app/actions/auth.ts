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

  if (!email || !password) return { error: 'Email and password are required.' }
  if (password.length < 6) return { error: 'Password must be at least 6 characters.' }

  const supabase = await createClient()
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/confirm`,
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

// 退出登录
export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath('/', 'layout')
  redirect('/login')
}
