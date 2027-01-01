#!/usr/bin/env node
/**
 * Gelstrix 一键质量门禁（零额外依赖，Node 18+）。
 * 把过去几轮人工巡检才发现的问题固化为可重复运行的回归检查：
 *   类型 / Lint / 依赖告警 / 安全头 / 核心路由 / 品牌化 404 / 图标 /
 *   SEO-GEO / 站内死链 / 付费墙泄露 / 中文 SEO 折叠 / 漏斗报表
 *   （可选 --browser）真实浏览器：热区、横向滚动、控制台与水合错误
 *
 * 用法：
 *   npm run audit
 *   AUDIT_SITE_URL=http://localhost:3000 npm run audit
 *   npm run audit -- --browser
 */
import { spawnSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'

const ROOT = process.cwd()
const SITE = (process.env.AUDIT_SITE_URL || 'https://gelstrix.com').replace(/\/$/, '')
const WITH_BROWSER = process.argv.includes('--browser')
const results = []

function run(cmd, { allowFail = false } = {}) {
  const r = spawnSync(cmd, { shell: true, cwd: ROOT, encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 })
  if (!allowFail && r.status !== 0) throw new Error(`${cmd}\n${r.stdout || ''}${r.stderr || ''}`)
  return { status: r.status ?? 1, out: `${r.stdout || ''}${r.stderr || ''}` }
}

function add(name, status, detail = '') {
  results.push({ name, status, detail })
  const icon = status === 'PASS' ? '✓' : status === 'WARN' ? '!' : '✗'
  console.log(`${icon} [${status}] ${name}${detail ? ` — ${detail}` : ''}`)
}

async function get(url) {
  try {
    const r = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(15000) })
    return { status: r.status, headers: r.headers, body: await r.text() }
  } catch (e) {
    return { status: 0, headers: new Headers(), body: '', error: String(e) }
  }
}

