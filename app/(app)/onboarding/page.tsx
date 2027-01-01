import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'

export const metadata: Metadata = {
  title: 'Tell Astra your birth details',
  robots: { index: false, follow: false },
}
import { createClient } from '@/lib/supabase/server'
import { BirthProfileForm } from '@/components/auth/BirthProfileForm'
import { uiCopy } from '@/lib/content/ui'

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: { birthDate?: string; next?: string }
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  // 带上来源参数，注册/登录后仍能回到出生日期或套餐
  const params = new URLSearchParams()
  if (searchParams.birthDate && /^\d{4}-\d{2}-\d{2}$/.test(searchParams.birthDate)) {
    params.set('birthDate', searchParams.birthDate)
  }
  if (searchParams.next?.startsWith('/') && !searchParams.next.startsWith('//')) {
    params.set('next', searchParams.next)
  }
  const qs = params.toString()
  if (!user) redirect(qs ? `/login?next=${encodeURIComponent(`/onboarding?${qs}`)}` : '/login')

  const cookieStore = await cookies()
  const locale = cookieStore.get('lumina_locale')?.value || 'en'
  const u = uiCopy(locale)
  const next = searchParams.next?.startsWith('/') && !searchParams.next.startsWith('//')
    ? searchParams.next
    : undefined

  const { data: profile } = await supabase
    .from('profiles')
    .select('birth_date, birth_time, birth_place, birth_tz, birth_lat, birth_lng')
    .eq('id', user.id)
    .maybeSingle()

  return (
    <main className="min-h-screen bg-canvas pb-24">
      <div className="mx-auto max-w-xl px-5 py-14">
        <div className="mb-8 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.35em] text-brand-500">✦ Astra · AI</p>
          <h1 className="mt-3 font-display text-4xl text-ink">
            {profile?.birth_date
              ? (locale === 'zh' ? '编辑出生档案' : 'Edit your birth profile')
              : u.birthProfile}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            {locale === 'zh'
              ? '用于计算你的真实星盘。只需出生日期即可开始；出生时间与地点选填，补充后月亮与上升星座会更精确。随时可回来修改。'
              : 'Only your birth date is required to start. Birth time and place are optional — add them later for a more precise Moon and rising sign. You can edit anything anytime.'}
          </p>
        </div>
        <BirthProfileForm
          locale={locale}
          isEdit={Boolean(profile?.birth_date)}
          next={next}
          initial={{
            birthDate: searchParams.birthDate && /^\d{4}-\d{2}-\d{2}$/.test(searchParams.birthDate)
              ? searchParams.birthDate
              : profile?.birth_date,
            birthTime: profile?.birth_time,
            birthPlace: profile?.birth_place,
            birthTz: profile?.birth_tz,
            lat: profile?.birth_lat,
            lng: profile?.birth_lng,
          }}
        />
        <p className="mt-6 text-center text-xs text-muted">
          {locale === 'zh'
            ? '你的出生信息仅用于个性化解读，不会出售，也随时可以删除。'
            : 'Your birth data is private, used only to personalize your readings, never sold, and you can delete it anytime.'}
        </p>
      </div>
    </main>
  )
}
