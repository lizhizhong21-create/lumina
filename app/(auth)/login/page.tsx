import type { Metadata } from 'next'
import { AuthForm } from '@/components/auth/AuthForm'
import { ResendVerification } from '@/components/auth/ResendVerification'
import { cookies } from 'next/headers'

export const metadata: Metadata = {
  title: 'Log in',
  robots: { index: false, follow: false },
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: { error?: string; next?: string }
}) {
  const cookieStore = await cookies()
  const locale = cookieStore.get('lumina_locale')?.value || 'en'
  const next = searchParams.next?.startsWith('/') && !searchParams.next.startsWith('//')
    ? searchParams.next
    : undefined

  return (
    <main className="min-h-screen bg-canvas">
      {searchParams.error === 'confirm' && (
        <div className="bg-red-50 px-4 py-4 text-center text-sm text-red-700" role="alert">
          <p>The confirmation link is invalid or has expired. You can request a new one below.</p>
          <ResendVerification locale={locale} />
        </div>
      )}
      <AuthForm mode="login" locale={locale} next={next} />
    </main>
  )
}
