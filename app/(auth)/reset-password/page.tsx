import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { ResetPasswordForm } from '@/components/auth/PasswordForms'

export const metadata: Metadata = {
  title: 'Choose a new password',
  robots: { index: false, follow: false },
}

export default async function ResetPasswordPage() {
  const cookieStore = await cookies()
  const locale = cookieStore.get('lumina_locale')?.value || 'en'
  return <ResetPasswordForm locale={locale} />
}
