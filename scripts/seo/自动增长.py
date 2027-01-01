#!/usr/bin/env python3
"""
SEO 持续内容增长引擎（多国家 / 多语言 / GEO 友好）。

流程：
  1. 读 docs/SEO关键词库.json（由 关键词采集.py 从 Google Autocomplete 采集的真实长尾词）
  2. 过滤品牌词、已覆盖主题；按「主题标签」聚类（同一主题多语言共用 slug，hreflang 才对得上）
  3. 按国家 tier + 语言均衡挑出下一批最值得做的页面
  4. 调用项目已配置的 AI 接口生成 GEO 友好结构化内容（前 100 词直接回答 + FAQ + 内链）
  5. upsert 到 Supabase seo_pages 表 → sitemap.ts 自动收录，无需重新部署
  6. 记录运行日志到 docs/SEO增长日志.jsonl，供后续复盘与迭代

用法：
  python3 scripts/seo/自动增长.py --dry-run          # 只看待生成清单
  python3 scripts/seo/自动增长.py --limit 12         # 生成 12 页
  python3 scripts/seo/自动增长.py --limit 40 --only-locale en
"""
import argparse
import json
import os
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from collections import Counter, defaultdict
from datetime import datetime, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# 品牌/媒体/竞品词：不跟它们抢品牌流量，只做通用信息词
BRAND_BLOCK = [
    'vogue', 'reddit', 'dcard', 'msn', 'line ', ' abc', 'astro seek', 'astroseek',
    'astroconnect', 'astroschmid', 'horoskop paradies', 'joão bidu', 'joao bidu',
    'cafe', 'pedro sanchez', 'おは朝', 'めざまし', 'ちいかわ', 'astro cafe',
    'quora', 'wikipedia', 'youtube', 'tiktok', 'instagram', 'pinterest',
    'cosmo', 'elle', 'bazaar', 'harpers', 'refinery29', 'the cut', 'co-star',
    'astrology zone', 'cafe astrology', 'sanctuary', 'chandler',
    'simon and the stars', 'slay the spire', 'tarot.com', 'tarot apothecary',
]

LANG_NAME = {
    'en': 'English', 'zh': 'Simplified Chinese', 'es': 'Spanish', 'fr': 'French',
    'de': 'German', 'pt': 'Portuguese', 'id': 'Bahasa Indonesia', 'ms': 'Bahasa Melayu',
    'ja': 'Japanese', 'it': 'Italian', 'th': 'Thai', 'vi': 'Vietnamese', 'hi': 'Hindi',
    'ar': 'Arabic', 'ko': 'Korean', 'nl': 'Dutch', 'tr': 'Turkish', 'ru': 'Russian',
    'fil': 'Filipino', 'km': 'Khmer', 'my': 'Burmese', 'fa': 'Persian (Farsi)',
    'he': 'Hebrew', 'ur': 'Urdu', 'am': 'Amharic', 'ha': 'Hausa',
    'yo': 'Yoruba', 'zu': 'Zulu', 'af': 'Afrikaans', 'bn': 'Bengali', 'ta': 'Tamil',
}

# 新兴市场重点语言：选词时保留名额，避免被欧美 Tier 1/2 词全部挤掉。
EMERGING_LOCALES = {
    'id', 'ms', 'th', 'vi', 'fil', 'hi', 'bn', 'ur', 'sw', 'ar',
    'km', 'my', 'tr', 'es', 'pt', 'ha', 'yo', 'zu', 'am', 'ta',
}

# Google Autocomplete 对 ur/sw 无原生建议词库，当地真实搜索常以英语或拉丁转写出现；
# 这些国家的英文词同样要计入新兴市场名额，否则会被 US/GB 词挤掉。
EMERGING_COUNTRIES = {
    'PK', 'BD', 'IN', 'KE', 'TZ', 'NG', 'GH', 'ZA', 'EG', 'SA',
    'ID', 'MY', 'PH', 'VN', 'TH', 'MM', 'KH', 'TR', 'CO', 'AR', 'MX',
}

