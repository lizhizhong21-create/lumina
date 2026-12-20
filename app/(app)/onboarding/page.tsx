import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { BirthProfileForm } from '@/components/auth/BirthProfileForm'

export default async function OnboardingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const cookieStore = await cookies()
  const locale = cookieStore.get('lumina_locale')?.value || 'en'

  const { data: profile } = await supabase
    .from('profiles')
    .select('birth_date, birth_time, birth_place, birth_tz, birth_lat, birth_lng')
    .eq('id', user.id)
    .maybeSingle()

  return (
    <main className="min-h-screen bg-canvas pb-24">
      <div className="mx-auto max-w-xl px-5 py-14">
        <div className="mb-8 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.35em] text-brand-500">Your profile</p>
          <h1 className="mt-3 font-display text-4xl text-ink">Tell us when you were born</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            This lets us calculate your natal chart. Exact time is optional — if you don&apos;t have it,
            we&apos;ll keep the reading gentle and general.
          </p>
        </div>
        <BirthProfileForm
          locale={locale}
          initial={profile ? {
            birthDate: profile.birth_date,
            birthTime: profile.birth_time,
            birthPlace: profile.birth_place,
            birthTz: profile.birth_tz,
            lat: profile.birth_lat,
            lng: profile.birth_lng,
          } : undefined}
        />
        <p className="mt-6 text-center text-xs text-muted">
          Your birth data is private and only used to personalize your readings.
        </p>
      </div>
    </main>
  )
}
