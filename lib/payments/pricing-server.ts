// 服务端专用：从 middleware 写入的 cookie 读取币种。
// 与 pricing.ts 分离，避免客户端组件打包时引入 next/headers。
import { cookies } from 'next/headers'

export async function getCurrency(): Promise<string> {
  const cookieStore = await cookies()
  return cookieStore.get('lumina_currency')?.value || 'USD'
}
