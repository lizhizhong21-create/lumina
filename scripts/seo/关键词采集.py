#!/usr/bin/env python3
"""
多国家/多语言真实长尾关键词采集器。
数据源：Google Autocomplete（公开接口，反映真实用户搜索输入），按 hl/gl 模拟目标国家。
输出：docs/SEO关键词库.json（含关键词、语言、国家、意图、来源种子、采集时间）。

用法：
  python3 scripts/seo/关键词采集.py
  python3 scripts/seo/关键词采集.py --output /tmp/keywords.json
"""
import argparse
import json
import re
import time
import urllib.parse
import urllib.request
from collections import defaultdict
from datetime import datetime, timezone

# 分国家/语言种子词：按购买力、语言覆盖与站点现有 32 语言能力挑选
MARKETS = [
    # Tier 1 英语主力（高购买力、高 CPC）
    {'code': 'US', 'hl': 'en', 'gl': 'us', 'tier': 1, 'seeds': [
        'daily horoscope', 'tarot card meanings', 'love horoscope today',
        'zodiac compatibility', 'birth chart calculator', 'free tarot reading',
        'zodiac signs dates', 'what does my birth chart say',
    ]},
    {'code': 'GB', 'hl': 'en', 'gl': 'gb', 'tier': 1, 'seeds': [
        'horoscope today', 'tarot card meaning', 'star sign compatibility',
        'monthly horoscope', 'tarot spread',
    ]},
    {'code': 'CA', 'hl': 'en', 'gl': 'ca', 'tier': 1, 'seeds': [
        'daily horoscope today', 'tarot reading online', 'zodiac sign dates',
    ]},
    {'code': 'AU', 'hl': 'en', 'gl': 'au', 'tier': 1, 'seeds': [
        'horoscope today', 'tarot card meanings', 'love compatibility astrology',
    ]},
    # Tier 2 欧洲主力（本地语言竞争低于英语、转化好）
    {'code': 'DE', 'hl': 'de', 'gl': 'de', 'tier': 2, 'seeds': [
        'Tageshoroskop', 'Tarot Karten Bedeutung', 'Sternzeichen Kompatibilität',
        'Geburtshoroskop berechnen', 'Liebe Horoskop heute',
    ]},
    {'code': 'FR', 'hl': 'fr', 'gl': 'fr', 'tier': 2, 'seeds': [
        'horoscope du jour', 'signification cartes tarot', 'compatibilité astrologique',
        'thème natal', 'horoscope amour',
    ]},
    {'code': 'ES', 'hl': 'es', 'gl': 'es', 'tier': 2, 'seeds': [
        'horóscopo de hoy', 'significado cartas del tarot', 'compatibilidad signos zodiacales',
        'carta natal', 'horóscopo del amor',
    ]},
    {'code': 'BR', 'hl': 'pt', 'gl': 'br', 'tier': 2, 'seeds': [
        'horóscopo de hoje', 'significado das cartas de tarot', 'compatibilidade de signos',
        'mapa natal', 'horóscopo do amor',
    ]},
    {'code': 'IT', 'hl': 'it', 'gl': 'it', 'tier': 2, 'seeds': [
        'oroscopo di oggi', 'significato carte tarocchi', 'compatibilità segni zodiacali',
    ]},
    # Tier 3 亚洲高增长（站点已有 32 语言，竞争相对低）
    {'code': 'ID', 'hl': 'id', 'gl': 'id', 'tier': 3, 'seeds': [
        'ramalan zodiak hari ini', 'arti kartu tarot', 'kecocokan zodiak',
    ]},
    {'code': 'MY', 'hl': 'ms', 'gl': 'my', 'tier': 3, 'seeds': [
        'horoskop harian', 'makna kad tarot', 'keserasian zodiak',
    ]},
    {'code': 'SG', 'hl': 'zh-CN', 'gl': 'sg', 'tier': 3, 'seeds': [
        '今日星座运势', '塔罗牌含义', '星座配对', '上升星座是什么意思',
    ]},
    {'code': 'JP', 'hl': 'ja', 'gl': 'jp', 'tier': 3, 'seeds': [
        '今日の星座占い', 'タロットカード 意味', '星座 相性',
    ]},
    {'code': 'PH', 'hl': 'en', 'gl': 'ph', 'tier': 3, 'seeds': [
        'daily horoscope', 'tarot card meanings', 'zodiac compatibility',
    ]},
    # Tier 4 中东/拉美/印度（长尾红利）
    {'code': 'MX', 'hl': 'es', 'gl': 'mx', 'tier': 4, 'seeds': [
        'horóscopo de hoy', 'tarot significado', 'compatibilidad de signos',
    ]},
    {'code': 'IN', 'hl': 'en', 'gl': 'in', 'tier': 4, 'seeds': [
        'daily horoscope', 'tarot card meanings', 'zodiac compatibility',
    ]},
]

