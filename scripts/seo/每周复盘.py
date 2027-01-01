#!/usr/bin/env python3
"""SEO 周报复盘（SEO 技能闭环）：
读 visits + seo_pages + 关键词库 + 线上 sitemap/llms.txt，输出 docs/SEO周报.md：
1) 流量与来源；2) 关键词覆盖率与未覆盖词族；3) 页面级技术抽检（H1/标题/JSON-LD）；
4) 收录同步检查（sitemap/llms.txt）；5) 下轮国家/语言/主题优先级。
"""
import concurrent.futures
import html
import json
import os
import re
import urllib.request
from collections import Counter
from datetime import datetime, timedelta, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
env = {}
for line in open(os.path.join(ROOT, '.env.local'), encoding='utf-8'):
    line = line.strip()
    if line and not line.startswith('#') and '=' in line:
        k, v = line.split('=', 1)
        env[k.strip()] = v.strip()

URL = env.get('NEXT_PUBLIC_SUPABASE_URL', '').rstrip('/')
KEY = env.get('SUPABASE_SERVICE_ROLE_KEY', '')
SITE = 'https://gelstrix.com'
LOCALES = {
    'en', 'zh', 'id', 'ms', 'ar', 'sw', 'th', 'vi', 'fil', 'km', 'my', 'fa', 'he', 'ur',
    'am', 'ha', 'yo', 'zu', 'af', 'fr', 'es', 'pt', 'hi', 'bn', 'ta', 'ja', 'ko', 'de',
    'ru', 'tr', 'it', 'nl',
}


def get(path):
    req = urllib.request.Request(
        URL + '/rest/v1/' + path,
        headers={'apikey': KEY, 'Authorization': f'Bearer {KEY}'},
    )
    try:
        return json.loads(urllib.request.urlopen(req, timeout=30).read().decode())
    except Exception:
        return []


def webget(path, timeout=15):
    try:
        req = urllib.request.Request(SITE + path, headers={'User-Agent': 'GelstrixSeoAudit/1.0'})
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, r.read().decode('utf-8', 'replace')
    except Exception as e:
        return 0, str(e)


def static_guide_keys():
    """读取随代码上线的静态指南页（含新兴市场精选页），与 seo_pages 合并统计真实覆盖量。"""
    keys = set()
    for fn in ('lib/content/seo-guides.ts', 'lib/content/emerging-guides.ts'):
        p = os.path.join(ROOT, fn)
        if not os.path.exists(p):
            continue
        s = open(p, encoding='utf-8').read()
        for m in re.finditer(r'"slug"\s*:\s*"([^"]+)"[^\n]*\n\s*"locale"\s*:\s*"([^"]+)"', s):
            keys.add((m.group(2), m.group(1)))
        for m in re.finditer(r"slug:\s*'([^']+)',\s*locale:\s*'([^']+)'", s):
            keys.add((m.group(2), m.group(1)))
    return keys


def norm_guide_path(p):
    """把 /en/guide/x 与 /guide/x 统一成 /{locale}/guide/x，便于访问与页面匹配。"""
    p = (p or '').split('?')[0].rstrip('/')
    if '/guide/' not in p:
        return ''
    tail = p.split('/guide/', 1)[1]
    first = p.split('/')[1]
    loc = first if first in LOCALES else 'en'
    return f'/{loc}/guide/{tail}'


since = (datetime.now(timezone.utc) - timedelta(days=7)).strftime('%Y-%m-%dT%H:%M:%SZ')
visits = get(f'visits?select=created_at,country_code,path,referrer_host,device,is_bot,visitor_hash&created_at=gte.{since}')
humans = [v for v in visits if not v['is_bot']]
guides = get('seo_pages?select=slug,locale,country,primary_keyword,created_at&limit=5000')
static_keys = static_guide_keys()
dynamic_keys = {(g['locale'], g['slug']) for g in guides}
all_guide_keys = static_keys | dynamic_keys
kw = json.load(open(os.path.join(ROOT, 'docs', 'SEO关键词库.json'), encoding='utf-8')) if os.path.exists(
    os.path.join(ROOT, 'docs', 'SEO关键词库.json')) else {'total': 0, 'keywords': []}

guide_hits = Counter(norm_guide_path(v['path']) for v in humans if '/guide/' in (v['path'] or ''))
country_counter = Counter(v['country_code'] or '??' for v in humans)

lines = [
    '# Gelstrix SEO 周报',
    '',
    f'生成时间：{datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")}',
    f'统计窗口：最近 7 天（{since} 起）',
    '',
    '## 流量总览',
    f'- 总记录：{len(visits)}；真人：{len(humans)}；bot：{len(visits) - len(humans)}',
    f'- 独立访客（真人去重）：{len(set(v["visitor_hash"] for v in humans if v["visitor_hash"]))}',
    f'- 指南页覆盖：{len(all_guide_keys)} 页（动态 {len(dynamic_keys)} + 静态 {len(static_keys)}，去重合并）；指南页带来的真人访问：{sum(guide_hits.values())}',
    f'- 关键词库：{kw["total"]} 个实采长尾词，覆盖 {len(set(k["country"] for k in kw["keywords"]))} 个国家 / {len(set(k["locale"] for k in kw["keywords"]))} 种语言',
    '',
    '## 国家分布（真人）',
    '| 国家 | 访问数 | 独立访客 |',
    '|---|---:|---:|',
]
for c, n in country_counter.most_common(15):
    uv = len(set(v['visitor_hash'] for v in humans if (v['country_code'] or '??') == c and v['visitor_hash']))
    lines.append(f'| {c} | {n} | {uv} |')

