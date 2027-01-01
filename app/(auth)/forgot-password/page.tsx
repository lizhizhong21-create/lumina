import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { ForgotPasswordForm } from '@/components/auth/PasswordForms'

export const metadata: Metadata = {
  title: 'Reset password',
  robots: { index: false, follow: false },
}

export default async function ForgotPasswordPage() {
  const cookieStore = await cookies()
  const locale = cookieStore.get('lumina_locale')?.value || 'en'
  return <ForgotPasswordForm locale={locale} />
}
