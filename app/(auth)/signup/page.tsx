import type { Metadata } from 'next'
import { AuthForm } from '@/components/auth/AuthForm'
import { cookies } from 'next/headers'

export const metadata: Metadata = {
  title: 'Sign up',
  robots: { index: false, follow: false },
}

export default async function SignupPage() {
  const cookieStore = await cookies()
  const locale = cookieStore.get('lumina_locale')?.value || 'en'

  return (
    <main className="min-h-screen bg-canvas">
      <AuthForm mode="signup" locale={locale} />
    </main>
  )
}