lines += ['', '## 来源分布（真人）']
for h, n in Counter(v['referrer_host'] or '(direct)' for v in humans).most_common(10):
    lines.append(f'- {h}: {n}')

lines += ['', '## 访问最多的页面（真人）']
for p, n in Counter(v['path'] for v in humans).most_common(15):
    lines.append(f'- {n:3d}  {p}')

# 关键词覆盖：按语言统计词库 vs 已上线指南页，找出高词量低覆盖语言
kw_by_loc = Counter(k['locale'] for k in kw['keywords'])
guide_by_loc = Counter(loc for loc, _ in all_guide_keys)
lines += ['', '## 关键词覆盖缺口（按语言）', '| 语言 | 实采词 | 已上线指南 | 覆盖率 | 下轮建议 |', '|---|---:|---:|---:|---|']
gaps = []
for loc, total in kw_by_loc.most_common():
    have = guide_by_loc.get(loc, 0)
    rate = min(100, round(have / max(1, total / 8) * 100))
    gaps.append((rate, total, have, loc))
for rate, total, have, loc in sorted(gaps)[:12]:
    lines.append(f'| {loc} | {total} | {have} | {rate}% | {"优先补页" if rate < 40 else "维持扩量"} |')

recent = sorted(guides, key=lambda g: g.get('created_at') or '', reverse=True)[:20]
lines += ['', '## 指南页表现（最近写入 20 页）']
for g in recent:
    p = f'/{g["locale"]}/guide/{g["slug"]}'
    lines.append(f'- {guide_hits.get(p, 0):3d} 次 | {p} | {g.get("primary_keyword") or ""}')

# 收录同步检查
status_sm, sitemap = webget('/sitemap.xml', timeout=35)
status_ll, llms = webget('/llms.txt', timeout=20)
sitemap_urls = set(re.findall(r'<loc>(.*?)</loc>', sitemap)) if status_sm == 200 else set()
lines += ['', '## 收录同步检查',
          f'- sitemap.xml：HTTP {status_sm}，{len(sitemap_urls)} URL，含 ?month= 查询参数 URL {sum(1 for u in sitemap_urls if "?month=" in u)} 条',
          f'- llms.txt：HTTP {status_ll}，{len(llms.splitlines())} 行，含 Key facts：{"Key facts" in llms}']
missing = [f'/{g["locale"]}/guide/{g["slug"]}' for g in recent if SITE + f'/{g["locale"]}/guide/{g["slug"]}' not in sitemap_urls]
lines.append(f'- 最近指南页未进入 sitemap：{len(missing)} 页' + (f'（{", ".join(missing[:5])}）' if missing else ''))
missing_all = [f'/{loc}/guide/{slug}' for loc, slug in sorted(all_guide_keys) if SITE + f'/{loc}/guide/{slug}' not in sitemap_urls]
lines.append(f'- 全站指南页未进入 sitemap：{len(missing_all)} 页' + (f'（{", ".join(missing_all[:5])}）' if missing_all else ''))


def audit_page(path):
    st, body = webget(path, timeout=15)
    if st != 200:
        return path, f'HTTP {st}'
    title = html.unescape((re.search(r'<title[^>]*>(.*?)</title>', body, re.S) or [None, ''])[1]).strip()
    desc = html.unescape((re.search(r'<meta[^>]*name="description"[^>]*content="([^"]*)"', body) or [None, ''])[1])
    h1 = len(re.findall(r'<h1[^>]*>', body))
    ld_scripts = len(re.findall(r'<script type="application/ld\+json"', body))
    bad = []
    if h1 != 1:
        bad.append(f'H1={h1}')
    if ld_scripts < 2:
        bad.append(f'JSON-LD script={ld_scripts}')
    if not (30 <= len(title) <= 65):
        bad.append(f'title={len(title)}')
    if not (100 <= len(desc) <= 175):
        bad.append(f'desc={len(desc)}')
    return path, ', '.join(bad) if bad else 'OK'


sample = [f'/{g["locale"]}/guide/{g["slug"]}' for g in recent[:6]]
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:
    checked = list(ex.map(audit_page, sample))
issues = [(p, msg) for p, msg in checked if msg != 'OK']
lines += ['', '## 页面级技术抽检（最近 6 篇指南）']
for p, msg in checked:
    lines.append(f'- {msg:32s} | {p}')

lines += ['', '## 下轮建议']
top_countries = [c for c, _ in country_counter.most_common(3)]
lines.append(f'- 流量靠前国家：{", ".join(top_countries) or "暂无"}；下一批内容优先覆盖这些国家的本地语言词。')
worst = sorted(gaps)[:3]
if worst:
    lines.append('- 关键词缺口最大的语言：' + ', '.join(f'{loc}({total}词/{have}页)' for _, total, have, loc in worst) + '；下一轮自动增长给这些语言提高配额。')
if issues:
    lines.append(f'- 技术抽检发现 {len(issues)} 处异常，优先修复后再扩量。')
lines.append('- 若 direct 占比 >90%，说明自然搜索尚未起量：持续扩充长尾矩阵、保持主题中心页内链、在 Google Search Console 提交 sitemap。')
lines.append('')

out = os.path.join(ROOT, 'docs', 'SEO周报.md')
with open(out, 'w', encoding='utf-8') as f:
    f.write('\n'.join(lines))
print('周报已生成：', out)
print(f'真人 {len(humans)} / 总 {len(visits)} / 指南页 {len(all_guide_keys)}（动态 {len(dynamic_keys)} + 静态 {len(static_keys)}） / 技术异常 {len(issues)}')
