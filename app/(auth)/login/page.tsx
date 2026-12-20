import { AuthForm } from '@/components/auth/AuthForm'
import { cookies } from 'next/headers'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: { error?: string }
}) {
  const cookieStore = await cookies()
  const locale = cookieStore.get('lumina_locale')?.value || 'en'

  return (
    <main className="min-h-screen bg-canvas">
      {searchParams.error === 'confirm' && (
        <p className="bg-red-50 px-4 py-3 text-center text-sm text-red-600">
          The confirmation link is invalid or has expired. Please try again.
        </p>
      )}
      <AuthForm mode="login" locale={locale} />
    </main>
  )
}
