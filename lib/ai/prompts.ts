// 所有 AI prompt 集中在这里管理（核心诉求：内容质量第一，集中迭代 prompt 即可）。
// 改文案风格、改结构、改语言，只动这个文件，不碰业务代码。
import { CONTENT_GUARDRAILS } from './types'
import { LANG_NAME, type Locale } from '@/lib/i18n'

// 语言类型统一来自 i18n.ts（唯一真相）；此处 re-export 保持旧 import 兼容。
export type LangCode = Locale
export { LANG_NAME }

// 六维度标题：本地化在前端做，不依赖模型翻译，保证稳定。
// 32 种语言标签由 AI 批量生成后固化，新增语言只需在 i18n.ts 加一行 + 在这里补标签。
export const DIMENSION_LABELS: Record<string, Partial<Record<LangCode, string>>> = {
  personal_life: {en: "Personal Life", zh: "个人生活", id: "Kehidupan Pribadi", ar: "الحياة الشخصية", sw: "Maisha ya Kibinafsi", ms: "Kehidupan Peribadi", th: "ชีวิตส่วนตัว", vi: "Đời sống cá nhân", fil: "Personal na Buhay", km: "ជីវិតផ្ទាល់ខ្លួន", my: "ကိုယ်ရေးကိုယ်တာ ဘဝ", fa: "زندگی شخصی", he: "חיים אישיים", ur: "ذاتی زندگی", am: "የግል ሕይወት", ha: "Rayuwar mutum", yo: "Igbesi aye ara ẹni", zu: "Impilo yomuntu siqu", af: "Persoonlike lewe", fr: "Vie personnelle", es: "Vida personal", pt: "Vida pessoal", hi: "व्यक्तिगत जीवन", bn: "ব্যক্তিগত জীবন", ta: "தனிப்பட்ட வாழ்க்கை", ja: "私生活", ko: "개인 생활", de: "Privatleben", ru: "Личная жизнь", tr: "Kişisel yaşam", it: "Vita personale", nl: "Persoonlijk leven"},
  career: {en: "Career", zh: "事业", id: "Karier", ar: "المهنة", sw: "Kazi", ms: "Kerjaya", th: "อาชีพ", vi: "Sự nghiệp", fil: "Karera", km: "អាជីព", my: "အလုပ်အကိုင်", fa: "شغل", he: "קריירה", ur: "کیریئر", am: "ሙያ", ha: "Sana'a", yo: "Iṣẹ́", zu: "Umsebenzi", af: "Loopbaan", fr: "Carrière", es: "Carrera", pt: "Carreira", hi: "करियर", bn: "ক্যারিয়ার", ta: "தொழில்", ja: "キャリア", ko: "커리어", de: "Karriere", ru: "Карьера", tr: "Kariyer", it: "Carriera", nl: "Carrière"},
  health: {en: "Health", zh: "健康", id: "Kesehatan", ar: "الصحة", sw: "Afya", ms: "Kesihatan", th: "สุขภาพ", vi: "Sức khỏe", fil: "Kalusugan", km: "សុខភាព", my: "ကျန်းမာရေး", fa: "سلامتی", he: "בריאות", ur: "صحت", am: "ጤና", ha: "Lafiya", yo: "Iléra", zu: "Impilo", af: "Gesondheid", fr: "Santé", es: "Salud", pt: "Saúde", hi: "स्वास्थ्य", bn: "স্বাস্থ্য", ta: "உடல்நலம்", ja: "健康", ko: "건강", de: "Gesundheit", ru: "Здоровье", tr: "Sağlık", it: "Salute", nl: "Gezondheid"},
  mood: {en: "Mood", zh: "情绪", id: "Suasana Hati", ar: "المزاج", sw: "Hisia", ms: "Suasana Hati", th: "อารมณ์", vi: "Tâm trạng", fil: "Mood", km: "អារម្មណ៍", my: "စိတ်ခံစားချက်", fa: "حالت روحی", he: "מצב רוח", ur: "موڈ", am: "ስሜት", ha: "Yanayin zuciya", yo: "Ìṣesí", zu: "Isimo sengqondo", af: "Humeur", fr: "Humeur", es: "Estado de ánimo", pt: "Humor", hi: "मूड", bn: "মেজাজ", ta: "மனநிலை", ja: "気分", ko: "기분", de: "Stimmung", ru: "Настроение", tr: "Ruh hali", it: "Umore", nl: "Humeur"},
  travel: {en: "Travel", zh: "出行", id: "Perjalanan", ar: "السفر", sw: "Safari", ms: "Perjalanan", th: "การเดินทาง", vi: "Du lịch", fil: "Paglalakbay", km: "ការធ្វើដំណើរ", my: "ခရီးသွားခြင်း", fa: "سفر", he: "טיולים", ur: "سفر", am: "ጉዞ", ha: "Tafiya", yo: "Irin-ajo", zu: "Uhambo", af: "Reis", fr: "Voyage", es: "Viaje", pt: "Viagem", hi: "यात्रा", bn: "ভ্রমণ", ta: "பயணம்", ja: "旅行", ko: "여행", de: "Reise", ru: "Путешествия", tr: "Seyahat", it: "Viaggio", nl: "Reis"},
  luck: {en: "Luck", zh: "运势", id: "Keberuntungan", ar: "الحظ", sw: "Bahati", ms: "Tuah", th: "โชค", vi: "Vận may", fil: "Swerte", km: "សំណាង", my: "ကံကောင်းခြင်း", fa: "شانس", he: "מזל", ur: "قسمت", am: "ዕድል", ha: "Sa'a", yo: "Oríre", zu: "Inhlanhla", af: "Geluk", fr: "Chance", es: "Suerte", pt: "Sorte", hi: "भाग्य", bn: "ভাগ্য", ta: "அதிர்ஷ்டம்", ja: "運勢", ko: "운", de: "Glück", ru: "Удача", tr: "Şans", it: "Fortuna", nl: "Geluk"},
}
export const DIMENSION_KEYS = Object.keys(DIMENSION_LABELS) as Array<keyof typeof DIMENSION_LABELS>

