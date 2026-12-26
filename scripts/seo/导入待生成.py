#!/usr/bin/env python3
"""把 docs/SEO待导入.json 中离线生成好的页面一次性导入 Supabase seo_pages 表。
建好 0010_seo_pages.sql 后运行：python3 scripts/seo/导入待生成.py
导入成功后清空待导入文件，避免下次重复生成。
"""
import json
import os
import sys
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
env = {}
for line in open(os.path.join(ROOT, '.env.local'), encoding='utf-8'):
    line = line.strip()
    if line and not line.startswith('#') and '=' in line:
        k, v = line.split('=', 1)
        env[k.strip()] = v.strip()

saved = os.path.join(ROOT, 'docs', 'SEO待导入.json')
if not os.path.exists(saved):
    print('没有待导入文件')
    sys.exit(0)

rows = json.load(open(saved, encoding='utf-8'))
url = env.get('NEXT_PUBLIC_SUPABASE_URL', '').rstrip('/')
key = env.get('SUPABASE_SERVICE_ROLE_KEY', '')
if not url or not key:
    raise SystemExit('缺少 Supabase 环境变量')

req = urllib.request.Request(
    url + '/rest/v1/seo_pages?on_conflict=locale,slug',
    data=json.dumps(rows, ensure_ascii=False).encode(),
    headers={
        'apikey': key,
        'Authorization': f'Bearer {key}',
        'Content-Type': 'application/json',
        'Prefer': 'resolution=merge-duplicates,return=minimal',
    },
    method='POST',
)
with urllib.request.urlopen(req, timeout=60) as r:
    print(f'导入成功：{len(rows)} 页（HTTP {r.status}）')

# 验证数据库行数
q = urllib.request.Request(
    url + '/rest/v1/seo_pages?select=locale,slug&limit=5000',
    headers={'apikey': key, 'Authorization': f'Bearer {key}'},
)
with urllib.request.urlopen(q, timeout=30) as r:
    print('数据库总页数：', len(json.loads(r.read().decode())))

# 清空待导入文件
os.remove(saved)