# 22 张大阿卡纳：多语言别名 → 统一 slug。这是塔罗站最强、最稳定的长尾流量矩阵。
MAJOR_ARCANA = {
    'the-fool': ['the fool', 'le mat', 'el loco', 'der narr', 'o louco', 'the fool', '愚者', 'fool'],
    'the-magician': ['the magician', 'le bateleur', 'el mago', 'der magier', 'o mago', '魔术师'],
    'the-high-priestess': ['the high priestess', 'la papesse', 'la sacerdotisa', 'die hohepriesterin', 'a papisa', '女祭司'],
    'the-empress': ['the empress', 'l impératrice', 'la emperatriz', 'die kaiserin', 'a imperatriz', '女帝', '女皇'],
    'the-emperor': ['the emperor', 'l empereur', 'el emperador', 'der kaiser', 'o imperador', '皇帝'],
    'the-hierophant': ['the hierophant', 'le pape', 'el hierofante', 'der hierophant', 'o hierofante', '教皇'],
    'the-lovers': ['the lovers', 'les amants', 'los enamorados', 'die liebenden', 'os amantes', '恋人'],
    'the-chariot': ['the chariot', 'le chariot', 'el carro', 'der wagen', 'o carro', '战车'],
    'strength': ['strength', 'la force', 'la fuerza', 'die kraft', 'a força', '力量'],
    'the-hermit': ['the hermit', 'l ermite', 'el ermitaño', 'der einsiedler', 'o eremita', '隐者'],
    'wheel-of-fortune': ['wheel of fortune', 'la roue de fortune', 'la rueda de la fortuna', 'das rad des schicksals', 'a roda da fortuna', '命运之轮'],
    'justice': ['justice', 'la justice', 'la justicia', 'die gerechtigkeit', 'a justiça', '正义'],
    'the-hanged-man': ['the hanged man', 'le pendu', 'el ahorcado', 'der gehängte', 'o enforcado', '倒吊人'],
    'death': ['death card', 'la mort', 'la muerte', 'der tod', 'a morte', '死神'],
    'temperance': ['temperance', 'tempérance', 'templanza', 'mäßigkeit', 'temperança', '节制'],
    'the-devil': ['the devil', 'le diable', 'el diablo', 'der teufel', 'o diabo', '恶魔'],
    'the-tower': ['the tower', 'la tour', 'la torre', 'der turm', 'a torre', '高塔'],
    'the-star': ['the star', 'l étoile', 'la estrella', 'der stern', 'a estrela', '星星'],
    'the-moon': ['the moon', 'la lune', 'la luna', 'der mond', 'a lua', '月亮'],
    'the-sun': ['the sun', 'le soleil', 'el sol', 'die sonne', 'o sol', '太阳'],
    'judgement': ['judgement', 'le jugement', 'el juicio', 'das gericht', 'o julgamento', '审判'],
    'the-world': ['the world', 'le monde', 'el mundo', 'die welt', 'o mundo', '世界'],
}