export function dimensionLabel(key: string, locale: string): string {
  const row = DIMENSION_LABELS[key]
  if (!row) return key
  return row[(locale as LangCode)] || row.en || key
}

const SYSTEM = `You are a gentle, thoughtful astrology writer for a global audience.
Your writing is warm, calm and practical — like a wise friend, never a fortune teller.
${CONTENT_GUARDRAILS}
Return ONLY valid JSON matching the requested schema. No markdown, no code fences.`

/**
 * 每日运势 prompt。所有 12 星座共用同一份，靠 sign/trait/locale 参数变化。
 * 这样你想调整整体风格，只改一处。
 */
export function dailyHoroscopePrompt(opts: {
  signName: string
  trait: string
  date: string
  locale: LangCode
}) {
  const lang = LANG_NAME[opts.locale] || LANG_NAME.en
  const user = `Write the daily horoscope for ${opts.date}.
Sun sign: ${opts.signName}. Its typical themes: ${opts.trait}.
Write in ${lang}.

Produce a JSON object with exactly these fields:
- "dimensions": an array of exactly 6 objects, each with:
    - "key": one of "personal_life", "career", "health", "mood", "travel", "luck" (include all six, no repeats)
    - "body": 100-200 words/characters in ${lang}, specific to this sign, gentle and actionable.
- "ritualCard": an object with "name" (a major arcana tarot card name in ${lang}) and "meaning" (1-2 gentle sentences about what it invites today).
- "luckySign": one short line of guidance (a "lucky sign" for the day) in ${lang}.

Make the six dimensions feel like six distinct moments of the same day, not six rewrites of one idea.
Each body must offer one small, concrete, doable action rather than vague encouragement.
Never start a body with "<sign> energy" or "<sign> vibes"; vary sentence openings and avoid repeating the same astrology phrase across dimensions.
For health, speak only about energy, rest and wellbeing — never medical claims.`

  return { system: SYSTEM, user }
}
