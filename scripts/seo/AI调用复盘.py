#!/usr/bin/env python3
"""AI 调用复盘：读 ai_call_logs 表，按 prompt 版本统计成功率/耗时/错误，
为自有调用逻辑的持续迭代提供数据依据。输出 docs/AI调用复盘.md。
"""
import json
import os
import re
import urllib.request
from collections import Counter, defaultdict
from datetime import datetime, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
env = {}
for line in open(os.path.join(ROOT, '.env.local'), encoding='utf-8'):
    line = line.strip()
    if line and not line.startswith('#') and '=' in line:
        k, v = line.split('=', 1)
        env[k.strip()] = v.strip()

url = env.get('NEXT_PUBLIC_SUPABASE_URL', '').rstrip('/')
key = env.get('SUPABASE_SERVICE_ROLE_KEY', '')
if not url or not key:
    raise SystemExit('缺少 Supabase 环境变量')

try:
    req = urllib.request.Request(
        url + '/rest/v1/ai_call_logs?select=purpose,prompt_version,model,success,latency_ms,error,created_at&limit=5000',
        headers={'apikey': key, 'Authorization': f'Bearer {key}'},
    )
    rows = json.loads(urllib.request.urlopen(req, timeout=25).read().decode())
except Exception as e:
    print('读取 ai_call_logs 失败（表可能尚未创建）:', e)
    raise SystemExit(0)

groups = defaultdict(list)
for r in rows:
    groups[(r['purpose'], r['prompt_version'])].append(r)

lines = [
    '# Gelstrix AI 调用复盘',
    '',
    f'生成时间：{datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")}',
    f'记录总数：{len(rows)}',
    '',
    '## 按用途 / Prompt 版本统计',
    '| 用途 | 版本 | 调用 | 成功 | 成功率 | 平均耗时 | 主要错误 |',
    '|---|---|---:|---:|---:|---:|---|',
]
for (purpose, version), items in sorted(groups.items()):
    ok = sum(1 for x in items if x['success'])
    lat = [x['latency_ms'] for x in items if x.get('latency_ms')]
    avg = int(sum(lat) / len(lat)) if lat else 0
    errs = Counter((x.get('error') or '')[:60] for x in items if not x['success'])
    top_err = errs.most_common(1)[0][0] if errs else '—'
    lines.append(f'| {purpose} | {version} | {len(items)} | {ok} | {ok/len(items)*100:.0f}% | {avg}ms | {top_err} |')

lines += ['', '## 迭代建议']
if not rows:
    lines.append('- 暂无调用记录。建好 `ai_call_logs` 表并恢复 AI 额度后，此处将自动沉淀版本效果数据。')
else:
    low = [(k, sum(1 for x in v if x['success']) / len(v)) for k, v in groups.items()]
    low.sort(key=lambda x: x[1])
    if low and low[0][1] < 0.8:
        lines.append(f'- 版本 `{low[0][0][0]} / {low[0][0][1]}` 成功率仅 {low[0][1]*100:.0f}%，优先检查 prompt 长度、max_tokens 与网关额度。')
    lines.append('- 新 prompt 上线时递增 `PROMPT_VERSION`，对比两版成功率与耗时再决定是否全量切换。')
    lines.append('- 个性化内容优先对照不同 `tone`（aspect-element）的互动与留存，再调整 focusOrder 权重。')
lines.append('')

out = os.path.join(ROOT, 'docs', 'AI调用复盘.md')
with open(out, 'w', encoding='utf-8') as f:
    f.write('\n'.join(lines))
print('复盘已生成：', out, '| 记录', len(rows))
