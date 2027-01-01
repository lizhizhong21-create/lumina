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

// 站点语言 → Open-Meteo Geocoding 支持的语言码（未列出的回退 en）
const GEO_LANGUAGES: Record<string, string> = {
  de: 'de', fr: 'fr', es: 'es', pt: 'pt', hi: 'hi', bn: 'bn', id: 'id',
  it: 'it', nl: 'nl', ru: 'ru', tr: 'tr', zh: 'zh', ar: 'ar', ja: 'ja',
  ko: 'ko', vi: 'vi', th: 'th', ms: 'ms', fil: 'fil', ur: 'ur', sw: 'sw',
}

// Open-Meteo 地名库以拉丁字母索引，输入天城文/孟加拉文/乌尔都文/泰文/阿文会返回空。
// 对新兴市场常见大城市做轻量转写，让用户用母语输入也能搜到出生地。
const NATIVE_CITY_ALIASES: Record<string, string> = {
  'मुंबई': 'Mumbai', 'दिल्ली': 'Delhi', 'नई दिल्ली': 'New Delhi',
  'बेंगलुरु': 'Bengaluru', 'कोलकाता': 'Kolkata', 'चेन्नई': 'Chennai', 'हैदराबाद': 'Hyderabad',
  'पुणे': 'Pune', 'अहमदाबाद': 'Ahmedabad', 'जयपुर': 'Jaipur', 'लखनऊ': 'Lucknow',
  'ঢাকা': 'Dhaka', 'চট্টগ্রাম': 'Chittagong', 'কলকাতা': 'Kolkata',
  'कराची': 'Karachi', 'लाहौर': 'Lahore', 'इस्लामाबाद': 'Islamabad', 'रावलपिंडी': 'Rawalpindi',
  'กรุงเทพ': 'Bangkok', 'กรุงเทพมหานคร': 'Bangkok', 'เชียงใหม่': 'Chiang Mai',
  'হা নোই': 'Hanoi', 'TP Hồ Chí Minh': 'Ho Chi Minh City',
  'जकार्ता': 'Jakarta', 'सुराबया': 'Surabaya', 'बाली': 'Bali',
  'القاهرة': 'Cairo', 'الإسكندرية': 'Alexandria', 'الرياض': 'Riyadh', 'دبي': 'Dubai',
  'نايروبي': 'Nairobi', 'لاغوس': 'Lagos', 'أكرا': 'Accra', 'جوهانسبرغ': 'Johannesburg',
  'मनिला': 'Manila', 'सेबू': 'Cebu', 'क्वालालंपुर': 'Kuala Lumpur',
}

function normalizePlaceQuery(q: string): string {
  const exact = NATIVE_CITY_ALIASES[q]
  if (exact) return exact
  for (const [native, latin] of Object.entries(NATIVE_CITY_ALIASES)) {
    if (q.includes(native)) return q.replace(native, latin)
  }
  return q
}

export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get('q')?.trim() || ''
  const q = normalizePlaceQuery(raw)
  if (q.length < 2) return NextResponse.json({ results: [] })

  // Open-Meteo 支持部分本地语言；用用户语言优先搜索，找不到时再回退英文。
  // 新兴市场用户常输入本地文字（如 हिन्दी / বাংলা / العربية / tiếng Việt），
  // 旧版固定 language=en 会导致这些用户搜不到出生地。
  const locale = request.nextUrl.searchParams.get('locale')?.trim() || ''
  const geoLang = GEO_LANGUAGES[locale] || 'en'

  async function query(language: string): Promise<GeoResult[]> {
    const url = new URL('https://geocoding-api.open-meteo.com/v1/search')
    url.searchParams.set('name', q)
    url.searchParams.set('count', '8')
    url.searchParams.set('language', language)
    url.searchParams.set('format', 'json')
    const res = await fetch(url, { next: { revalidate: 86400 } }) // 缓存 1 天
    if (!res.ok) return []
    const data = (await res.json()) as { results?: GeoResult[] }
    return data.results || []
  }

  try {
    let found = await query(geoLang)
    if (!found.length && geoLang !== 'en') found = await query('en')

    const results = found.map((r) => ({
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