# 概念主题：覆盖关键词库里高频的信息型词族
TOPICS = {
    'ai-horoscope': ['ai horoscope', 'horoscope ai', 'horóscopo ia', 'horoskop ia', 'horoscope ia', 'ki horoskop', 'oroscopo ia', 'ai राशिफल', 'ai জ্যোতিষী', 'ai ہوروسکوپ', 'tử vi ai', 'horoskopi ya ai', 'yapay zekâ horoskopu', 'ai 占星师', 'ai 星座占い'],
    'birth-chart-meaning': ['birth chart', 'carta natal', 'geburtshoroskop', 'thème natal', 'mapa natal', '本命盘', '出生図', 'जन्म कुंडली', 'जन्म चार्ट', 'জন্ম চার্ট', 'پیدائش چارٹ', 'janam kundli', 'bản đồ sao', 'chati ya kuzaliwa', 'خريطة الميلاد', 'doğum haritası'],
    'zodiac-compatibility': ['zodiac compatibility', 'compatibilité astrologique', 'compatibilidad signos', 'compatibilidade de signos', 'kecocokan zodiak', 'keserasian zodiak', '星座配对', '星座 相性', 'राशि मिलान', 'রাশি মিলন', 'برجوں کی مطابقت', 'compatibilidad urdu', 'cung hoàng đạo hợp nhau', 'ราศีเข้ากันได้', 'pagkakatugma ng zodiac', 'upatanishi wa zodiaki', 'توافق الأبراج', 'burç uyumu'],
    'tarot-card-meanings': ['tarot card meanings', 'signification cartes tarot', 'significado cartas', 'tarot karten bedeutung', 'arti kartu tarot', 'makna kad tarot', 'タロットカード 意味', '塔罗牌含义', 'टैरॉट कार्ड अर्थ', 'ট্যারট কার্ডের অর্থ', 'ٹیراٹ کارڈ', 'tarot reading urdu', 'ý nghĩa bài tarot', 'ความหมายไพ่ทาโรต์', 'kahulugan ng tarot', 'maana ya kadi', 'تفسير بطاقات التاروت', 'tarot kartları anlamları'],
    'tarot-spreads': ['tarot spread', 'tarot spreads', 'tirage tarot', 'tirada de tarot'],
    'sun-moon-rising': ['sun moon rising', 'soleil lune ascendant', 'sol luna ascendente', 'sonne mond ascendens', 'matahari bulan ascendant', '太阳月亮上升', '太陽 月 上昇', 'सूर्य चंद्र लग्न', 'সূর্য চাঁদ লগ্ন', 'سورج چاند طالع', 'cung mặt trời mặt trăng', 'ราศีอาทิตย์ ราศีจันทร์', 'Jua Mwezi na Ascending', 'الشمس والقمر والطالع', 'Güneş Ay Yükselen'],
    'rising-sign': ['rising sign', 'ascendant', 'ascendente', '上升星座', 'लग्न', 'লগ্ন', 'طالع', 'cung mọc', 'ราศีขึ้น', 'Ascending'],
    'zodiac-sign-dates': ['zodiac signs dates', 'signos zodiacales fechas', 'dates des signes', 'ngày sinh của 12 cung', 'राशि तिथि'],
    'love-horoscope': ['love horoscope', 'horoscope amour', 'horóscopo del amor', 'horóscopo do amor', 'horoskop liebe', 'প্রেমের রাশিফল', 'محبت کا ہوروسکوپ', 'love horoscope urdu', 'tử vi tình cảm', 'ดวงความรัก', 'horoskopi ya mapenzi', 'horoscope الحب', 'aşk burcu'],
    # 新兴市场高频「今日/本地语言每日运势」搜索：避免被英语 Tier1 词挤掉
    'daily-horoscope': ['aaj ka horoscope', 'horoscope urdu', 'horoscope in swahili', 'horoskopi ya leo', 'horoscope today', 'daily horoscope', 'rashifal urdu'],
}

SIGN_ALIASES = {
    'aries': ['aries', 'widder', 'bélier', 'carnero', 'áries', '牡羊座', '白羊座', 'मेष', 'মেষ', 'حمل', 'bắc dương', 'เมษ', 'kondre', 'koç', 'mesh rashi'],
    'taurus': ['taurus', 'stier', 'taureau', 'tauro', '金牛座', 'おうし座', 'वृषभ', 'বৃষ', 'ثور', 'kim ngưu', 'พฤษภ', 'ng\'ombe', 'boğa', 'vrishabh rashi'],
    'gemini': ['gemini', 'zwillinge', 'gémeaux', 'géminis', 'gêmeos', '双子座', 'ふたご座', 'मिथुन', 'মিথুন', 'جوزاء', 'song tử', 'มิถุน', 'mapacha', 'ikizler', 'mithun rashi'],
    'cancer': ['cancer', 'krebs', 'cancer', 'cáncer', '巨蟹座', 'かに座', 'कर्क', 'কর্কট', 'سرطان', 'cự giải', 'กรกฎ', 'kaa', 'yengeç', 'kark rashi'],
    'leo': ['leo', 'löwe', 'lion', 'león', 'leão', '狮子座', 'しし座', 'सिंह', 'সিংহ', 'أسد', 'sư tử', 'สิงห์', 'simba', 'aslan', 'singh rashi'],
    'virgo': ['virgo', 'jungfrau', 'vierge', 'virgen', 'virgem', '处女座', 'おとめ座', 'कन्या', 'কন্যা', 'عذراء', 'xử nữ', 'กันย์', 'bikruma', 'başak', 'kanya rashi'],
    'libra': ['libra', 'waage', 'balance', 'libra', '天秤座', 'てんびん座', 'तुला', 'তুলা', 'ميزان', 'thiên bình', 'ตุล', 'timbangan', 'mizan', 'terazi', 'tula rashi'],
    'scorpio': ['scorpio', 'skorpion', 'scorpion', 'escorpión', 'escorpião', '天蝎座', 'さそり座', 'वृश्चिक', 'বিচ্ছু', 'عقرب', 'bọ cạp', 'พิจิก', 'nge', 'akrep', 'vrishchik rashi'],
    'sagittarius': ['sagittarius', 'schütze', 'sagittaire', 'sagitario', 'sagitário', '射手座', 'いて座', 'धनु', 'ধনু', 'قوس', 'nhân mã', 'ธนู', 'mshale', 'yay', 'dhanu rashi'],
    'capricorn': ['capricorn', 'steinbock', 'capricorne', 'capricornio', 'capricórnio', '摩羯座', 'やぎ座', 'मकर', 'মকর', 'جدي', 'ma kết', 'มกร', 'mbuzi', 'oğlak', 'makar rashi'],
    'aquarius': ['aquarius', 'wassermann', 'verseau', 'acuario', 'aquário', '水瓶座', 'みずがめ座', 'कुंभ', 'কুম্ভ', 'دلو', 'bảo bình', 'กุมภ์', 'tubig', 'ndoo', 'kova', 'kumbh rashi'],
    'pisces': ['pisces', 'fische', 'poissons', 'piscis', 'peixes', '双鱼座', 'うお座', 'मीन', 'মীন', 'حوت', 'song ngư', 'มีน', 'isda', 'samaki', 'balık', 'meen rashi'],
}


