// 单星座生成脚本：node scripts/gen-one-sign.mjs aries
// 每次只调一次 API，避免沙箱 30s 超时。结果写入 scripts/guides/aries.json
import fs from 'node:fs'

const key = process.argv[2]
const SIGNS = {
  aries: ['Aries', '白羊座'], taurus: ['Taurus', '金牛座'], gemini: ['Gemini', '双子座'],
  cancer: ['Cancer', '巨蟹座'], leo: ['Leo', '狮子座'], virgo: ['Virgo', '处女座'],
  libra: ['Libra', '天秤座'], scorpio: ['Scorpio', '天蝎座'], sagittarius: ['Sagittarius', '射手座'],
  capricorn: ['Capricorn', '摩羯座'], aquarius: ['Aquarius', '水瓶座'], pisces: ['Pisces', '双鱼座'],
}
if (!key || !SIGNS[key]) { console.error('usage: node gen-one-sign.mjs <sign>'); process.exit(1) }
const [en, zh] = SIGNS[key]

// 密钥从环境变量读取，绝不硬编码进代码（避免上传 GitHub 泄露）
const KEY = process.env.OPENAI_API_KEY
if (!KEY) { console.error('请先设置环境变量 OPENAI_API_KEY（或写入 .env.local 后 source 之）'); process.exit(1) }
const URL = process.env.AI_BASE_URL || 'https://tokenhub.tencentmaas.com/v1/chat/completions'
const SYSTEM = `You are a gentle, thoughtful astrology writer for a global audience.
Your writing is warm, calm and practical — like a wise friend, never a fortune teller.
CRITICAL: Content is for entertainment and self-reflection only. Never use fate/destiny language
("will definitely", "is destined to", "must"). Use soft, open wording ("may", "often", "can invite").
Return ONLY valid JSON, no markdown, no code fences.`
const prompt = `Write an encyclopedia-style profile for the zodiac sign ${en} (${zh}).
Return a JSON object with EXACTLY this structure (English and Chinese for each field):
{"en":{"overview":"2 sentences core personality, 35-50 words","love":"2 sentences love and relationships, 35-50 words","career":"2 sentences work and career, 35-50 words","wellness":"2 sentences wellbeing and emotional balance, 30-45 words","luck":"2 sentences gentle practical tips for inviting good fortune, 30-45 words","traits":["trait1","trait2","trait3","trait4"]},"zh":{"overview":"2句中文核心性格，60-90字","love":"2句中文爱情与关系特质，60-90字","career":"2句中文工作与事业特质，60-90字","wellness":"2句中文身心平衡建议，50-80字","luck":"2句中文转运与好运小建议，50-80字","traits":["特质1","特质2","特质3","特质4"]}}
Warm, specific, useful. No prediction claims. Valid JSON only.`

try {
  const res = await fetch(URL, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'hy4-flash', messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: prompt }], stream: false }),
  })
  const data = await res.json()
  const text = data.choices?.[0]?.message?.content || ''
  const clean = text.replace(/^```json\s*/i, '').replace(/\s*```$/, '').trim()
  const obj = JSON.parse(clean)
  fs.mkdirSync('scripts/guides', { recursive: true })
  fs.writeFileSync(`scripts/guides/${key}.json`, JSON.stringify(obj, null, 2))
  console.log(`[ok] ${key}`)
} catch (e) {
  console.log(`[FAIL] ${key}: ${e.message}`)
  process.exit(1)
}
