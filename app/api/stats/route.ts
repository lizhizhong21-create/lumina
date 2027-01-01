// 自建访问统计查询接口（只读，需 CRON_SECRET 鉴权，不对外公开）。
// 用途：随时用一条命令拿到访客数、国家分布、热门页面、来源、设备、跳出率与漏斗，
// 不必依赖 Vercel 面板权限。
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
  session_id: string | null
}

interface FunnelRow {
  created_at: string
  event_name: string
  session_id: string
  path: string | null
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

  // session_id 来自 0014 迁移；线上未执行时退回旧字段，保证接口不因漏跑迁移而 500。
  const baseCols = 'created_at,visit_date,country_code,path,locale,referrer_host,device,is_bot,visitor_hash'
  let { data, error } = await supabase
    .from('visits')
    .select(`${baseCols},session_id`)
    .gte('created_at', since)
    .order('created_at', { ascending: true })
    .limit(50000)
  let hasSession = true
  if (error) {
    hasSession = false
    const retry = await supabase
      .from('visits')
      .select(baseCols)
      .gte('created_at', since)
      .order('created_at', { ascending: true })
      .limit(50000)
    data = retry.data as typeof data
    error = retry.error
  }

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  const rows = ((data || []) as unknown as VisitRow[]).map((r) => ({
    ...r,
    session_id: r.session_id ?? null,
  }))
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

  // ── 会话维度：跳出率、落地页、进站来源 ──
  // 会话 id 优先；老数据没有 session_id 时，退化为「当日 visitor_hash」近似会话。
  const sessionMap = new Map<string, VisitRow[]>()
  for (const r of human) {
    const sid = r.session_id || `legacy:${r.visit_date}:${r.visitor_hash || r.created_at}`
    if (!sessionMap.has(sid)) sessionMap.set(sid, [])
    sessionMap.get(sid)!.push(r)
  }

  const sessions = [...sessionMap.entries()].map(([sid, list]) => {
    const sorted = [...list].sort((a, b) => a.created_at.localeCompare(b.created_at))
    return {
      sid,
      pages: sorted.length,
      entryPath: sorted[0].path,
      entryReferrer: sorted[0].referrer_host || 'direct',
      country: (sorted[0].country_code || 'Unknown').toUpperCase(),
      device: sorted[0].device || 'desktop',
    }
  })

  const totalSessions = sessions.length
  const bounced = sessions.filter((s) => s.pages === 1).length
  const bounceRate = totalSessions ? Math.round((bounced / totalSessions) * 1000) / 10 : 0
  const avgPages = totalSessions
    ? Math.round((sessions.reduce((sum, s) => sum + s.pages, 0) / totalSessions) * 100) / 100
    : 0

  const tally = (list: typeof sessions, pick: (s: (typeof sessions)[number]) => string) => {
    const map = new Map<string, { sessions: number; bounced: number }>()
    for (const s of list) {
      const k = pick(s) || 'Unknown'
      const cur = map.get(k) || { sessions: 0, bounced: 0 }
      cur.sessions += 1
      if (s.pages === 1) cur.bounced += 1
      map.set(k, cur)
    }
    return [...map.entries()]
      .map(([name, v]) => ({
        name,
        sessions: v.sessions,
        bounced: v.bounced,
        bounceRate: v.sessions ? Math.round((v.bounced / v.sessions) * 1000) / 10 : 0,
      }))
      .sort((a, b) => b.sessions - a.sessions)
  }

  // ── 漏斗事件（表可能尚未创建，失败不影响主统计）──
  let funnel: { event: string; count: number; sessions: number }[] = []
  try {
    const { data: fdata } = await supabase
      .from('funnel_events')
      .select('created_at,event_name,session_id,path')
      .gte('created_at', since)
      .limit(50000)
    const frows = (fdata || []) as FunnelRow[]
    const map = new Map<string, { count: number; sids: Set<string> }>()
    for (const r of frows) {
      const cur = map.get(r.event_name) || { count: 0, sids: new Set<string>() }
      cur.count += 1
      cur.sids.add(r.session_id)
      map.set(r.event_name, cur)
    }
    funnel = [...map.entries()]
      .map(([event, v]) => ({ event, count: v.count, sessions: v.sids.size }))
      .sort((a, b) => b.count - a.count)
  } catch {
    funnel = []
  }

  return NextResponse.json({
    days,
    since,
    generatedAt: new Date().toISOString(),
    note: hasSession
      ? undefined
      : 'visits 表尚无 session_id 列（未执行 0014 迁移），跳出率为按「当日访客」近似的值。',
    summary: {
      views: human.length,
      uniqueVisitors: uniq(human),
      botViews: bots,
      sessions: totalSessions,
      bouncedSessions: bounced,
      bounceRate,
      avgPagesPerSession: avgPages,
    },
    byDay,
    byCountry,
    byPath: groupCount(human, (r) => r.path),
    byReferrer: groupCount(human, (r) => r.referrer_host || 'direct'),
    byDevice: groupCount(human, (r) => r.device || 'desktop'),
    byLocale: groupCount(human, (r) => r.locale || 'en'),
    byEntryPage: tally(sessions, (s) => s.entryPath),
    byEntrySource: tally(sessions, (s) => s.entryReferrer),
    bySessionCountry: tally(sessions, (s) => s.country),
    bySessionDevice: tally(sessions, (s) => s.device),
    funnel,
  })
}