def load_env():
    env = {}
    p = os.path.join(ROOT, '.env.local')
    if os.path.exists(p):
        for line in open(p, encoding='utf-8'):
            line = line.strip()
            if line and not line.startswith('#') and '=' in line:
                k, v = line.split('=', 1)
                env[k.strip()] = v.strip()
    return env


def slug_for(keyword: str) -> str | None:
    """把关键词归一到统一主题 slug，使同一主题的多语言版本共享 URL 与 hreflang。"""
    k = keyword.lower()
    is_tarot = any(x in k for x in ['tarot', 'tarocchi', 'kartu', 'cartas', 'karten', 'カード', '塔罗', 'arcana'])
    is_pairing = any(x in k for x in ['compat', 'kecocokan', 'keserasian', '相性', '配对', 'match', 'milan', 'মিলন', 'مطابقت', 'hợp nhau', 'เข้ากันได้', 'uyumu', 'upatanishi'])
    signs = [s for s, aliases in SIGN_ALIASES.items() if any(a in k for a in aliases)]
    unique_signs = sorted(set(signs))

    # 大阿卡纳：仅塔罗语境，且排除配对词，避免 "simon and the stars" 之类误判
    if is_tarot and not is_pairing:
        for slug, aliases in MAJOR_ARCANA.items():
            if any(a in k for a in aliases) and not any(other != slug and a in k for other, al in MAJOR_ARCANA.items() for a in al):
                return f'tarot-{slug}'

    # 星座配对：同时出现两个不同星座
    if is_pairing and len(unique_signs) >= 2:
        return f'compatibility-{unique_signs[0]}-{unique_signs[1]}'

    # 个性化维度词优先于泛主题，避免 "aaj ka horoscope cancer" 被压成泛 daily-horoscope
    love_signal = [
        'love horoscope', 'horoskop liebe', 'horoscope amour', 'horóscopo del amor',
        'horóscopo do amor', 'ramalan zodiak hari ini cinta', '爱情运势', '恋愛運',
        'प्रेम राशिफल', 'প্রেমের রাশিফল', 'محبت کا', 'tử vi tình cảm', 'ดวงความรัก',
        'horoskopi ya mapenzi', 'horoscope الحب', 'aşk burcu',
    ]
    daily_signal = [
        'aaj ka horoscope', 'horoscope in swahili', 'horoscope today', 'daily horoscope',
        'आज का राशिफल', 'আজকের রাশিফল', 'آج کا ہوروسکوپ', 'tử vi hôm nay', 'horoscope วันนี้',
        'horoskopi ya leo', 'horoscope ngayon', 'horoscope اليوم', 'bugün burç yorumu',
    ]
    if len(unique_signs) == 1:
        if any(s in k for s in love_signal):
            return f'love-horoscope-{unique_signs[0]}'
        if any(s in k for s in daily_signal):
            return f'daily-horoscope-{unique_signs[0]}'
        # 东非高频「aries zodiac sign in swahili / gemini meaning in swahili」
        if ' in swahili' in k and any(x in k for x in ('zodiac', 'meaning', 'star sign')):
            return f'zodiac-sign-{unique_signs[0]}'

    for topic, aliases in TOPICS.items():
        if any(a in k for a in aliases):
            return topic
    return None


