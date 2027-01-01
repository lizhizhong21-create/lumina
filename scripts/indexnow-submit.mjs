#!/usr/bin/env node
// IndexNow 即时收录：把 sitemap 里的 URL 批量推给 Bing / Yandex / Naver 等参与方。
// 不需要任何账号，只需根目录存在同名密钥文件（public/<key>.txt）。
//
// 用法：
//   node scripts/indexnow-submit.mjs              # 推全部 URL
//   node scripts/indexnow-submit.mjs --limit 100  # 只推前 100 个（试跑）
//
// 以后更新了内容（新页面、改了标题），重跑一次即可让搜索引擎立刻感知。
import fs from 'node:fs'
import path from 'node:path'

const KEY_FILE = 'public/876387d433436a74020d0570393f9a34.txt'
const HOST = 'gelstrix.com'
const SITEMAP = `https://${HOST}/sitemap.xml`
const ENDPOINT = 'https://api.indexnow.org/indexnow'
const BATCH = 5000 // 单次请求上限为 10000，留一半余量

const key = fs.readFileSync(path.resolve(KEY_FILE), 'utf8').trim()
const limitArg = process.argv.indexOf('--limit')
const limit = limitArg > -1 ? Number(process.argv[limitArg + 1]) : Infinity

async function main() {
  const res = await fetch(SITEMAP)
  if (!res.ok) throw new Error(`sitemap 拉取失败：HTTP ${res.status}`)
  const xml = await res.text()
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim())
  if (!urls.length) throw new Error('sitemap 里没有解析到 URL')

  const targets = urls.slice(0, limit)
  console.log(`sitemap 共 ${urls.length} 个 URL，本次提交 ${targets.length} 个`)

  let ok = 0
  for (let i = 0; i < targets.length; i += BATCH) {
    const batch = targets.slice(i, i + BATCH)
    const r = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: HOST,
        key,
        keyLocation: `https://${HOST}/${path.basename(KEY_FILE)}`,
        urlList: batch,
      }),
    })
    // 200 = 已接收；202 = 已接受待处理；两者都算成功
    if (r.status === 200 || r.status === 202) {
      ok += batch.length
      console.log(`  ✓ 第 ${Math.floor(i / BATCH) + 1} 批（${batch.length} 个）→ HTTP ${r.status}`)
    } else {
      const body = await r.text().catch(() => '')
      console.error(`  ✗ 第 ${Math.floor(i / BATCH) + 1} 批失败 → HTTP ${r.status} ${body.slice(0, 200)}`)
      process.exitCode = 1
    }
  }

  console.log(`\n完成：${ok}/${targets.length} 个 URL 已推送给 IndexNow 参与方（Bing / Yandex / Naver 等）`)
}

main().catch((e) => {
  console.error(e.message || e)
  process.exit(1)
})
