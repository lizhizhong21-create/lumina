// 请求来源国家：用于多 provider 的 auto 路由（亚太→TokenHub 优先，其余→海外优先）。
// Vercel 在边缘注入 x-vercel-ip-country；其他平台（如自建/CDN）可能给 cf-ipcountry。
// 取不到时返回 null，路由退化为「海外优先」—— Vercel 函数默认跑在 iad1，
// 到海外官方端点通常比到亚太网关更快。
import { headers } from 'next/headers'

export async function requestCountry(): Promise<string | null> {
  try {
    const h = await headers()
    return h.get('x-vercel-ip-country') || h.get('cf-ipcountry') || null
  } catch {
    // 静态渲染或无请求上下文
    return null
  }
}