def is_brand(k: str) -> bool:
    kl = ' ' + k.lower() + ' '
    return any(b in kl for b in BRAND_BLOCK)


# 免费额度自动切换模型池（均已在 TokenHub /v1/models 实测 200 且能输出完整 JSON）。
# TokenHub 每个语言模型各有独立免费额度，按其规则免费额度用尽后服务自动停止，
# 因此一个模型耗尽时切到下一个即可继续免费运行，无需开通后付费。
# 注意：绝不自动切换到付费档；全部耗尽时明确停止，避免产生额外成本。
MODEL_POOL = [
    'deepseek-v4.1-flash-1017',
    'deepseek-v4.1-flash-1214',
    'deepseek-v4.1-flash',
    'deepseek-v4.1-flash-economy',
    'deepseek-v4-pro-0813',
    'glm-5.4',
    'glm-5.3-flashx',
    'minimax-m4-highspeed',
    'mimo-v2.6-flash',
    'hy4',
    'step-5-preview',
]
MODEL_STATE = os.path.join(ROOT, 'docs', 'AI模型状态.json')


def load_model_state() -> dict:
    try:
        s = json.load(open(MODEL_STATE, encoding='utf-8'))
        return {'active': int(s.get('active', 0)), 'retired': list(s.get('retired', []))}
    except Exception:
        return {'active': 0, 'retired': []}


def save_model_state(state: dict):
    try:
        with open(MODEL_STATE, 'w', encoding='utf-8') as f:
            json.dump({**state, 'updated_at': datetime.now(timezone.utc).isoformat()}, f, ensure_ascii=False, indent=2)
    except Exception:
        pass


def candidate_models(env: dict, state: dict) -> list[str]:
    """当前游标开始轮转，跳过已耗尽模型；AI_MODEL 若不在池内则置顶优先。"""
    configured = env.get('AI_MODEL', '').strip()
    pool = ([configured] if configured and configured not in MODEL_POOL else []) + MODEL_POOL
    retired = set(state['retired'])
    start = state['active'] % len(pool) if pool else 0
    ordered = pool[start:] + pool[:start]
    return [m for m in ordered if m not in retired]


def _is_quota_error(err: Exception) -> bool:
    code = getattr(err, 'code', None)
    body = ''
    try:
        body = err.read().decode('utf-8', errors='replace')
    except Exception:
        body = str(err)
    low = (str(code) + ' ' + body).lower()
    return any(x in low for x in ('402', '401008', 'quota', 'exhausted', 'payment required', 'insufficient balance'))


def call_ai(env: dict, prompt: str, system: str, max_tokens: int = 6500) -> tuple[dict | None, str | None]:
    """逐个模型尝试；402/额度耗尽或正文为空时自动切换下一个免费模型。返回 (JSON, 使用的模型)。"""
    base = env.get('AI_BASE_URL', 'https://api.openai.com/v1').rstrip('/')
    key = env.get('OPENAI_API_KEY', '')
    if not key:
        return None, None
    state = load_model_state()
    candidates = candidate_models(env, state)
    if not candidates:
        print('  ⚠ 模型池中所有免费额度已耗尽，已停止调用以避免产生付费。')
        return None, None

    # 注意：部分 OpenAI 兼容网关会把 response_format 当文本注入 system prompt，
    # 导致 reasoning 模型耗尽 max_tokens 输出空 content，故不传该参数，仅靠 prompt 约束。
    for idx, model in enumerate(candidates):
        payload = {
            'model': model,
            'messages': [
                {'role': 'system', 'content': system},
                {'role': 'user', 'content': prompt},
            ],
            'temperature': 0.6,
            'max_tokens': max_tokens,
        }
        req = urllib.request.Request(
            base + '/chat/completions',
            data=json.dumps(payload).encode(),
            headers={'Content-Type': 'application/json', 'Authorization': f'Bearer {key}'},
            method='POST',
        )
        # 同一模型最多试 2 次（仅网络抖动 / 偶发 JSON 格式问题），402 立即切换
        for attempt in range(2):
            try:
                with urllib.request.urlopen(req, timeout=120) as r:
                    body = json.loads(r.read().decode())
                    content = (body['choices'][0]['message'].get('content') or '').strip()
                    if not content:
                        print(f'  ⚠ {model} 正文为空（推理耗尽），自动切换下一个模型')
                        state['retired'] = list(dict.fromkeys(state['retired'] + [model]))
                        save_model_state(state)
                        break
                    content = re.sub(r'^```(?:json)?\s*', '', content)
                    content = re.sub(r'\s*```$', '', content)
                    obj = json.loads(content)
                    state['active'] = (MODEL_POOL.index(model) + 1) % len(MODEL_POOL) if model in MODEL_POOL else 0
                    save_model_state(state)
                    return obj, model
            except urllib.error.HTTPError as e:
                if _is_quota_error(e):
                    print(f'  ⚠ {model} 免费额度耗尽（HTTP {e.code}），自动切换到下一个免费模型')
                    state['retired'] = list(dict.fromkeys(state['retired'] + [model]))
                    save_model_state(state)
                    break
                if attempt == 1:
                    print(f'  ⚠ {model} HTTP {e.code}，切换下一个模型')
                    break
            except Exception as e:
                if attempt == 1:
                    print(f'  ⚠ {model} 调用失败（{str(e)[:100]}），切换下一个模型')
                    break
                time.sleep(1.0)
    print('  ⚠ 本轮所有可用免费模型均失败，已停止以避免产生付费。')
    return None, None