# 意图分类（按多语言关键词模式）
INTENT_RULES = [
    ('transactional', r'\b(free|reading online|calculator|calculate|berechnen|gratis|online|tirage|consulter|今日の|占い|horóscopo de hoy|horoscope du jour|Tageshoroskop|ramalan zodiak hari ini|horoskop harian)\b'),
    ('commercial', r'\b(best|top|vs|versus|alternative|review|app|site|website|price|kosten|preis)\b'),
    ('informational', r'\b(meaning|meanings|what|how|why|significance|guide|spread|bedeutung|signification|significado|significado|arti|makna|意味|含义|是什么意思|是什么|compatib|kompatib|compatibil|keserasian|kecocokan|相性|配对|compatibility)\b'),
]


# 补充高价值结构化长尾种子：22 张大阿卡纳牌含义 + 星座配对矩阵 + 本命盘
EXTRA_SEEDS = {
    'en': ['tarot the fool meaning', 'aries taurus compatibility', 'birth chart calculator free'],
    'de': ['tarot karten bedeutung narr', 'sternzeichen kompatibilität widder stier'],
    'fr': ['signification tarot le mat', 'compatibilité astrologique bélier taureau'],
    'es': ['significado tarot el loco', 'compatibilidad signos aries tauro'],
    'pt': ['significado tarot o louco', 'compatibilidade signos áries touro'],
    'id': ['arti kartu tarot the fool', 'kecocokan zodiak aries taurus'],
    'ms': ['makna kad tarot the fool', 'keserasian zodiak aries'],
    'zh-CN': ['塔罗牌 愚者 含义', '白羊座 金牛座 配对'],
    'ja': ['タロットカード 意味 愚者', '星座 相性 牡羊座 牡牛座'],
    'it': ['significato tarocchi il matto', 'compatibilità segni ariete toro'],
}

# 个性化维度词：与站内「太阳/月亮/上升 + 当日过境」个人星盘引擎联动，
# 把用户最关心的个人化问题转成可被搜索承接的长尾内容
PERSONALIZATION_SEEDS = {
    'en': ['love horoscope today aries', 'sun moon rising sign meaning', 'aries moon sign', 'aries rising sign'],
    'de': ['tageshoroskop liebe widder', 'sonne mond ascendens bedeutung'],
    'fr': ['horoscope amour bélier aujourd hui', 'signification soleil lune ascendant'],
    'es': ['horóscopo de hoy aries amor', 'significado sol luna ascendente'],
    'pt': ['horóscopo de hoje áries amor', 'sol lua ascendente significado'],
    'id': ['ramalan zodiak aries hari ini cinta', 'arti matahari bulan ascendant'],
    'zh-CN': ['白羊座今日爱情运势', '太阳月亮上升星座是什么意思'],
    'ja': ['牡羊座 今日の恋愛運', '太陽 月 上昇星座 意味'],
}


def classify(keyword: str) -> str:
    k = keyword.lower()
    for intent, pattern in INTENT_RULES:
        if re.search(pattern, k, re.I):
            return intent
    return 'informational'


def autocomplete(query: str, hl: str, gl: str) -> list[str]:
    url = 'https://suggestqueries.google.com/complete/search?' + urllib.parse.urlencode({
        'client': 'firefox', 'hl': hl, 'gl': gl, 'q': query,
    })
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=12) as r:
                data = json.loads(r.read().decode('utf-8'))
                return data[1] if isinstance(data, list) and len(data) > 1 else []
        except Exception:
            if attempt == 2:
                return []
            time.sleep(0.6)
    return []


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--output', default='docs/SEO关键词库.json')
    args = parser.parse_args()

    collected = {}
    for m in MARKETS:
        seeds = list(m['seeds']) + EXTRA_SEEDS.get(m['hl'], []) + PERSONALIZATION_SEEDS.get(m['hl'], [])
        for seed in seeds:
            # 英语加提问/商业前缀扩大长尾；非英语只查原词（避免重复请求）
            prefixes = ('', 'what is ', 'best ') if m['hl'].startswith('en') else ('',)
            for prefix in prefixes:
                q = prefix + seed if m['hl'].startswith('en') else seed
                for kw in autocomplete(q, m['hl'], m['gl']):
                    kw = kw.strip()
                    if len(kw) < 5 or len(kw) > 100:
                        continue
                    key = (m['hl'], kw.lower())
                    if key not in collected:
                        collected[key] = {
                            'keyword': kw,
                            'locale': m['hl'].split('-')[0],
                            'country': m['code'],
                            'tier': m['tier'],
                            'intent': classify(kw),
                            'seed': seed,
                        }
            time.sleep(0.12)  # 温和限速，避免被限流

    rows = sorted(collected.values(), key=lambda x: (x['tier'], x['country'], x['keyword']))
    out = {
        'generated_at': datetime.now(timezone.utc).isoformat(),
        'source': 'Google Autocomplete (hl/gl 按目标国家)',
        'total': len(rows),
        'by_country': dict(sorted((c, sum(1 for r in rows if r['country'] == c))
                                  for c in {r['country'] for r in rows})),
        'keywords': rows,
    }
    with open(args.output, 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, indent=2)
    print(f"采集完成：{len(rows)} 个真实长尾词 → {args.output}")
    print('国家分布：', out['by_country'])


if __name__ == '__main__':
    main()
