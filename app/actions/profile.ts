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
  if (!birthPlace) return { error: 'Birth place is required.' }

  const { error } = await supabase
    .from('profiles')
    .update({
      birth_date: birthDate,
      birth_time: birthTime || null,
      birth_place: birthPlace,
      birth_lat: Number.isFinite(lat) ? lat : null,
      birth_lng: Number.isFinite(lng) ? lng : null,
      birth_tz: birthTz || null,
      locale,
      locale_locked: true,
      updated_at: new Date().toISOString(),
    })
    .eq('id', user.id)

  if (error) return { error: error.message }
  revalidatePath('/account')
  revalidatePath('/horoscope')
  return { success: true }
}
