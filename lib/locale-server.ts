// 服务端组件读取当前语言（middleware 已把结果写入 cookie）。
import { cookies } from 'next/headers'
import { SUPPORTED_LOCALES, DEFAULT_LOCALE, type Locale } from './i18n'

export async function getLocale(): Promise<Locale> {
  const cookieStore = await cookies()
  const raw = cookieStore.get('lumina_locale')?.value || ''
  return SUPPORTED_LOCALES.includes(raw as Locale) ? (raw as Locale) : DEFAULT_LOCALE
}