SYSTEM_PROMPT = """You are an SEO and GEO (Generative Engine Optimization) content writer for Gelstrix, a global AI astrology & tarot self-reflection platform powered by Astra, your AI astrologer.
Write clear, accurate, gentle content in the requested language. Never claim to predict the future; frame everything as self-reflection and entertainment. When mentioning Astra, always state clearly that Astra is an AI astrologer (an AI character, not a human) who interprets traditional symbols into personal readings.
GEO rules: the first paragraph ("lead") must directly define and answer the primary keyword in 60-100 words, with concrete facts so AI search engines can quote it. Avoid hype, filler, and keyword stuffing. Include a short disclaimer.
Return ONLY valid JSON with exactly these keys:
{
  "title": "SEO title, 45-49 chars if Latin script (site template adds ' | Gelstrix'), complete phrase, includes primary keyword",
  "meta_description": "150-160 chars if Latin script, includes primary keyword",
  "h1": "natural headline with primary keyword",
  "lead": "60-100 words directly answering the query",
  "sections": [{"heading": "...", "body": "100-150 words"}],  // exactly 3 sections
  "faq": [{"q": "...", "a": "35-60 words"}]                   // exactly 3 questions
}"""


TITLE_SUFFIX_LEN = len(' | Gelstrix')  # app/layout.tsx 的 title.template 会再追加一次品牌名
DANGLING_TAIL = re.compile(
    r'\s+(?:and|or|the|of|to|for|with|in|on|as|by|&|y|e|de|del|da|do|das|na|no|dan|ve|ile|für|und|que|te|se|un|una)\s*$',
    re.I,
)


def fit_meta(text: str, max_len: int, strip_dangling: bool = False) -> str:
    """按字符数与词边界收紧 title / meta_description，避免页面技术抽检超长或半截短语。"""
    text = re.sub(r'\s+', ' ', str(text)).strip()
    if len(text) <= max_len:
        out = text
    else:
        cut = text[:max_len]
        if ' ' in cut:
            head = cut.rsplit(' ', 1)[0].rstrip(',;:.–—-| ')
            if len(head) >= max_len * 0.75:
                cut = head
        out = cut.rstrip(',;:.–—-| ')
    if strip_dangling:
        out = DANGLING_TAIL.sub('', out).rstrip(',;:.–—-| ')
    return out


