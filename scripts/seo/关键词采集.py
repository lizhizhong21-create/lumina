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
from concurrent.futures import ThreadPoolExecutor, as_completed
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
    # Tier 3/4 新兴市场重点：AI 普及率低、英语非母语、移动端为主、竞争远低于欧美
    {'code': 'IN', 'hl': 'hi', 'gl': 'in', 'tier': 3, 'seeds': [
        'आज का राशिफल', 'जन्म कुंडली', 'सूर्य चंद्र लग्न', 'टैरॉट कार्ड अर्थ', 'राशि मिलान',
    ]},
    {'code': 'BD', 'hl': 'bn', 'gl': 'bd', 'tier': 3, 'seeds': [
        'আজকের রাশিফল', 'জন্ম চার্ট', 'রাশি মিলন', 'ট্যারট কার্ডের অর্থ',
    ]},
    {'code': 'PK', 'hl': 'ur', 'gl': 'pk', 'tier': 3, 'seeds': [
        'آج کا ہوروسکوپ', 'پیدائش چارٹ', 'برجوں کی مطابقت', 'ٹیراٹ کارڈ',
    ]},
    {'code': 'PH', 'hl': 'fil', 'gl': 'ph', 'tier': 3, 'seeds': [
        'horoscope ngayon', 'kahulugan ng tarot cards', 'pagkakatugma ng zodiac', 'birth chart',
    ]},
    {'code': 'VN', 'hl': 'vi', 'gl': 'vn', 'tier': 3, 'seeds': [
        'tử vi hôm nay', 'ý nghĩa bài tarot', 'cung hoàng đạo hợp nhau', 'bản đồ sao',
    ]},
    {'code': 'TH', 'hl': 'th', 'gl': 'th', 'tier': 3, 'seeds': [
        'horoscope วันนี้', 'ความหมายไพ่ทาโรต์', 'ราศีเข้ากันได้', 'ดวงชะตา',
    ]},
    {'code': 'NG', 'hl': 'en', 'gl': 'ng', 'tier': 3, 'seeds': [
        'daily horoscope', 'love horoscope today', 'tarot card meanings', 'zodiac compatibility',
    ]},
    {'code': 'KE', 'hl': 'sw', 'gl': 'ke', 'tier': 3, 'seeds': [
        'horoskopi ya leo', 'maana ya chati ya kuzaliwa', 'upatanishi wa zodiaki', 'maana ya tarot',
    ]},
    {'code': 'TZ', 'hl': 'sw', 'gl': 'tz', 'tier': 4, 'seeds': [
        'horoskopi ya leo', 'ishara za zodiaki', 'tarot',
    ]},
    {'code': 'GH', 'hl': 'en', 'gl': 'gh', 'tier': 4, 'seeds': [
        'daily horoscope', 'tarot card meanings', 'love horoscope',
    ]},
    {'code': 'ZA', 'hl': 'en', 'gl': 'za', 'tier': 4, 'seeds': [
        'daily horoscope', 'star sign compatibility', 'tarot card meanings',
    ]},
    {'code': 'EG', 'hl': 'ar', 'gl': 'eg', 'tier': 3, 'seeds': [
        'horoscope اليوم', 'تفسير بطاقات التاروت', 'توافق الأبراج', 'خريطة الميلاد',
    ]},
    {'code': 'SA', 'hl': 'ar', 'gl': 'sa', 'tier': 4, 'seeds': [
        'horoscope اليوم', 'توافق الأبراج', 'تاروت',
    ]},
    {'code': 'TR', 'hl': 'tr', 'gl': 'tr', 'tier': 4, 'seeds': [
        'bugün burç yorumu', 'tarot kartları anlamları', 'burç uyumu', 'doğum haritası',
    ]},
    {'code': 'MM', 'hl': 'my', 'gl': 'mm', 'tier': 4, 'seeds': [
        'နေ့စဉ် နက္ခတ်ဗေဒင်', 'ဇာတာ', 'tarot',
    ]},
    {'code': 'KH', 'hl': 'km', 'gl': 'kh', 'tier': 4, 'seeds': [
        'ទស្សន៍ទាយប្រចាំថ្ងៃ', 'តារាសាស្ត្រ', 'tarot',
    ]},
    {'code': 'CO', 'hl': 'es', 'gl': 'co', 'tier': 4, 'seeds': [
        'horóscopo de hoy', 'compatibilidad de signos', 'tarot significado',
    ]},
    {'code': 'AR', 'hl': 'es', 'gl': 'ar', 'tier': 4, 'seeds': [
        'horóscopo de hoy', 'carta natal', 'tarot significado',
    ]},
]

