'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export type ProfileResult = { error?: string; success?: boolean }

// 保存出生档案 + 同步语言/币种偏好
export async function saveProfile(formData: FormData): Promise<ProfileResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Please sign in first.' }

  const birthDate = String(formData.get('birthDate') || '').trim()
  const birthTime = String(formData.get('birthTime') || '').trim()
  const birthPlace = String(formData.get('birthPlace') || '').trim()
  const birthTz = String(formData.get('birthTz') || '').trim()
  const lat = Number(formData.get('lat'))
  const lng = Number(formData.get('lng'))
  const locale = String(formData.get('locale') || 'en')

  if (!birthDate) return { error: 'Birth date is required.' }
  // 出生地点与时间均为选填：降低建档摩擦，先拿到出生日期即可给个人化解读；
  // 有地点时星历计算更精确，用户随时可回来补充。
  if (birthDate && !/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) {
    return { error: 'Invalid birth date.' }
  }

  const { error } = await supabase
    .from('profiles')
    .update({
      birth_date: birthDate,
      birth_time: birthTime || null,
      birth_place: birthPlace || null,
      birth_lat: Number.isFinite(lat) ? lat : null,
      birth_lng: Number.isFinite(lng) ? lng : null,
      birth_tz: birthTz || null,
      locale,
      locale_locked: true,
      updated_at: new Date().toISOString(),
    })
    .eq('id', user.id)

  if (error) return { error: error.message }
  revalidatePath('/')
  revalidatePath('/account')
  revalidatePath('/horoscope')
  revalidatePath('/onboarding')
  return { success: true }
}
