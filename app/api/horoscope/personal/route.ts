// AI 增强版个人日运（异步按需，绝不阻塞页面渲染）。
// 缓存键 (user_id, date, prompt_version)：同一天同一版本只调一次大模型；
// prompt 版本升级后自动为新版本重新生成，实现可度量、可迭代的内容优化。
import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { createClient as createServerClient } from '@/lib/supabase/server'
import { format } from 'date-fns'
import { getBirthProfile } from '@/lib/personalization/profile'
import { generatePersonalHoroscope, PROMPT_VERSION } from '@/lib/personalization/engine'
import type { Locale } from '@/lib/i18n'

export const dynamic = 'force-dynamic'

export async function POST() {
  const profile = await getBirthProfile()
  if (!profile?.birth_date) {
    return NextResponse.json({ ok: false, error: 'birth_profile_required' }, { status: 200 })
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    return NextResponse.json({ ok: false, error: 'supabase_not_configured' }, { status: 200 })
  }

  const admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ ok: false, error: 'login_required' }, { status: 200 })
  const date = format(new Date(), 'yyyy-MM-dd')
  const locale = (profile.locale || 'en') as Locale

  // 命中缓存直接返回
  const { data: cached } = await admin.from('personal_horoscopes')
    .select('content_json')
    .eq('user_id', user?.id || '')
    .eq('horoscope_date', date)
    .eq('prompt_version', PROMPT_VERSION)
    .maybeSingle()
  if (cached?.content_json) {
    return NextResponse.json({ ok: true, cached: true, content: cached.content_json })
  }

  const result = await generatePersonalHoroscope({ profile, date, locale, userId: user?.id })
  if (!result.isAi) {
    return NextResponse.json({ ok: false, error: result.error || 'ai_unavailable', prompt_version: PROMPT_VERSION }, { status: 200 })
  }

  if (user?.id) {
    await admin.from('personal_horoscopes').upsert({
      user_id: user.id,
      horoscope_date: date,
      prompt_version: PROMPT_VERSION,
      content_json: result.object,
    }, { onConflict: 'user_id,horoscope_date,prompt_version' })
  }

  return NextResponse.json({ ok: true, cached: false, content: result.object, prompt_version: PROMPT_VERSION })
}