# Google Autocomplete 对部分新兴市场语言没有原生建议词库（hl=ur / hl=sw 几乎恒为空），
# 但当地用户真实输入的「拉丁转写」与「本语 + 英语混合」词在 hl=ur/en + gl=pk/ke/tz 下能采到。
# 这组补充查询专门补齐乌尔都语（巴基斯坦）与斯瓦希里语（肯尼亚/坦桑尼亚）的真实长尾词。
NATIVE_MARKET_FALLBACKS = [
    {'code': 'PK', 'hl': 'ur', 'gl': 'pk', 'locale': 'ur', 'tier': 3, 'seeds': [
        'aaj ka horoscope', 'horoscope urdu', 'janam kundli urdu', 'zodiac compatibility urdu',
        'tarot reading urdu', 'love horoscope urdu', 'rashi urdu', 'rising sign urdu',
        'aaj ka rashifal', 'burj', 'kundli',
    ]},
    {'code': 'PK', 'hl': 'en', 'gl': 'pk', 'locale': 'en', 'tier': 3, 'seeds': [
        'horoscope urdu', 'rashifal urdu', 'janam kundli in urdu', 'tarot reading in urdu',
        'aaj ka horoscope', 'zodiac compatibility urdu', 'love horoscope urdu',
    ]},
    {'code': 'KE', 'hl': 'en', 'gl': 'ke', 'locale': 'en', 'tier': 3, 'seeds': [
        'horoscope in swahili', 'horoskopi ya leo', 'zodiac signs meaning',
        'birth chart reading', 'tarot card meaning', 'love horoscope today',
        'zodiac compatibility', 'what is my rising sign', 'maana ya chati ya kuzaliwa',
        'upatanishi wa zodiaki', 'horoskopi ya mapenzi', 'maana ya tarot',
        'zodiac signs in swahili', 'zodiac signs meaning in swahili',
        'aries horoscope in swahili', 'love horoscope in swahili',
    ]},
    {'code': 'TZ', 'hl': 'en', 'gl': 'tz', 'locale': 'en', 'tier': 4, 'seeds': [
        'horoscope in swahili', 'horoskopi ya leo', 'zodiac signs meaning',
        'tarot card meaning', 'maana ya kadi za tarot', 'ishara za zodiaki',
    ]},
]

# 按词形判定真实语言，避免把英文/转写词误标为母语页关键词
URDU_SCRIPT = re.compile(r'[\u0600-\u06ff]')
SWAHILI_MARKERS = ('horoskopi', 'zodiaki', 'kuzaliwa', 'maana ya', 'upatanishi',
                   'mapenzi', 'ishara za', 'tarot ya', 'mnajimu', 'nyota')
URDU_ROMAN_MARKERS = (' aaj ka ', ' rashifal', ' janam kundli', ' kundli',
                      ' rashi urdu', ' burj', ' urdu', ' rishtey', ' mohabbat')

# Google Autocomplete 对部分小语种无原生建议库，会回退成英文词；
# 若词中不含该语言字符，就按 en + 原国家码归类，避免用高棉语/缅语写「tarot card meanings」。
NATIVE_SCRIPT = {
    'km': r'[\u1780-\u17ff]', 'my': r'[\u1000-\u109f]', 'hi': r'[\u0900-\u097f]',
    'bn': r'[\u0980-\u09ff]', 'th': r'[\u0e00-\u0e7f]', 'ar': r'[\u0600-\u06ff]',
    'fa': r'[\u0600-\u06ff]', 'he': r'[\u0590-\u05ff]', 'ta': r'[\u0b80-\u0bff]',
    'am': r'[\u1200-\u137f]', 'zh': r'[\u4e00-\u9fff]', 'ja': r'[\u3040-\u30ff\u4e00-\u9fff]',
    'ko': r'[\uac00-\ud7af]', 'ru': r'[\u0400-\u04ff]',
}


def detect_locale(keyword: str, default_locale: str) -> str:
    k = ' ' + keyword.lower() + ' '
    if URDU_SCRIPT.search(k) or any(m in k for m in URDU_ROMAN_MARKERS):
        return 'ur'
    # 东非用户常以英语输入并带 "in swahili" 限定，意图明确指向斯瓦希里语内容
    if any(m in k for m in SWAHILI_MARKERS) or ' in swahili' in k or ' swahili' in k:
        return 'sw'
    pattern = NATIVE_SCRIPT.get(default_locale)
    if pattern and not re.search(pattern, keyword):
        return 'en'
    return default_locale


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
    'hi': ['टैरॉट कार्ड अर्थ', 'सूर्य चंद्र लग्न क्या है'],
    'bn': ['ট্যারট কার্ডের অর্থ', 'জন্ম চার্ট কী'],
    'ur': ['ٹیراٹ کارڈ کا مطلب', 'پیدائش چارٹ کیا ہے'],
    'th': ['ความหมายไพ่ทาโรต์', 'ราศีขึ้น คืออะไร'],
    'vi': ['ý nghĩa bài tarot', 'cung Mọc là gì'],
    'fil': ['kahulugan ng tarot cards', 'rising sign'],
    'sw': ['maana ya kadi za tarot', 'maana ya chati ya kuzaliwa'],
    'ar': ['تفسير بطاقات التاروت', 'ما هو الطالع'],
    'tr': ['tarot kartları anlamları', 'yükselen burç nedir'],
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
    'hi': ['आज का प्रेम राशिफल', 'सूर्य चंद्र लग्न का अर्थ'],
    'bn': ['আজকের প্রেমের রাশিফল', 'সূর্য চাঁদ লগ্ন'],
    'ur': ['آج کا محبت کا ہوروسکوپ', 'سورج چاند طالع'],
    'th': ['ดวงความรักวันนี้', 'ราศีอาทิตย์ ราศีจันทร์ ราศีขึ้น'],
    'vi': ['tử vi tình cảm hôm nay', 'cung Mặt Trời Mặt Trăng và cung Mọc'],
    'fil': ['love horoscope ngayon', 'sun moon rising sign'],
    'sw': ['horoskopi ya mapenzi leo', 'Jua Mwezi na Ascending'],
    'ar': ['horoscope الحب اليوم', 'الشمس والقمر والطالع'],
    'tr': ['bugün aşk burcu', 'Güneş Ay Yükselen'],
}