async function main() {
  console.log(`\n=== Gelstrix 质量门禁 · ${SITE} ===\n`)

  // 1. 静态质量
  try {
    run('npx tsc --noEmit')
    add('TypeScript 类型检查', 'PASS')
  } catch (e) {
    add('TypeScript 类型检查', 'FAIL', String(e).slice(0, 300))
  }

  try {
    const r = run('npx next lint')
    const clean = /No ESLint warnings or errors/.test(r.out)
    add('ESLint 静态检查', clean ? 'PASS' : 'WARN', clean ? '' : r.out.slice(0, 200))
  } catch (e) {
    add('ESLint 静态检查', 'FAIL', String(e).slice(0, 300))
  }

  try {
    const r = run('npm audit --omit=dev --json', { allowFail: true })
    const d = JSON.parse(r.out.slice(r.out.indexOf('{')))
    const v = d.metadata?.vulnerabilities || {}
    add('依赖安全审计', v.total ? 'WARN' : 'PASS',
      v.total ? `${v.total} 条（critical ${v.critical}, high ${v.high}）需规划大版本迁移` : '无告警')
  } catch {
    add('依赖安全审计', 'WARN', '无法解析 npm audit 输出')
  }

  // 2. 安全响应头
  const home = await get(`${SITE}/`)
  const requiredHeaders = [
    'content-security-policy', 'x-content-type-options', 'x-frame-options',
    'referrer-policy', 'permissions-policy', 'strict-transport-security',
  ]
  const missing = requiredHeaders.filter((h) => !home.headers.get(h))
  add('安全响应头', missing.length ? 'FAIL' : 'PASS',
    missing.length ? `缺少 ${missing.join(', ')}` : 'CSP + 5 项基线头齐全')

  // 3. 核心路由 & 品牌化 404
  const core = ['/', '/horoscope', '/pricing', '/reports', '/compatibility', '/faq',
    '/about', '/login', '/signup', '/forgot-password', '/reset-password', '/support',
    '/terms', '/privacy', '/refund', '/sitemap.xml', '/robots.txt', '/llms.txt']
  const badRoutes = []
  await Promise.all(core.map(async (p) => {
    const r = await get(`${SITE}${p}`)
    if (r.status !== 200) badRoutes.push(`${p}→${r.status}`)
  }))
  add('核心路由 200', badRoutes.length ? 'FAIL' : 'PASS', badRoutes.join(', ') || `${core.length} 个路由全部 200`)

  const nf = await get(`${SITE}/__gelstrix_audit_404__`)
  add('品牌化 404', nf.status === 404 && /could not be found|找不到了/.test(nf.body) ? 'PASS' : 'FAIL', `status=${nf.status}`)

  // 4. 图标与 OG
  const icons = ['/favicon.ico', '/icon.svg', '/apple-icon', '/opengraph-image']
  const badIcons = []
  await Promise.all(icons.map(async (p) => {
    const r = await get(`${SITE}${p}`)
    if (r.status !== 200) badIcons.push(`${p}→${r.status}`)
  }))
  add('站点图标与 OG 图', badIcons.length ? 'FAIL' : 'PASS', badIcons.join(', ') || '全部 200')

  // 5. SEO / GEO
  const hasCanonical = /<link rel="canonical"/.test(home.body)
  const hreflangCount = (home.body.match(/hreflang=/gi) || []).length
  const hasJsonLd = home.body.includes('application/ld+json')
  add('首页 canonical / hreflang / JSON-LD',
    hasCanonical && hreflangCount >= 10 && hasJsonLd ? 'PASS' : 'FAIL',
    `canonical=${hasCanonical}, hreflang=${hreflangCount}, jsonld=${hasJsonLd}`)

  const pricing = await get(`${SITE}/pricing`)
  const hasOffer = /"@type":"Product"/.test(pricing.body) && /"price":"9\.99"/.test(pricing.body)
  add('定价页 Product/Offer 结构化数据', hasOffer ? 'PASS' : 'FAIL')

  const sitemap = await get(`${SITE}/sitemap.xml`)
  const urlCount = (sitemap.body.match(/<loc>/g) || []).length
  add('Sitemap 规模', sitemap.status === 200 && urlCount > 0 && urlCount < 50000 ? 'PASS' : 'FAIL', `${urlCount} URLs`)

  // 6. 站内死链
  const seed = ['/', '/horoscope', '/pricing', '/reports', '/compatibility', '/faq', '/about', '/terms']
  const linkSet = new Set()
  for (const p of seed) {
    const r = await get(`${SITE}${p}`)
    for (const m of r.body.matchAll(/href="(\/[^"#?]*)"/g)) {
      const h = m[1]
      if (!h.startsWith('/_next') && !h.startsWith('/api') && !/\.(svg|png|ico|xml|txt)$/.test(h)) linkSet.add(h)
    }
  }
  const dead = []
  for (const h of [...linkSet].slice(0, 80)) {
    const r = await get(`${SITE}${h}`)
    if (r.status >= 400) dead.push(`${h}→${r.status}`)
  }
  add('站内死链检查', dead.length ? 'FAIL' : 'PASS', dead.join(', ') || `${linkSet.size} 条链接 0 死链`)

  // 7. 付费墙回归（防止 SSR/API 再次泄露付费正文）
  const horoscope = await get(`${SITE}/horoscope`)
  const paywallOk = horoscope.body.includes('paywall-blur') &&
    !horoscope.body.includes('ritualCard') && !horoscope.body.includes('luckySign')
  add('匿名运势付费墙不泄露付费内容', paywallOk ? 'PASS' : 'FAIL')

  const zhReport = await get(`${SITE}/zh/reports/natal-chart`)
  add('中文报告页 SEO 内容折叠', zhReport.body.includes('<details') ? 'PASS' : 'FAIL')

  // 7.1 客服渠道存在性：退款政策承诺「联系客服」，必须真的有入口（历史缺陷回归）
  const support = await get(`${SITE}/support`)
  const hasSupportForm = support.status === 200 && support.body.includes('support-message')
  add('站内客服渠道可用', hasSupportForm ? 'PASS' : 'FAIL', hasSupportForm ? '' : 'support 表单缺失')

  // 7.2 法律页不得出现空的 mailto:（SUPPORT_EMAIL 为空时的历史缺陷）
  const legal = await get(`${SITE}/refund`)
  const emptyMailto = /href="mailto:(\?|"|$)/.test(legal.body) || legal.body.includes('mailto:"')
  add('法律页无空邮箱链接', emptyMailto ? 'FAIL' : 'PASS')

  // 8. 漏斗报表
  const funnel = run('node scripts/funnel-report.mjs', { allowFail: true })
  add('漏斗埋点报表', funnel.status === 0 && /相对首访会话转化率/.test(funnel.out) ? 'PASS' : 'WARN')

  // 9. 可选：真实浏览器回归
  if (WITH_BROWSER) {
    const hasCli = spawnSync('which agent-browser', { shell: true }).status === 0
    if (!hasCli) {
      add('浏览器回归（热区/水合/控制台）', 'WARN', '未安装 agent-browser，跳过')
    } else {
      const pages = ['/', '/horoscope?sign=cancer', '/pricing', '/reports', '/reports/natal-chart', '/compatibility', '/faq']
      const js = `(() => { const els=[...document.querySelectorAll("a,button,input,select,summary")]; const small=els.filter(e=>{const r=e.getBoundingClientRect(), st=getComputedStyle(e); if(st.visibility==="hidden"||st.display==="none"||r.width===0||r.height===0) return false; if(String(e.className||"").includes("sr-only")) return false; return r.width<36||r.height<36;}).length; return JSON.stringify({small, hScroll: document.documentElement.scrollWidth > window.innerWidth + 1}); })()`
      let fails = 0
      for (const vp of ['1440 900', '390 844']) {
        run(`agent-browser --session audit set viewport ${vp}`, { allowFail: true })
        for (const p of pages) {
          run(`agent-browser --session audit open "${SITE}${p}"`, { allowFail: true })
          run('agent-browser --session audit wait 400', { allowFail: true })
          const ev = run(`agent-browser --session audit eval "${js}"`, { allowFail: true })
          const errs = run('agent-browser --session audit errors', { allowFail: true })
          const errCount = (errs.out.match(/✗/g) || []).length
          let small = 0
          let hScroll = false
          try {
            const parsed = JSON.parse(ev.out.trim().split('\n').pop() || '{}')
            small = parsed.small || 0
            hScroll = Boolean(parsed.hScroll)
          } catch { /* ignore */ }
          if (small > 0 || hScroll || errCount > 0) {
            fails += 1
            console.log(`   · ${vp} ${p}: small=${small} hScroll=${hScroll} errors=${errCount}`)
          }
          run('agent-browser --session audit errors --clear', { allowFail: true })
        }
      }
      add('浏览器回归（热区/水合/控制台）', fails ? 'FAIL' : 'PASS', fails ? `${fails} 组异常` : `${pages.length * 2} 组页面组合全部通过`)
    }
  }

  // 汇总
  const fail = results.filter((r) => r.status === 'FAIL')
  const warn = results.filter((r) => r.status === 'WARN')
  console.log(`\n=== 汇总：${results.length - fail.length - warn.length} PASS / ${warn.length} WARN / ${fail.length} FAIL ===\n`)
  try {
    writeFileSync('docs/audit-latest.json', JSON.stringify({
      site: SITE, at: new Date().toISOString(), results,
    }, null, 2))
  } catch { /* 写文件失败不影响门禁结论 */ }

  process.exit(fail.length ? 1 : 0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
