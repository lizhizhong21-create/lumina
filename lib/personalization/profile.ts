// 服务端读取当前登录用户的出生档案（无登录/异常时返回 null，绝不阻塞页面）。
import { createClient } from '@/lib/supabase/server'
import type { BirthProfile } from '@/lib/astrology/personal'

export async function getBirthProfile(): Promise<BirthProfile | null> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null
    const { data } = await supabase.from('profiles')
      .select('birth_date,birth_time,birth_place,birth_lat,birth_lng,birth_tz,locale,country_code')
      .eq('id', user.id)
      .maybeSingle()
    return data || null
  } catch {
    return null
  }
}