# AI 星座差异化词：与 Gelstrix「Astra, AI astrologer」品牌定位直接对应
AI_SEEDS = {
    'en': ['AI astrologer', 'AI horoscope', 'AI tarot reading', 'AI birth chart reading', 'AI daily horoscope'],
    'de': ['KI Horoskop', 'KI Astrologe', 'KI Tarot Auslegung'],
    'fr': ['horoscope IA', 'astrologue IA', 'tarot IA'],
    'es': ['horóscopo IA', 'astrólogo IA', 'tarot IA'],
    'pt': ['horóscopo IA', 'astrólogo IA', 'tarot IA'],
    'id': ['horoskop AI', 'astrolog AI', 'tarot AI'],
    'ms': ['horoskop AI', 'astrolog AI', 'tarot AI'],
    'zh-CN': ['AI 占星师', 'AI 星座运势', 'AI 塔罗解读'],
    'ja': ['AI 占星術', 'AI 星座占い', 'AI タロット'],
    'it': ['oroscopo IA', 'astrologo IA', 'tarocchi IA'],
    'hi': ['AI राशिफल', 'AI ज्योतिषी', 'AI टैरॉट'],
    'bn': ['AI রাশিফল', 'AI জ্যোতিষী', 'AI ট্যারট'],
    'ur': ['AI ہوروسکوپ', 'AI ماہرِ نجوم', 'AI ٹیراٹ'],
    'th': ['horoscope AI', 'นักโหราศาสตร์ AI', 'ไพ่ทาโรต์ AI'],
    'vi': ['tử vi AI', 'chiêm tinh gia AI', 'tarot AI'],
    'fil': ['AI horoscope', 'AI astrologer', 'AI tarot'],
    'sw': ['horoskopi ya AI', 'mnajimu wa AI', 'tarot ya AI'],
    'ar': ['horoscope بالذكاء الاصطناعي', 'منجّم بالذكاء الاصطناعي', 'تاروت بالذكاء الاصطناعي'],
    'tr': ['yapay zekâ horoskopu', 'yapay zekâ astrologu', 'yapay zekâ tarot'],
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
    for attempt in range(2):
        try:
            with urllib.request.urlopen(req, timeout=5) as r:
                data = json.loads(r.read().decode('utf-8'))
                return data[1] if isinstance(data, list) and len(data) > 1 else []
        except Exception:
            if attempt == 1:
                return []
            time.sleep(0.3)
    return []


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--output', default='docs/SEO关键词库.json')
    args = parser.parse_args()

    # 构造查询任务并并发采集（12 线程，温和限速，避免 30+ 国家串行等待过久）
    tasks = []
    for m in MARKETS:
        seeds = (
            list(m['seeds'])
            + EXTRA_SEEDS.get(m['hl'], [])
            + PERSONALIZATION_SEEDS.get(m['hl'], [])
            + AI_SEEDS.get(m['hl'], [])
        )
        for seed in seeds:
            prefixes = ('', 'what is ', 'best ') if m['hl'].startswith('en') else ('',)
            for prefix in prefixes:
                q = prefix + seed if m['hl'].startswith('en') else seed
                tasks.append((m, seed, q, False))
    for m in NATIVE_MARKET_FALLBACKS:
        for seed in m['seeds']:
            tasks.append((m, seed, seed, True))

    print(f'共 {len(tasks)} 个查询，并发采集…', flush=True)
    collected = {}
    done = 0
    with ThreadPoolExecutor(max_workers=12) as pool:
        futures = {pool.submit(autocomplete, q, m['hl'], m['gl']): (m, seed, q, detect)
                   for m, seed, q, detect in tasks}
        for fut in as_completed(futures):
            m, seed, q, detect = futures[fut]
            done += 1
            if done % 100 == 0:
                print(f'  进度 {done}/{len(tasks)}，已收录 {len(collected)} 词', flush=True)
            try:
                results = fut.result()
            except Exception:
                results = []
            default_locale = m.get('locale') or m['hl'].split('-')[0]
            for kw in results:
                kw = kw.strip()
                if len(kw) < 5 or len(kw) > 100:
                    continue
                locale = detect_locale(kw, default_locale) if detect else default_locale
                key = (locale, kw.lower())
                if key not in collected:
                    collected[key] = {
                        'keyword': kw,
                        'locale': locale,
                        'country': m['code'],
                        'tier': m['tier'],
                        'intent': classify(kw),
                        'seed': seed,
                    }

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
