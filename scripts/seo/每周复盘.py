#!/usr/bin/env python3
"""SEO 周报复盘：读 visits + seo_pages + 关键词库，输出 docs/SEO周报.md。
用于「采集 → 生成 → 监控 → 迭代」闭环的反馈环节，可每周定时运行。
"""
import json
import os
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


def get(path):
    req = urllib.request.Request(
        URL + '/rest/v1/' + path,
        headers={'apikey': KEY, 'Authorization': f'Bearer {KEY}'},
    )
    try:
        return json.loads(urllib.request.urlopen(req, timeout=30).read().decode())
    except Exception:
        return []


since = (datetime.now(timezone.utc) - timedelta(days=7)).strftime('%Y-%m-%dT%H:%M:%SZ')
visits = get(f'visits?select=created_at,country_code,path,referrer_host,device,is_bot,visitor_hash&created_at=gte.{since}')
humans = [v for v in visits if not v['is_bot']]
guides = get('seo_pages?select=slug,locale,country,primary_keyword,created_at&limit=5000')
kw = json.load(open(os.path.join(ROOT, 'docs', 'SEO关键词库.json'), encoding='utf-8')) if os.path.exists(
    os.path.join(ROOT, 'docs', 'SEO关键词库.json')) else {'total': 0, 'keywords': []}

guide_paths = Counter('/' + (g['locale'] + '/' if g['locale'] != 'en' else '') + 'guide/' + g['slug'] for g in guides)
guide_hits = Counter(v['path'] for v in humans if '/guide/' in v['path'])

lines = [
    '# Gelstrix SEO 周报',
    '',
    f'生成时间：{datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")}',
    f'统计窗口：最近 7 天（{since} 起）',
    '',
    '## 流量总览',
    f'- 总记录：{len(visits)}；真人：{len(humans)}；bot：{len(visits) - len(humans)}',
    f'- 独立访客（真人去重）：{len(set(v["visitor_hash"] for v in humans if v["visitor_hash"]))}',
    f'- 指南页覆盖：{len(guides)} 页；指南页带来的真人访问：{sum(guide_hits.values())}',
    f'- 关键词库：{kw["total"]} 个实采长尾词',
    '',
    '## 国家分布（真人）',
    '| 国家 | 访问数 | 独立访客 |',
    '|---|---:|---:|',
]
for c, n in Counter(v['country_code'] or '??' for v in humans).most_common(15):
    uv = len(set(v['visitor_hash'] for v in humans if (v['country_code'] or '??') == c and v['visitor_hash']))
    lines.append(f'| {c} | {n} | {uv} |')

lines += ['', '## 来源分布（真人）']
for h, n in Counter(v['referrer_host'] or '(direct)' for v in humans).most_common(10):
    lines.append(f'- {h}: {n}')

lines += ['', '## 访问最多的页面（真人）']
for p, n in Counter(v['path'] for v in humans).most_common(15):
    lines.append(f'- {n:3d}  {p}')

lines += ['', '## 指南页表现']
if guides:
    lines.append('| 页面 | 语言 | 主关键词 | 访问 |')
    lines.append('|---|---|---|---:|')
    for g in guides:
        p = '/' + (g['locale'] + '/' if g['locale'] != 'en' else '') + 'guide/' + g['slug']
        lines.append(f"| {p} | {g['locale']} | {g['primary_keyword']} | {guide_hits.get(p, 0)} |")
else:
    lines.append('- 暂无指南页（先运行 导入待生成.py）')

lines += ['', '## 下轮建议']
top_countries = [c for c, _ in Counter(v['country_code'] or '??' for v in humans).most_common(3)]
lines.append(f'- 流量靠前国家：{", ".join(top_countries) or "暂无"}；下一批内容优先覆盖这些国家的本地语言词。')
lines.append('- 若指南页零访问，检查 Google Search Console 收录情况，并先在社区/社媒做冷启动导流。')
lines.append('- 若 direct 占比仍 >90%，说明自然搜索尚未起量，需持续扩充长尾矩阵 + 提交 sitemap。')
lines.append('')

out = os.path.join(ROOT, 'docs', 'SEO周报.md')
with open(out, 'w', encoding='utf-8') as f:
    f.write('\n'.join(lines))
print('周报已生成：', out)
print(f'真人 {len(humans)} / 总 {len(visits)} / 指南页 {len(guides)}')