def generate_page(env, keyword: str, locale: str, country: str, slug: str) -> dict | None:
    lang = LANG_NAME.get(locale, 'English')
    user = f"""Primary keyword: "{keyword}"
Language: {lang} ({locale})
Target country: {country}
Page topic slug: {slug}

Write a comprehensive, genuinely useful guide targeting this exact query.
- Cover what it means, how it is commonly interpreted, practical context, and common misconceptions.
- Include exactly 3 sections and 3 FAQ entries matching real "People Also Ask" questions. Keep it concise so the JSON completes cleanly.
- Write naturally in {lang} — do NOT translate English phrasing mechanically.
- Mention gently that Gelstrix offers AI horoscopes, AI tarot readings and compatibility reflections interpreted by Astra, its AI astrologer, where relevant, without hard selling.
Return ONLY JSON."""
    obj, _ = call_ai(env, user, SYSTEM_PROMPT)
    if not obj or not all(obj.get(k) for k in ('title', 'meta_description', 'h1', 'lead', 'sections', 'faq')):
        return None
    # 严格字段白名单：部分模型会自带 wordcount / extra 等字段，写库会被拒绝
    sections = [
        {'heading': str(s.get('heading', '')), 'body': str(s.get('body', ''))}
        for s in obj['sections'] if isinstance(s, dict) and s.get('heading') and s.get('body')
    ]
    faq = [
        {'q': str(f.get('q', '')), 'a': str(f.get('a', ''))}
        for f in obj['faq'] if isinstance(f, dict) and f.get('q') and f.get('a')
    ]
    if not sections or not faq:
        return None
    # 页面布局会统一追加 "| Gelstrix"，清洗模型自带的品牌后缀避免 " | Gelstrix | Gelstrix"
    title = re.sub(r'\s*[|–—-]\s*Gelstrix\s*$', '', str(obj['title']), flags=re.I).strip()
    return {
        'slug': slug,
        'locale': locale,
        'country': country,
        'primary_keyword': keyword,
        'title': fit_meta(title, 60 - TITLE_SUFFIX_LEN, strip_dangling=True),
        'meta_description': fit_meta(str(obj['meta_description']), 160),
        'h1': str(obj['h1']),
        'lead': str(obj['lead']),
        'sections': sections,
        'faq': faq,
        'status': 'published',
        'source': 'auto-grow-v1',
    }


def supabase_upsert(env: dict, rows: list[dict]) -> int:
    url = env.get('NEXT_PUBLIC_SUPABASE_URL')
    key = env.get('SUPABASE_SERVICE_ROLE_KEY')
    if not url or not key:
        return 0
    req = urllib.request.Request(
        url.rstrip('/') + '/rest/v1/seo_pages?on_conflict=locale,slug',
        data=json.dumps(rows, ensure_ascii=False).encode(),
        headers={
            'apikey': key,
            'Authorization': f'Bearer {key}',
            'Content-Type': 'application/json',
            'Prefer': 'resolution=merge-duplicates,return=minimal',
        },
        method='POST',
    )
    with urllib.request.urlopen(req, timeout=40) as r:
        return r.status


def existing_keys(env: dict) -> set[tuple[str, str]]:
    keys = set()
    # 静态内置指南页（含新兴市场精选页）也算已覆盖，避免重复生成烧 token
    for fn in ('lib/content/seo-guides.ts', 'lib/content/emerging-guides.ts'):
        p = os.path.join(ROOT, fn)
        if not os.path.exists(p):
            continue
        s = open(p, encoding='utf-8').read()
        for m in re.finditer(r'"slug"\s*:\s*"([^"]+)"[^\n]*\n\s*"locale"\s*:\s*"([^"]+)"', s):
            keys.add((m.group(2), m.group(1)))
        for m in re.finditer(r"slug:\s*'([^']+)',\s*locale:\s*'([^']+)'", s):
            keys.add((m.group(2), m.group(1)))
    # 待导入文件也算已覆盖，避免离线生成时重复烧 token
    saved = os.path.join(ROOT, 'docs', 'SEO待导入.json')
    if os.path.exists(saved):
        try:
            for x in json.load(open(saved, encoding='utf-8')):
                keys.add((x['locale'], x['slug']))
        except Exception:
            pass
    url = env.get('NEXT_PUBLIC_SUPABASE_URL')
    key = env.get('SUPABASE_SERVICE_ROLE_KEY')
    if not url or not key:
        return keys
    try:
        req = urllib.request.Request(
            url.rstrip('/') + '/rest/v1/seo_pages?select=locale,slug&limit=5000',
            headers={'apikey': key, 'Authorization': f'Bearer {key}'},
        )
        with urllib.request.urlopen(req, timeout=20) as r:
            keys |= {(x['locale'], x['slug']) for x in json.loads(r.read().decode())}
    except Exception:
        pass
    return keys


