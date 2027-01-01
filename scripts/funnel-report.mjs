// 转化漏斗查询脚本：node scripts/funnel-report.mjs [days=7]
// 读取 .env.local 中的 Supabase 配置（仅本地运行，不打印密钥）。
// 前提：已在 Supabase SQL Editor 执行 supabase/0012_funnel_events.sql。
import fs from 'node:fs'

const days = Math.max(1, Number(process.argv[2] || 7))
const envText = fs.readFileSync(new URL('../.env.local', import.meta.url), 'utf8')
const env = Object.fromEntries(
  envText.split('\n')
    .filter((l) => l.includes('=') && !l.trim().startsWith('#'))
    .map((l) => { const i = l.indexOf('='); return [l.slice(0, i).trim(), l.slice(i + 1).trim()] })
)

const url = env.NEXT_PUBLIC_SUPABASE_URL
const key = env.SUPABASE_SERVICE_ROLE_KEY
if (!url || !key) {
  console.error('缺少 .env.local 中的 Supabase 配置')
  process.exit(1)
}

const since = new Date(Date.now() - days * 86400 * 1000).toISOString()
const r = await fetch(`${url}/rest/v1/funnel_events?select=event_name,session_id,created_at,props&created_at=gte.${encodeURIComponent(since)}&limit=5000`, {
  headers: { apikey: key, Authorization: `Bearer ${key}` },
})
if (!r.ok) {
  console.error(`查询失败 (${r.status})：请确认已在 SQL Editor 执行 supabase/0012_funnel_events.sql`)
  console.error((await r.text()).slice(0, 300))
  process.exit(1)
}
const rows = await r.json()

const counts = {}
const uniqSessions = {}
for (const row of rows) {
  counts[row.event_name] = (counts[row.event_name] || 0) + 1
  ;(uniqSessions[row.event_name] ||= new Set()).add(row.session_id)
}

const steps = [
  'landing_view', 'birth_date_entered', 'sign_result_shown',
  'profile_saved', 'auth_start', 'paywall_view', 'pricing_view',
  'report_generate', 'report_unlock', 'checkout_start',
  'checkout_success', 'subscription_cancel',
]
console.log(`\n=== Gelstrix 转化漏斗（近 ${days} 天，共 ${rows.length} 条事件）===`)
for (const step of steps) {
  const n = counts[step] || 0
  const u = uniqSessions[step]?.size || 0
  console.log(`${step.padEnd(22)} 事件 ${String(n).padStart(5)}   独立会话 ${String(u).padStart(5)}`)
}
const base = uniqSessions.landing_view?.size || 0
if (base) {
  console.log('\n=== 相对首访会话转化率 ===')
  for (const step of steps.slice(1).filter((s) => s !== 'subscription_cancel')) {
    const u = uniqSessions[step]?.size || 0
    console.log(`${step.padEnd(22)} ${((u / base) * 100).toFixed(1)}%`)
  }
}
console.log('')
