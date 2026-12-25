// 自建访问统计查询接口（只读，需 CRON_SECRET 鉴权，不对外公开）。
// 用途：随时用一条命令拿到访客数、国家分布、热门页面、来源与设备，不必依赖 Vercel 面板权限。
// 用法：curl -H "Authorization: Bearer $CRON_SECRET" "https://gelstrix.com/api/stats?days=7"
import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const dynamic = 'force-dynamic'

interface VisitRow {
  created_at: string
  visit_date: string
  country_code: string | null
  path: string
  locale: string | null
  referrer_host: string | null
  device: string | null
  is_bot: boolean
  visitor_hash: string | null
}

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET
  if (!secret) {
    return NextResponse.json({ error: 'stats disabled' }, { status: 404 })
  }
  const auth = req.headers.get('authorization') || ''
  const bearer = auth.startsWith('Bearer ') ? auth.slice(7) : ''
  const key = bearer || req.nextUrl.searchParams.get('key') || ''
  if (key !== secret) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceKey) {
    return NextResponse.json({ error: 'supabase not configured' }, { status: 500 })
  }

  const days = Math.min(90, Math.max(1, Number(req.nextUrl.searchParams.get('days')) || 7))
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()

  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  const { data, error } = await supabase
    .from('visits')
    .select('created_at,visit_date,country_code,path,locale,referrer_host,device,is_bot,visitor_hash')
    .gte('created_at', since)
    .limit(50000)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  const rows = (data || []) as VisitRow[]
  const human = rows.filter((r) => !r.is_bot)
  const bots = rows.length - human.length

  const uniq = (list: VisitRow[]) => new Set(list.map((r) => r.visitor_hash).filter(Boolean)).size

  const groupCount = (list: VisitRow[], pick: (r: VisitRow) => string) => {
    const map = new Map<string, number>()
    for (const r of list) {
      const k = pick(r) || 'Unknown'
      map.set(k, (map.get(k) || 0) + 1)
    }
    return [...map.entries()]
      .map(([name, views]) => ({ name, views }))
      .sort((a, b) => b.views - a.views)
  }

  const byDayMap = new Map<string, VisitRow[]>()
  for (const r of human) {
    const d = (r.visit_date || r.created_at.slice(0, 10))
    if (!byDayMap.has(d)) byDayMap.set(d, [])
    byDayMap.get(d)!.push(r)
  }
  const byDay = [...byDayMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, list]) => ({ date, views: list.length, uniqueVisitors: uniq(list) }))

  const countryMap = new Map<string, VisitRow[]>()
  for (const r of human) {
    const c = (r.country_code || 'Unknown').toUpperCase()
    if (!countryMap.has(c)) countryMap.set(c, [])
    countryMap.get(c)!.push(r)
  }
  const byCountry = [...countryMap.entries()]
    .map(([country, list]) => ({ country, views: list.length, uniqueVisitors: uniq(list) }))
    .sort((a, b) => b.views - a.views)

  const devices = groupCount(human, (r) => r.device || 'desktop')

  return NextResponse.json({
    days,
    since,
    generatedAt: new Date().toISOString(),
    summary: {
      views: human.length,
      uniqueVisitors: uniq(human),
      botViews: bots,
    },
    byDay,
    byCountry,
    byPath: groupCount(human, (r) => r.path),
    byReferrer: groupCount(human, (r) => r.referrer_host || 'direct'),
    byDevice: devices,
    byLocale: groupCount(human, (r) => r.locale || 'en'),
  })
}