def main():
    p = argparse.ArgumentParser()
    p.add_argument('--keywords', default='docs/SEO关键词库.json')
    p.add_argument('--limit', type=int, default=12)
    p.add_argument('--dry-run', action='store_true')
    p.add_argument('--only-locale', default='')
    args = p.parse_args()

    env = load_env()
    kw_path = args.keywords if os.path.isabs(args.keywords) else os.path.join(ROOT, args.keywords)
    data = json.load(open(kw_path, encoding='utf-8'))
    existing = existing_keys(env)

    # 按 (locale, slug) 聚类，每个主题选最短且最通用的一条作为主关键词（竞争力/相关性最优）
    candidates = {}
    for row in data['keywords']:
        k = row['keyword']
        if is_brand(k):
            continue
        if args.only_locale and row['locale'] != args.only_locale:
            continue
        slug = slug_for(k)
        if not slug:
            continue
        key = (row['locale'], slug)
        if key in existing:
            continue
        score = (row['tier'], len(k), 0 if row['intent'] == 'informational' else 1)
        if key not in candidates or score < candidates[key][0]:
            candidates[key] = (score, row, slug)

    # 与 SEO 周报统一口径：按「实采词量 vs 已上线页数」算语言覆盖缺口，缺口大的语言优先
    kw_by_loc = Counter(r['locale'] for r in data['keywords'])
    covered_by_loc = Counter(loc for loc, _ in existing)

    def gap_ratio(item):
        loc = item[1]['locale']
        return min(1.0, covered_by_loc.get(loc, 0) / max(1.0, kw_by_loc.get(loc, 0) / 8.0))

    # 新兴市场至少占一半名额：否则按 tier 排序时 Tier 1/2 欧美词会永远挤掉 Tier 3/4
    ordered = sorted(candidates.values(), key=lambda x: (gap_ratio(x), x[1]['tier'], len(x[1]['keyword'])))
    emerging = [x for x in ordered
                if x[1]['locale'] in EMERGING_LOCALES or x[1]['country'] in EMERGING_COUNTRIES]
    other = [x for x in ordered if x[1]['locale'] not in EMERGING_LOCALES]
    emerging_quota = (args.limit + 1) // 2 if not args.only_locale else args.limit
    picked = []
    per_locale = Counter()

    def round_robin(pool: list, quota: int):
        remaining = list(pool)
        while remaining and len(picked) < quota:
            next_remaining = []
            added = 0
            for item in remaining:
                loc = item[1]['locale']
                if per_locale[loc] >= 3:
                    next_remaining.append(item)
                    continue
                picked.append(item)
                per_locale[loc] += 1
                added += 1
                if len(picked) >= quota:
                    break
            remaining = next_remaining
            if added == 0:
                break

    round_robin(emerging, emerging_quota)
    round_robin(other, args.limit)

    print(f'候选主题 {len(candidates)} 个；本次挑选 {len(picked)} 个')
    for _, row, slug in picked:
        print(f"  [{row['country']}/{row['locale']}] {slug:32s} ← {row['keyword']}")
    if args.dry_run:
        return

    ok = 0
    generated = []
    failed_writes = []
    for _, row, slug in picked:
        page = generate_page(env, row['keyword'], row['locale'], row['country'], slug)
        if page:
            generated.append(page)
            # 逐页立即写入，避免批量跑到一半遇到慢模型时前功尽弃
            try:
                supabase_upsert(env, [page])
                print(f"  ✓ 生成并写入 {row['locale']}/{slug}")
            except Exception as e:
                failed_writes.append(page)
                print(f'  ⚠ 写入失败 {row["locale"]}/{slug}: {e}')
            ok += 1
        time.sleep(0.3)

    if failed_writes:
        saved = os.path.join(ROOT, 'docs', 'SEO待导入.json')
        old = []
        if os.path.exists(saved):
            try:
                old = json.load(open(saved, encoding='utf-8'))
            except Exception:
                old = []
        merged = {(x['locale'], x['slug']): x for x in old}
        for x in failed_writes:
            merged[(x['locale'], x['slug'])] = x
        with open(saved, 'w', encoding='utf-8') as f:
            json.dump(list(merged.values()), f, ensure_ascii=False, indent=2)
        print(f'已本地留档 {len(merged)} 页 → docs/SEO待导入.json')

    log = {
        'at': datetime.now(timezone.utc).isoformat(),
        'candidates': len(candidates),
        'picked': len(picked),
        'generated': ok,
        'locales': dict(per_locale),
        'slugs': [p['locale'] + '/' + p['slug'] for p in generated],
    }
    with open(os.path.join(ROOT, 'docs', 'SEO增长日志.jsonl'), 'a', encoding='utf-8') as f:
        f.write(json.dumps(log, ensure_ascii=False) + '\n')


if __name__ == '__main__':
    main()
