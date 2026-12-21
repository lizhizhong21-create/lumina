'use client'

// 匿名会话：让游客在「不注册」的情况下也能生成报告、单次购买。
// Supabase 匿名登录会创建一个真实 user 记录（带 user.id），因此数据库表、
// 权益（entitlements）、Webhook 对账全部复用现有链路，无需改动。
// 前提：Supabase 后台 Authentication → Providers → Anonymous Sign-Ins 已开启，
// 且已执行 supabase/0008_anonymous_support.sql（让空邮箱也能建 profile）。
import { createBrowserClient } from '@supabase/ssr'

/**
 * 确保当前有一个登录用户；若没有，静默创建匿名会话。
 * 返回 true 表示可用（已登录或匿名登录成功），false 表示失败（如后台未开启匿名登录）。
 */
export async function ensureAnonymousSession(): Promise<boolean> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return false

  const supabase = createBrowserClient(url, key)
  const { data: { user } } = await supabase.auth.getUser()
  if (user) return true

  const { error } = await supabase.auth.signInAnonymously()
  return !error
}
