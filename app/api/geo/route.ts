import { NextResponse, type NextRequest } from 'next/server'

// 地点搜索代理：调用 Open-Meteo Geocoding（免费、无需 key）
// 返回经纬度 + IANA 时区，供出生档案自动填时区
// 之所以走自己的 API 而不是前端直连：避免前端暴露第三方地址、便于日后替换服务商

type GeoResult = {
  id: number
  name: string
  latitude: number
  longitude: number
  country?: string
  country_code?: string
  admin1?: string
  timezone?: string
}

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get('q')?.trim() || ''
  if (q.length < 2) return NextResponse.json({ results: [] })

  const url = new URL('https://geocoding-api.open-meteo.com/v1/search')
  url.searchParams.set('name', q)
  url.searchParams.set('count', '8')
  url.searchParams.set('language', 'en')
  url.searchParams.set('format', 'json')

  try {
    const res = await fetch(url, { next: { revalidate: 86400 } }) // 缓存 1 天
    if (!res.ok) return NextResponse.json({ results: [] })
    const data = (await res.json()) as { results?: GeoResult[] }

    const results = (data.results || []).map((r) => ({
      name: r.name,
      admin1: r.admin1 || '',
      country: r.country || '',
      countryCode: r.country_code || '',
      lat: r.latitude,
      lng: r.longitude,
      timezone: r.timezone || '',
    }))
    return NextResponse.json({ results })
  } catch {
    return NextResponse.json({ results: [] })
  }
}
