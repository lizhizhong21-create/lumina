// 多语言 SEO 元数据唯一真相：核心页面的 title / description / Open Graph locale。
// 之前所有核心页只有英文 metadata，导致 32 种语言页面在 Google SERP 中显示同样的英文标题，
// 新兴市场本地关键词无法匹配、点击率偏低。此文件按语言提供原生标题与描述。
import type { Metadata } from 'next'
import { currentLocale } from '@/lib/seo-locale'
import type { Locale } from '@/lib/i18n'

export type MetaPageKey =
  | 'home' | 'horoscope' | 'reports' | 'compatibility' | 'pricing'
  | 'faq' | 'about' | 'astrology'

type MetaPair = { title: string; description: string }

// Open Graph 语言区域：与 HTML lang/hreflang 对齐，便于社交与 AI 抓取识别
export const OG_LOCALE: Record<Locale, string> = {
  en: 'en_US', zh: 'zh_CN', id: 'id_ID', ms: 'ms_MY', ar: 'ar_SA', sw: 'sw_KE',
  th: 'th_TH', vi: 'vi_VN', fil: 'fil_PH', km: 'km_KH', my: 'my_MM', fa: 'fa_IR',
  he: 'he_IL', ur: 'ur_PK', am: 'am_ET', ha: 'ha_NG', yo: 'yo_NG', zu: 'zu_ZA',
  af: 'af_ZA', fr: 'fr_FR', es: 'es_ES', pt: 'pt_BR', hi: 'hi_IN', bn: 'bn_BD',
  ta: 'ta_IN', ja: 'ja_JP', ko: 'ko_KR', de: 'de_DE', ru: 'ru_RU', tr: 'tr_TR',
  it: 'it_IT', nl: 'nl_NL',
}

const EN: Record<MetaPageKey, MetaPair> = {
  home: {
    title: 'Find Your Sun Sign & AI Daily Horoscope — Astra',
    description: 'Enter your birth date to find your Sun sign and read today’s AI horoscope written for your real chart by Astra. AI tarot and in-depth reports too — for self-reflection, never a prediction.',
  },
  horoscope: {
    title: 'AI Daily Horoscope — Astra, Your AI Astrologer',
    description: 'Read today’s AI daily horoscope for all 12 zodiac signs. Astra blends real planetary positions with AI to write a personal reading for self-reflection — never a prediction.',
  },
  reports: {
    title: 'AI Tarot & Astrology Reports — Written by Astra',
    description: 'Explore AI tarot, love and career reports written by Astra, Gelstrix’s AI astrologer. Personal and grounded in your chart — for self-reflection only.',
  },
  compatibility: {
    title: 'AI Zodiac Compatibility — Astra Reads Two Charts',
    description: 'Compare two birth charts with Astra, the AI astrologer. Explore love, communication and friendship across all 12 signs for self-reflection.',
  },
  pricing: {
    title: 'Pricing — $1 Trial, Cancel Anytime',
    description: 'Start with a $1 / 7-day trial, then $9.99/month or $79.99/year, or buy single AI astrology reports from $4.99. Billed in USD, one-tap cancel, 7-day refund.',
  },
  faq: {
    title: 'FAQ — Gelstrix AI Astrologer & Horoscopes',
    description: 'Answers about Astra the AI astrologer, how AI horoscopes are written, your birth-chart privacy, pricing, cancellation and the self-reflection-only boundary.',
  },
  about: {
    title: 'About — Connecting Global AI Models',
    description: 'Gelstrix is operated by Hong Kong Outsmart Technology Company Limited, a Hong Kong-based AI services company connecting leading AI models from China and the US worldwide.',
  },
  astrology: {
    title: 'Learn Astrology: Elements, Planets & Houses',
    description: 'A beginner’s guide to Western astrology: zodiac elements, planets, houses, aspects and birth charts, explained by Astra, the AI astrologer.',
  },
}

// 18 个优先市场的原生 SEO 文案。其余语言回退到英文并附母语名，避免全部 32 语言标题完全一致。
const LOCALIZED: Partial<Record<Locale, Partial<Record<MetaPageKey, MetaPair>>>> = {
  zh: {
    home: { title: '输入生日查太阳星座与 AI 每日运势 — Astra', description: '输入出生日期即刻找到你的太阳星座，阅读 Astra 依据真实星盘撰写的 AI 每日运势、塔罗解读与深度报告，仅供自我觉察与娱乐，不预测具体事件。' },
    horoscope: { title: 'AI 每日星座运势 — Astra 为你解读', description: '查看 12 星座今日 AI 运势。Astra 结合真实行星位置与 AI 大模型，为你的星盘写下温柔解读，仅供自我反思，不做具体事件预测。' },
    reports: { title: 'AI 塔罗与占星报告 — Astra 执笔', description: '探索由 AI 占星师 Astra 撰写的 AI 塔罗、爱情与事业占星报告，支持输入任意出生日期个性化生成，仅供自我觉察。' },
    compatibility: { title: 'AI 星座配对 — Astra 解读两张星盘', description: '让 AI 占星师 Astra 对比两人的星盘，从爱情、沟通与相处节奏理解彼此，仅供娱乐与自我反思。' },
    pricing: { title: '价格 — $1 试用，随时一键取消', description: '$1 / 7 天试用后 $9.99/月或 $79.99/年，也可 $4.99 起单次购买 AI 报告。以美元结算，一键取消，7 天退款。' },
    faq: { title: '常见问题 — Gelstrix AI 占星师与星座运势', description: '关于 AI 占星师 Astra、AI 运势如何生成、出生数据隐私、价格与取消方式的完整解答。' },
    about: { title: '关于我们 — 连接全球 AI 大模型', description: 'Gelstrix 由中国香港公司 Hong Kong Outsmart Technology Company Limited 运营，链接中国与美国领先的 AI 大模型技术，为全球用户提供最新的 AI 服务。' },
    astrology: { title: '占星入门：四元素、行星、宫位与相位', description: '由 AI 占星师 Astra 讲解西方占星基础：星座元素、行星、宫位、相位与本命盘，温柔易懂，仅供自我反思。' },
  },
  hi: {
    home: { title: 'AI ज्योतिषी और दैनिक राशिफल — Astra से पूछें', description: 'Gelstrix के AI ज्योतिषी Astra से मिलें। आपकी वास्तविक जन्म कुंडली के आधार पर AI राशिफल, AI टैरो और कुंडली विवरण — केवल आत्म-चिंतन के लिए, भविष्यवाणी नहीं।' },
    horoscope: { title: 'AI दैनिक राशिफल — Astra, आपका AI ज्योतिषी', description: 'सभी 12 राशियों का आज का AI राशिफल पढ़ें। Astra वास्तविक ग्रह स्थिति और AI का उपयोग करके आपके लिए व्यक्तिगत विवरण लिखता है — केवल आत्म-चिंतन हेतु।' },
    reports: { title: 'AI टैरो और ज्योतिष रिपोर्ट — Astra द्वारा लिखित', description: 'AI ज्योतिषी Astra द्वारा लिखित AI टैरो, प्रेम और करियर ज्योतिष रिपोर्ट देखें। आपकी कुंडली के अनुसार व्यक्तिगत, केवल आत्म-चिंतन के लिए।' },
    compatibility: { title: 'AI राशि समझौता — Astra दो कुंडलियों का विवरण', description: 'AI ज्योतिषी Astra से दो जन्म कुंडलियों की तुलना कराएं: प्रेम, संवाद और मित्रता — केवल मनोरंजन और आत्म-चिंतन के लिए।' },
    pricing: { title: 'मूल्य — $1 ट्रायल, कभी भी रद्द करें', description: '$1 / 7 दिन का ट्रायल, फिर $9.99/माह या $79.99/वर्ष; या $4.99 से एकल AI रिपोर्ट। USD में बिल, एक टैप में रद्द, 7 दिन की वापसी।' },
    faq: { title: 'सामान्य प्रश्न — Gelstrix AI ज्योतिषी और राशिफल', description: 'AI ज्योतिषी Astra, AI राशिफल कैसे बनते हैं, जन्म डेटा की गोपनीयता, मूल्य और रद्द करने के बारे में उत्तर।' },
    about: { title: 'हमारे बारे में — वैश्विक AI मॉडलों का संबंध', description: 'Gelstrix को Hong Kong Outsmart Technology Company Limited चलाता है, जो चीन और अमेरिका के अग्रणी AI मॉडलों को दुनिया भर के उपयोगकर्ताओं तक पहुँचाता है।' },
    astrology: { title: 'ज्योतिष सीखें: तत्व, ग्रह, भाव और दृष्टि', description: 'AI ज्योतिषी Astra के साथ पश्चिमी ज्योतिष की बुनियादी बातें जानें: राशि तत्व, ग्रह, भाव, दृष्टि और जन्म कुंडली।' },
  },
  bn: {
    home: { title: 'AI জ্যোতিষী ও দৈনিক রাশিফল — Astra-কে জিজ্ঞাসা করুন', description: 'Gelstrix-এর AI জ্যোতিষী Astra-র সাথে পরিচিত হন। আপনার প্রকৃত জন্ম কুণ্ডলি অনুযায়ী AI রাশিফল, AI ট্যারো ও কুণ্ডলি বিশ্লেষণ — কেবল আত্ম-প্রতিফলনের জন্য, ভবিষ্যদ্বাণী নয়।' },
    horoscope: { title: 'AI দৈনিক রাশিফল — আপনার AI জ্যোতিষী Astra', description: 'সব ১২ রাশির আজকের AI রাশিফল পড়ুন। Astra প্রকৃত গ্রহাবস্থান ও AI ব্যবহার করে আপনার জন্য ব্যক্তিগত বিশ্লেষণ লিখে — কেবল আত্ম-প্রতিফলনের জন্য।' },
    reports: { title: 'AI ট্যারো ও জ্যোতিষ রিপোর্ট — Astra-র লেখা', description: 'AI জ্যোতিষী Astra-র লেখা AI ট্যারো, প্রেম ও ক্যারিয়ার রিপোর্ট দেখুন। আপনার কুণ্ডলি অনুযায়ী ব্যক্তিগত, কেবল আত্ম-প্রতিফলনের জন্য।' },
    compatibility: { title: 'AI রাশি মিল — Astra দুই কুণ্ডলি পড়ছে', description: 'AI জ্যোতিষী Astra দিয়ে দুইজনের জন্ম কুণ্ডলি তুলনা করুন: প্রেম, যোগাযোগ ও বন্ধুত্ব — কেবল বিনোদন ও আত্ম-প্রতিফলনের জন্য।' },
    pricing: { title: 'মূল্য — $1 ট্রায়াল, যেকোনো সময় বাতিল', description: '$1 / ৭ দিনের ট্রায়াল, তারপর $9.99/মাস বা $79.99/বছর; অথবা $4.99 থেকে একক AI রিপোর্ট। USD-তে বিল, এক ট্যাপে বাতিল, ৭ দিনের রিফান্ড।' },
    faq: { title: 'সাধারণ প্রশ্ন — Gelstrix AI জ্যোতিষী ও রাশিফল', description: 'AI জ্যোতিষী Astra, AI রাশিফল কীভাবে তৈরি হয়, জন্ম তথ্যের গোপনীয়তা, মূল্য ও বাতিল সম্পর্কে উত্তর।' },
    about: { title: 'আমাদের সম্পর্কে — বৈশ্বিক AI মডেলের সংযোগ', description: 'Gelstrix পরিচালনা করে Hong Kong Outsmart Technology Company Limited, যা চীন ও আমেরিকার শীর্ষ AI মডেল বিশ্বজুড়ে ব্যবহারকারীদের কাছে নিয়ে আসে।' },
    astrology: { title: 'জ্যোতিষ শিখুন: উপাদান, গ্রহ, ভাব ও দৃষ্টি', description: 'AI জ্যোতিষী Astra-র সাথে পশ্চিমা জ্যোতিষের মূল ধারণা জানুন: রাশির উপাদান, গ্রহ, ভাব, দৃষ্টি ও জন্ম কুণ্ডলি।' },
  },
  ur: {
    home: { title: 'AI ماہرِ نجوم اور روزانہ زائچہ — Astra سے پوچھیں', description: 'Gelstrix کے AI ماہرِ نجوم Astra سے ملیں۔ آپ کے اصل پیدائش چارٹ پر مبنی AI زائچہ، AI ٹیراٹ اور چارٹ تجزیہ — صرف خود شناسی کے لیے، پیشین گوئی نہیں۔' },
    horoscope: { title: 'AI روزانہ زائچہ — Astra، آپ کا AI ماہرِ نجوم', description: 'تمام 12 برجوں کا آج کا AI زائچہ پڑھیں۔ Astra اصل سیاری مقامات اور AI کے ذریعے آپ کے لیے ذاتی تجزیہ لکھتا ہے — صرف خود شناسی کے لیے۔' },
    reports: { title: 'AI ٹیراٹ اور نجومی رپورٹس — Astra کی تحریر', description: 'AI ماہرِ نجوم Astra کی لکھی ہوئی AI ٹیراٹ، محبت اور کیریئر رپورٹس دیکھیں۔ آپ کے چارٹ کے مطابق ذاتی، صرف خود شناسی کے لیے۔' },
    compatibility: { title: 'AI برج مطابقت — Astra دو چارٹ پڑھتا ہے', description: 'AI ماہرِ نجوم Astra سے دو پیدائش چارٹ کا موازنہ کروائیں: محبت، رابطہ اور دوستی — صرف تفریح اور خود شناسی کے لیے۔' },
    pricing: { title: 'قیمتیں — $1 ٹرائل، کبھی بھی منسوخ کریں', description: '$1 / 7 دن کا ٹرائل، پھر $9.99/ماہ یا $79.99/سال، یا $4.99 سے واحد AI رپورٹ۔ USD میں بل، ایک ٹیپ میں منسوخی، 7 دن کی واپسی۔' },
    faq: { title: 'عام سوالات — Gelstrix AI ماہرِ نجوم اور زائچہ', description: 'AI ماہرِ نجوم Astra، AI زائچہ کیسے لکھا جاتا ہے، پیدائش ڈیٹا کی رازداری، قیمتیں اور منسوخی کے جوابات۔' },
    about: { title: 'ہمارے بارے میں — عالمی AI ماڈلز کا ربط', description: 'Gelstrix کو Hong Kong Outsmart Technology Company Limited چلاتا ہے، جو چین اور امریکہ کے جدید AI ماڈلز کو دنیا بھر کے صارفین تک پہنچاتا ہے۔' },
    astrology: { title: 'نجوم سیکھیں: عناصر، سیارے، گھر اور زاویے', description: 'AI ماہرِ نجوم Astra کے ساتھ مغربی نجوم کی بنیادیں جانیں: برج عناصر، سیارے، گھر، زاویے اور پیدائش چارٹ۔' },
  },
  id: {
    home: { title: 'Astrologer AI & Horoscope Harian — Tanya Astra', description: 'Kenali Astra, astrologer AI dari Gelstrix. Dapatkan horoscope AI, bacaan tarot AI, dan refleksi bagan kelahiran berdasarkan data kelahiran asli Anda — untuk refleksi diri, bukan ramalan.' },
    horoscope: { title: 'Horoscope Harian AI — Astra, Astrologer AI Anda', description: 'Baca horoscope harian AI untuk ke-12 zodiak. Astra menggabungkan posisi planet nyata dengan AI untuk menulis bacaan personal Anda — untuk refleksi diri, bukan ramalan.' },
    reports: { title: 'Laporan Tarot & Astrologi AI — Ditulis Astra', description: 'Jelajahi laporan tarot AI, cinta, dan karier yang ditulis Astra, astrologer AI Gelstrix. Personal dan lembut berdasarkan bagan Anda — hanya untuk refleksi diri.' },
    compatibility: { title: 'Kecocokan Zodiak AI — Astra Membaca Dua Bagan', description: 'Bandingkan dua bagan kelahiran bersama Astra, astrologer AI. Pahami dinamika cinta, komunikasi, dan persahabatan untuk refleksi diri dan hiburan.' },
    pricing: { title: 'Harga — Uji Coba $1, Batal Kapan Saja', description: 'Mulai dengan uji coba $1 / 7 hari, lalu $9.99/bulan atau $79.99/tahun, atau beli laporan AI satuan mulai $4.99. Tagihan USD, batal sekali ketuk, refund 7 hari.' },
    faq: { title: 'FAQ — Astrologer AI Gelstrix & Horoscope', description: 'Jawaban tentang Astra si astrologer AI, cara penulisan horoscope AI, privasi data kelahiran, harga, dan pembatalan.' },
    about: { title: 'Tentang Kami — Menghubungkan Model AI Global', description: 'Gelstrix dioperasikan oleh Hong Kong Outsmart Technology Company Limited, perusahaan layanan AI baru berbasis di Hong Kong, China, yang menghubungkan model AI terkemuka dari China dan AS untuk pengguna dunia.' },
    astrology: { title: 'Belajar Astrologi: Elemen, Planet, Rumah & Aspek', description: 'Panduan pemula astrologi Barat bersama Astra, astrologer AI: elemen zodiak, planet, rumah, aspek, dan bagan kelahiran untuk refleksi diri.' },
  },
  ms: {
    home: { title: 'Ahli Nujum AI & Horoskop Harian — Tanya Astra', description: 'Kenali Astra, ahli nujum AI Gelstrix. Dapatkan horoskop AI, bacaan tarot AI dan refleksi carta kelahiran berdasarkan data sebenar anda — untuk refleksi diri, bukan ramalan.' },
    horoscope: { title: 'Horoskop Harian AI — Astra, Ahli Nujum AI Anda', description: 'Baca horoskop harian AI untuk semua 12 zodiak. Astra menggabungkan kedudukan planet sebenar dengan AI untuk bacaan peribadi — untuk refleksi diri, bukan ramalan.' },
    reports: { title: 'Laporan Tarot & Astrologi AI — Ditulis Astra', description: 'Terokai laporan tarot AI, cinta dan kerjaya yang ditulis Astra, ahli nujum AI Gelstrix. Peribadi berdasarkan carta anda — hanya untuk refleksi diri.' },
    compatibility: { title: 'Keserasian Zodiak AI — Astra Membaca Dua Carta', description: 'Bandingkan dua carta kelahiran dengan Astra, ahli nujum AI. Fahami dinamik cinta, komunikasi dan persahabatan untuk refleksi diri.' },
    pricing: { title: 'Harga — Percubaan $1, Batal Bila-Bila Masa', description: 'Mula dengan percubaan $1 / 7 hari, kemudian $9.99/bulan atau $79.99/tahun, atau beli laporan AI tunggal dari $4.99. Bil USD, batal satu ketuk, refund 7 hari.' },
    faq: { title: 'Soalan Lazim — Ahli Nujum AI Gelstrix & Horoskop', description: 'Jawapan tentang Astra, cara horoskop AI ditulis, privasi data kelahiran, harga dan pembatalan.' },
    about: { title: 'Tentang Kami — Menghubungkan Model AI Global', description: 'Gelstrix dikendalikan oleh Hong Kong Outsmart Technology Company Limited, syarikat perkhidmatan AI baharu di Hong Kong, China, menghubungkan model AI terkemuka China dan AS untuk pengguna seluruh dunia.' },
    astrology: { title: 'Belajar Astrologi: Unsur, Planet, Rumah & Aspek', description: 'Panduan asas astrologi Barat bersama Astra: unsur zodiak, planet, rumah, aspek dan carta kelahiran untuk refleksi diri.' },
  },
  th: {
    home: { title: 'นักโหราศาสตร์ AI และดวงชะตารายวัน — ถาม Astra', description: 'ทำความรู้จัก Astra นักโหราศาสตร์ AI ของ Gelstrix รับดวงชะตา AI การอ่านไพ่ทาโรต์ AI และการวิเคราะห์ดวงเกิดจากข้อมูลจริงของคุณ — เพื่อการสะท้อนตนเอง ไม่ใช่การทำนาย' },
    horoscope: { title: 'ดวงชะตารายวัน AI — Astra นักโหราศาสตร์ AI ของคุณ', description: 'อ่านดวงชะตารายวัน AI ของทั้ง 12 ราศี Astra ผสานตำแหน่งดาวจริงกับ AI เพื่อเขียนคำอ่านเฉพาะคุณ — เพื่อการสะท้อนตนเอง ไม่ใช่การทำนาย' },
    reports: { title: 'รายงานไพ่ทาโรต์และโหราศาสตร์ AI — โดย Astra', description: 'สำรวจรายงานไพ่ทาโรต์ AI ความรักและอาชีพที่เขียนโดย Astra นักโหราศาสตร์ AI เฉพาะตามดวงของคุณ — เพื่อการสะท้อนตนเอง' },
    compatibility: { title: 'ความเข้ากันได้ของราศี AI — Astra อ่านสองดวง', description: 'ให้ Astra นักโหราศาสตร์ AI เปรียบเทียบดวงเกิดสองใบ เพื่อเข้าใจความรัก การสื่อสาร และมิตรภาพ — เพื่อความบันเทิงและการสะท้อนตนเอง' },
    pricing: { title: 'ราคา — ทดลอง $1 ยกเลิกได้ทุกเมื่อ', description: 'เริ่มด้วยทดลอง $1 / 7 วัน แล้ว $9.99/เดือน หรือ $79.99/ปี หรือซื้อรายงาน AI รายครั้งเริ่ม $4.99 เรียกเก็บ USD ยกเลิกแตะเดียว คืนเงิน 7 วัน' },
    faq: { title: 'คำถามที่พบบ่อย — นักโหราศาสตร์ AI Gelstrix และดวงชะตา', description: 'คำตอบเกี่ยวกับ Astra วิธีเขียนดวงชะตา AI ความเป็นส่วนตัวของข้อมูลเกิด ราคา และการยกเลิก' },
    about: { title: 'เกี่ยวกับเรา — เชื่อมต่อโมเดล AI ระดับโลก', description: 'Gelstrix ดำเนินการโดย Hong Kong Outsmart Technology Company Limited บริษัทให้บริการ AI แห่งใหม่ในฮ่องกง จีน เชื่อมต่อโมเดล AI ชั้นนำจากจีนและสหรัฐอเมริกาสำหรับผู้ใช้ทั่วโลก' },
    astrology: { title: 'เรียนรู้โหราศาสตร์: ธาตุ ดาว เรือน และมุม', description: 'คู่มือโหราศาสตร์ตะวันตกเบื้องต้นกับ Astra นักโหราศาสตร์ AI: ธาตุประจำราศี ดาว เรือน มุม และดวงเกิด เพื่อการสะท้อนตนเอง' },
  },
  vi: {
    home: { title: 'Astrologer AI & Horoscope Hàng Ngày — Hỏi Astra', description: 'Gặp Astra, astrologer AI của Gelstrix. Nhận horoscope AI, bài tarot AI và phân tích bản đồ sao dựa trên dữ liệu sinh thực của bạn — chỉ để tự suy ngẫm, không phải dự đoán.' },
    horoscope: { title: 'Horoscope Hàng Ngày AI — Astra, Astrologer AI Của Bạn', description: 'Đọc horoscope hằng ngày AI cho cả 12 cung hoàng đạo. Astra kết hợp vị trí hành tinh thực với AI để viết bài riêng cho bạn — chỉ để tự suy ngẫm.' },
    reports: { title: 'Báo Cáo Tarot & Chiêm Tinh AI — Do Astra Viết', description: 'Khám phá báo cáo tarot AI, tình yêu và sự nghiệp do Astra, astrologer AI của Gelstrix viết riêng theo bản đồ sao của bạn — chỉ để tự suy ngẫm.' },
    compatibility: { title: 'Độ Hợp Cung Hoàng Đạo AI — Astra Đọc Hai Bản Đồ', description: 'So sánh hai bản đồ sao cùng Astra, astrologer AI. Hiểu động lực tình yêu, giao tiếp và tình bạn để tự suy ngẫm và giải trí.' },
    pricing: { title: 'Bảng Giá — Dùng Thử $1, Hủy Bất Cứ Lúc Nào', description: 'Bắt đầu với gói thử $1 / 7 ngày, sau đó $9.99/tháng hoặc $79.99/năm, hoặc mua lẻ báo cáo AI từ $4.99. Thanh toán USD, hủy một chạm, hoàn tiền 7 ngày.' },
    faq: { title: 'Câu Hỏi Thường Gặp — Astrologer AI Gelstrix & Horoscope', description: 'Giải đáp về Astra, cách viết horoscope AI, quyền riêng tư dữ liệu sinh, bảng giá và cách hủy gói.' },
    about: { title: 'Về Chúng Tôi — Kết Nối Các Mô Hình AI Toàn Cầu', description: 'Gelstrix được vận hành bởi Hong Kong Outsmart Technology Company Limited, công ty dịch vụ AI mới tại Hồng Kông, Trung Quốc, kết nối mô hình AI hàng đầu từ Trung Quốc và Hoa Kỳ cho người dùng toàn cầu.' },
    astrology: { title: 'Học Chiêm Tinh: Nguyên Tố, Hành Tinh, Cung & Góc', description: 'Cẩm nang chiêm tinh phương Tây cơ bản cùng Astra: nguyên tố, hành tinh, cung nhà, góc chiếu và bản đồ sao để tự suy ngẫm.' },
  },
  fil: {
    home: { title: 'AI Astrologer at Araw-araw na Horoscope — Tanungin si Astra', description: 'Kilalanin si Astra, ang AI astrologer ng Gelstrix. Kumuha ng AI horoscope, AI tarot reading at birth-chart reflection batay sa totoong data ng kapanganakan mo — para sa pagmumuni-muni, hindi hula.' },
    horoscope: { title: 'AI Daily Horoscope — Astra, ang Iyong AI Astrologer', description: 'Basahin ang AI horoscope ngayong araw para sa lahat ng 12 zodiac sign. Pinagsasama ni Astra ang totoong posisyon ng planeta at AI para sa personal na babasahin — para sa pagmumuni-muni, hindi hula.' },
    reports: { title: 'AI Tarot & Astrology Reports — Sinusulat ni Astra', description: 'Tuklasin ang AI tarot, pag-ibig at career astrology reports na sinusulat ni Astra, ang AI astrologer ng Gelstrix. Personal ayon sa tsart mo — para lamang sa pagmumuni-muni.' },
    compatibility: { title: 'AI Zodiac Compatibility — Binabasa ni Astra ang Dalawang Tsart', description: 'Ipagkompare ang dalawang birth chart kay Astra, ang AI astrologer. Unawain ang pag-ibig, komunikasyon at pagkakaibigan para sa pagmumuni-muni at libangan.' },
    pricing: { title: 'Presyo — $1 Trial, Puwedeng Kanselahin Anytime', description: 'Magsimula sa $1 / 7-araw na trial, pagkatapos $9.99/buwan o $79.99/taon, o bumili ng iisang AI report mula $4.99. USD billing, isang tapik para kanselahin, 7-araw na refund.' },
    faq: { title: 'FAQ — Gelstrix AI Astrologer at Horoscope', description: 'Mga sagot tungkol kay Astra na AI astrologer, paano sinusulat ang AI horoscope, privacy ng birth data, presyo at pagkansela.' },
    about: { title: 'Tungkol Sa Amin — Nag-uugnay ng Pandaigdigang AI Models', description: 'Pinapatakbo ang Gelstrix ng Hong Kong Outsmart Technology Company Limited, isang bagong AI services company sa Hong Kong, China, na nag-uugnay ng nangungunang AI models ng China at US para sa mga gumagamit sa buong mundo.' },
    astrology: { title: 'Matuto ng Astrolohiya: Elements, Planets, Houses & Aspects', description: 'Panimulang gabay sa Western astrology kasama si Astra: zodiac elements, planeta, bahay, aspeto at birth chart para sa pagmumuni-muni.' },
  },
  ar: {
    home: { title: 'منجم ذكاء اصطناعي وأبراج يومية — اسأل أسترا', description: 'تعرّف على أسترا، منجم Gelstrix بالذكاء الاصطناعي. احصل على برج AI وبطاقات تاروت AI وتأمل في خريطة ميلادك الحقيقية — للتأمل الذاتي فقط، لا للتنبؤ.' },
    horoscope: { title: 'الأبراج اليومية بالذكاء الاصطناعي — أسترا، منجمك الذكي', description: 'اقرأ برج اليوم بالذكاء الاصطناعي لجميع الأبراج الاثني عشر. تجمع أسترا بين مواقع الكواكب الحقيقية والذكاء الاصطناعي لتكتب قراءة شخصية للتأمل الذاتي.' },
    reports: { title: 'تقارير التاروت والتنجيم بالذكاء الاصطناعي — بقلم أسترا', description: 'استكشف تقارير تاروت AI والحب والمهنة التي كتبها أسترا، منجم Gelstrix الذكي، استنادًا إلى خريطة ميلادك — للتأمل الذاتي فقط.' },
    compatibility: { title: 'توافق الأبراج بالذكاء الاصطناعي — أسترا يقرأ خريطتين', description: 'قارن خريطتي ميلاد مع أسترا، منجم الذكاء الاصطناعي، لفهم الحب والتواصل والصداقة — للترفيه والتأمل الذاتي.' },
    pricing: { title: 'الأسعار — تجربة $1 وإلغاء في أي وقت', description: 'ابدأ بتجربة $1 / 7 أيام، ثم $9.99/شهريًا أو $79.99/سنويًا، أو اشترِ تقارير AI منفردة من $4.99. الفوترة بالدولار، إلغاء بلمسة واحدة، استرداد خلال 7 أيام.' },
    faq: { title: 'الأسئلة الشائعة — منجم Gelstrix والأبراج', description: 'إجابات عن أسترا منجم الذكاء الاصطناعي، كيف تُكتب الأبراج، خصوصية بيانات الميلاد، الأسعار والإلغاء.' },
    about: { title: 'من نحن — نربط نماذج الذكاء الاصطناعي العالمية', description: 'تُدير Gelstrix شركة Hong Kong Outsmart Technology Company Limited، وهي شركة خدمات AI جديدة مقرها هونغ كونغ، الصين، تربط نماذج AI الرائدة من الصين والولايات المتحدة بمستخدمين حول العالم.' },
    astrology: { title: 'تعلّم التنجيم: العناصر والكواكب والبيوت والزوايا', description: 'دليل مبسّط للتنجيم الغربي مع أسترا: عناصر الأبراج والكواكب والبيوت وزوايا الطالع وخريطة الميلاد للتأمل الذاتي.' },
  },
  sw: {
    home: { title: 'Mnajimu wa AI na Horoskopi ya Kila Siku — Muulize Astra', description: 'Kutana na Astra, mnajimu wa AI wa Gelstrix. Pata horoskopi ya AI, usomaji wa tarot wa AI na tafakari ya chati yako halisi ya kuzaliwa — kwa kujitafakari tu, si ubashiri.' },
    horoscope: { title: 'Horoskopi ya Kila Siku ya AI — Astra, Mnajimu Wako wa AI', description: 'Soma horoskopi ya leo ya AI kwa ishara zote 12 za zodiac. Astra huchanganya nafasi halisi za sayari na AI kuandika usomaji wako binafsi — kwa kujitafakari tu.' },
    reports: { title: 'Ripoti za Tarot na Unajimu wa AI — Zimeandikwa na Astra', description: 'Gundua ripoti za tarot ya AI, upendo na taaluma zilizoandikwa na Astra, mnajimu wa AI wa Gelstrix, kulingana na chati yako — kwa kujitafakari tu.' },
    compatibility: { title: 'Ulinganifu wa Zodiac wa AI — Astra Anasoma Chati Mbili', description: 'Linganisha chati mbili za kuzaliwa na Astra, mnajimu wa AI. Elewa mienendo ya upendo, mawasiliano na urafiki kwa kujitafakari na burudani.' },
    pricing: { title: 'Bei — Jaribio la $1, Ghairi Wakati Wowote', description: 'Anza na jaribio la $1 / siku 7, kisha $9.99/mwezi au $79.99/mwaka, au nunua ripoti moja ya AI kuanzia $4.99. Malipo kwa USD, kughairi kwa kubofya mara moja, marejesho ya siku 7.' },
    faq: { title: 'Maswali Yanayoulizwa Mara kwa Mara — Mnajimu wa AI Gelstrix', description: 'Majibu kuhusu Astra mnajimu wa AI, jinsi horoskopi za AI zinavyoandikwa, faragha ya data ya kuzaliwa, bei na kughairi.' },
    about: { title: 'Kuhusu Sisi — Kuunganisha Miundo ya AI Duniani', description: 'Gelstrix inaendeshwa na Hong Kong Outsmart Technology Company Limited, kampuni mpya ya huduma za AI yenye makao Hong Kong, China, inayounganisha miundo bora ya AI kutoka China na Marekani kwa watumiaji duniani kote.' },
    astrology: { title: 'Jifunze Unajimu: Vipengele, Sayari, Nyumba na Pembe', description: 'Mwongozo wa kuanzia wa unajimu wa Magharibi na Astra: vipengele vya zodiac, sayari, nyumba, pembe na chati ya kuzaliwa kwa kujitafakari.' },
  },
  es: {
    home: { title: 'Astrólogo IA y Horóscopo Diario — Pregunta a Astra', description: 'Conoce a Astra, el astrólogo IA de Gelstrix. Obtén un horóscopo IA, una lectura de tarot IA y una reflexión de tu carta natal real — solo para introspección, no como predicción.' },
    horoscope: { title: 'Horóscopo Diario IA — Astra, tu Astrólogo IA', description: 'Lee el horóscopo diario IA de los 12 signos del zodiaco. Astra combina posiciones planetarias reales con IA para escribir una lectura personal — para introspección, no predicción.' },
    reports: { title: 'Informes de Tarot y Astrología IA — Escritos por Astra', description: 'Explora informes de tarot IA, amor y carrera escritos por Astra, el astrólogo IA de Gelstrix, a partir de tu carta natal — solo para introspección.' },
    compatibility: { title: 'Compatibilidad Zodiacal IA — Astra Lee Dos Cartas', description: 'Compara dos cartas natales con Astra, el astrólogo IA. Comprende el amor, la comunicación y la amistad para introspección y entretenimiento.' },
    pricing: { title: 'Precios — Prueba de $1, Cancela Cuando Quieras', description: 'Empieza con una prueba de $1 / 7 días, luego $9.99/mes o $79.99/año, o compra informes IA individuales desde $4.99. Facturación en USD, cancelación con un toque, reembolso de 7 días.' },
    faq: { title: 'Preguntas Frecuentes — Astrólogo IA Gelstrix y Horóscopos', description: 'Respuestas sobre Astra el astrólogo IA, cómo se escriben los horóscopos IA, privacidad de datos de nacimiento, precios y cancelación.' },
    about: { title: 'Sobre Nosotros — Conectando Modelos de IA Globales', description: 'Gelstrix opera bajo Hong Kong Outsmart Technology Company Limited, una nueva empresa de servicios de IA con sede en Hong Kong, China, que conecta modelos de IA líderes de China y EE. UU. para usuarios de todo el mundo.' },
    astrology: { title: 'Aprende Astrología: Elementos, Planetas, Casas y Aspectos', description: 'Guía introductoria de astrología occidental con Astra, astrólogo IA: elementos, planetas, casas, aspectos y carta natal para introspección.' },
  },
  pt: {
    home: { title: 'Astrólogo de IA e Horóscopo Diário — Pergunte à Astra', description: 'Conheça Astra, a astróloga de IA da Gelstrix. Receba um horóscopo de IA, leitura de tarô de IA e reflexão do mapa natal real — apenas para autorreflexão, não previsão.' },
    horoscope: { title: 'Horóscopo Diário de IA — Astra, Sua Astróloga de IA', description: 'Leia o horóscopo diário de IA dos 12 signos. Astra combina posições planetárias reais com IA para escrever uma leitura pessoal — para autorreflexão, não previsão.' },
    reports: { title: 'Relatórios de Tarô e Astrologia de IA — Por Astra', description: 'Explore relatórios de tarô de IA, amor e carreira escritos por Astra, a astróloga de IA da Gelstrix, a partir do seu mapa natal — apenas para autorreflexão.' },
    compatibility: { title: 'Compatibilidade de Signos de IA — Astra Lê Dois Mapas', description: 'Compare dois mapas natais com Astra, a astróloga de IA. Entenda amor, comunicação e amizade para autorreflexão e entretenimento.' },
    pricing: { title: 'Preços — Teste de $1, Cancele Quando Quiser', description: 'Comece com teste de $1 / 7 dias, depois $9.99/mês ou $79.99/ano, ou compre relatórios de IA avulsos a partir de $4.99. Cobrança em USD, cancelamento em um toque, reembolso de 7 dias.' },
    faq: { title: 'Perguntas Frequentes — Astróloga de IA Gelstrix e Horóscopos', description: 'Respostas sobre Astra, como os horóscopos de IA são escritos, privacidade dos dados de nascimento, preços e cancelamento.' },
    about: { title: 'Sobre Nós — Conectando Modelos de IA Globais', description: 'A Gelstrix é operada pela Hong Kong Outsmart Technology Company Limited, uma nova empresa de serviços de IA sediada em Hong Kong, China, conectando modelos de IA líderes da China e dos EUA para usuários do mundo todo.' },
    astrology: { title: 'Aprenda Astrologia: Elementos, Planetas, Casas e Aspectos', description: 'Guia introdutório de astrologia ocidental com Astra: elementos, planetas, casas, aspectos e mapa natal para autorreflexão.' },
  },
  fr: {
    home: { title: 'Astrologue IA et Horoscope Quotidien — Demandez à Astra', description: 'Découvrez Astra, l’astrologue IA de Gelstrix. Obtenez un horoscope IA, une lecture de tarot IA et une réflexion sur votre thème natal réel — pour l’introspection uniquement, sans prédiction.' },
    horoscope: { title: 'Horoscope Quotidien IA — Astra, Votre Astrologue IA', description: 'Lisez l’horoscope IA du jour pour les 12 signes du zodiaque. Astra associe positions planétaires réelles et IA pour écrire une lecture personnelle — pour introspection, non prédiction.' },
    reports: { title: 'Rapports de Tarot et d’Astrologie IA — Par Astra', description: 'Explorez les rapports de tarot IA, amour et carrière écrits par Astra, l’astrologue IA de Gelstrix, selon votre thème natal — pour introspection uniquement.' },
    compatibility: { title: 'Compatibilité Astrologique IA — Astra Lit Deux Thèmes', description: 'Comparez deux thèmes nataux avec Astra, l’astrologue IA. Comprenez l’amour, la communication et l’amitié pour introspection et divertissement.' },
    pricing: { title: 'Tarifs — Essai à $1, Annulable à Tout Moment', description: 'Commencez par un essai de $1 / 7 jours, puis $9.99/mois ou $79.99/an, ou achetez des rapports IA à l’unité dès $4.99. Facturation USD, annulation en un clic, remboursement 7 jours.' },
    faq: { title: 'FAQ — Astrologue IA Gelstrix et Horoscopes', description: 'Réponses sur Astra l’astrologue IA, la rédaction des horoscopes IA, la confidentialité des données de naissance, les tarifs et l’annulation.' },
    about: { title: 'À Propos — Relier les Modèles d’IA Mondiaux', description: 'Gelstrix est exploité par Hong Kong Outsmart Technology Company Limited, une nouvelle société de services IA basée à Hong Kong, Chine, reliant les modèles d’IA de pointe de Chine et des États-Unis aux utilisateurs du monde entier.' },
    astrology: { title: 'Apprendre l’Astrologie : Éléments, Planètes, Maisons & Aspects', description: 'Guide débutant d’astrologie occidentale avec Astra : éléments, planètes, maisons, aspects et thème natal pour introspection.' },
  },
  de: {
    home: { title: 'KI-Astrologe & Tageshoroskop — Frag Astra', description: 'Lerne Astra kennen, den KI-Astrologen von Gelstrix. Erhalte ein KI-Horoskop, eine KI-Tarotlesung und eine Reflexion deines echten Geburtshoroskops — nur zur Selbstreflexion, keine Vorhersage.' },
    horoscope: { title: 'KI-Tageshoroskop — Astra, Dein KI-Astrologe', description: 'Lies das KI-Tageshoroskop für alle 12 Sternzeichen. Astra verbindet echte Planetenpositionen mit KI zu einer persönlichen Lesung — zur Selbstreflexion, nicht als Vorhersage.' },
    reports: { title: 'KI-Tarot- & Astrologieberichte — Von Astra', description: 'Entdecke KI-Tarot-, Liebes- und Karriereberichte von Astra, dem KI-Astrologen von Gelstrix, basierend auf deinem Geburtshoroskop — nur zur Selbstreflexion.' },
    compatibility: { title: 'KI-Sternzeichenkompatibilität — Astra Liest Zwei Horoskope', description: 'Vergleiche zwei Geburtshoroskope mit Astra, dem KI-Astrologen. Verstehe Liebe, Kommunikation und Freundschaft zur Selbstreflexion und Unterhaltung.' },
    pricing: { title: 'Preise — 1-$ Test, Jederzeit Kündbar', description: 'Starte mit 7 Tagen für $1, danach $9.99/Monat oder $79.99/Jahr, oder kaufe einzelne KI-Berichte ab $4.99. Abrechnung in USD, Kündigung mit einem Klick, 7 Tage Rückerstattung.' },
    faq: { title: 'FAQ — Gelstrix KI-Astrologe & Horoskope', description: 'Antworten zu Astra dem KI-Astrologen, zur Entstehung von KI-Horoskopen, Datenschutz, Preisen und Kündigung.' },
    about: { title: 'Über Uns — Globale KI-Modelle Verbunden', description: 'Gelstrix wird von Hong Kong Outsmart Technology Company Limited betrieben, einem neuen KI-Dienstleister mit Sitz in Hongkong, China, der führende KI-Modelle aus China und den USA für Nutzer weltweit verbindet.' },
    astrology: { title: 'Astrologie Lernen: Elemente, Planeten, Häuser & Aspekte', description: 'Einsteigerleitfaden zur westlichen Astrologie mit Astra: Elemente, Planeten, Häuser, Aspekte und Geburtshoroskop zur Selbstreflexion.' },
  },
  tr: {
    home: { title: 'Yapay Zekâ Astrologu ve Günlük Burç — Astra’ya Sor', description: 'Gelstrix’in yapay zekâ astrologu Astra ile tanışın. Gerçek doğum haritanıza göre AI burç yorumu, AI tarot ve harita analizi — yalnızca öz değerlendirme için, kehanet değil.' },
    horoscope: { title: 'AI Günlük Burç Yorumu — Astra, Yapay Zekâ Astrologunuz', description: '12 burcun bugünkü AI burç yorumunu okuyun. Astra gerçek gezegen konumlarını yapay zekâyla birleştirerek size özel yorum yazar — öz değerlendirme için, tahmin değil.' },
    reports: { title: 'AI Tarot ve Astroloji Raporları — Astra Tarafından', description: 'Astra, Gelstrix’in yapay zekâ astrologu tarafından doğum haritanıza göre yazılan AI tarot, aşk ve kariyer raporlarını keşfedin — yalnızca öz değerlendirme için.' },
    compatibility: { title: 'AI Burç Uyumu — Astra İki Haritayı Okuyor', description: 'Yapay zekâ astrologu Astra ile iki doğum haritasını karşılaştırın: aşk, iletişim ve arkadaşlık — eğlence ve öz değerlendirme için.' },
    pricing: { title: 'Fiyatlandırma — $1 Deneme, İstediğiniz Zaman İptal', description: '$1 / 7 gün deneme, ardından $9.99/ay veya $79.99/yıl; ya da $4.99’dan tekil AI raporu. USD faturalandırma, tek dokunuşla iptal, 7 gün iade.' },
    faq: { title: 'SSS — Gelstrix Yapay Zekâ Astrologu ve Burçlar', description: 'Astra, AI burç yorumlarının nasıl yazıldığı, doğum verisi gizliliği, fiyatlar ve iptal hakkında yanıtlar.' },
    about: { title: 'Hakkımızda — Küresel AI Modellerini Bağlıyoruz', description: 'Gelstrix, Hong Kong, Çin merkezli yeni bir AI hizmet şirketi olan Hong Kong Outsmart Technology Company Limited tarafından işletilir; Çin ve ABD’nin önde gelen AI modellerini dünya kullanıcılarına bağlar.' },
    astrology: { title: 'Astrolojiyi Öğrenin: Elementler, Gezegenler, Evler & Açılar', description: 'Astra ile batı astrolojisine giriş: burç elementleri, gezegenler, evler, açılar ve doğum haritası — öz değerlendirme için.' },
  },
  ja: {
    home: { title: 'AI占星術師と毎日の星座占い — Astraに聞く', description: 'GelstrixのAI占星術師「Astra」をご紹介。実際の出生図をもとにAI星座占い・AIタロット・出生図リフレクションをお届けします。自己内省のためのもので、予言ではありません。' },
    horoscope: { title: 'AI毎日星座占い — Astra、あなたのAI占星術師', description: '12星座すべての今日のAI占いをお読みください。Astraが実際の惑星位置とAIを組み合わせ、あなたのためにパーソナルな文章を書きます。自己内省用で、予測ではありません。' },
    reports: { title: 'AIタロット＆占星術レポート — Astra監修', description: 'AI占星術師Astraが出生図に基づいて書くAIタロット・恋愛・キャリアレポート。自己内省のためのやさしい読み物です。' },
    compatibility: { title: 'AI星座相性 — Astraが2つの出生図を読む', description: 'AI占星術師Astraが2人の出生図を比較。恋愛・コミュニケーション・友情の相性を、自己内省と娯楽のために読み解きます。' },
    pricing: { title: '料金 — $1トライアル、いつでも解約可', description: '$1 / 7日トライアル後は$9.99/月または$79.99/年、単発AIレポートは$4.99から。USD請求、ワンタップ解約、7日間返金保証。' },
    faq: { title: 'よくある質問 — Gelstrix AI占星術師と星座占い', description: 'AI占星術師Astra、AI占いの仕組み、出生データのプライバシー、料金・解約についての回答。' },
    about: { title: '私たちについて — 世界のAIモデルをつなぐ', description: 'Gelstrixは中国香港を拠点とする新しいAIサービス企業 Hong Kong Outsmart Technology Company Limited が運営。中国と米国の先進AIモデルを世界中のユーザーへ届けます。' },
    astrology: { title: '占星術を学ぶ：四大元素・惑星・ハウス・アスペクト', description: 'AI占星術師Astraと学ぶ西洋占星術の基礎：星座の元素、惑星、ハウス、アスペクト、出生図。自己内省のために。' },
  },
}

// 其余低音量语言：用母语名标注，避免 32 种语言全部显示完全相同的英文 title
import { LANG_LABEL_NATIVE } from '@/lib/i18n'

const BASE_KEYWORDS: Record<MetaPageKey, string[]> = {
  home: ['AI astrologer', 'AI horoscope', 'AI tarot reading', 'daily horoscope', 'birth chart'],
  horoscope: ['AI daily horoscope', 'horoscope today', 'daily horoscope', 'AI astrologer', 'zodiac signs'],
  reports: ['AI tarot reading', 'AI astrology report', 'tarot card meanings', 'love horoscope', 'career horoscope'],
  compatibility: ['zodiac compatibility', 'love compatibility', 'AI astrologer', 'birth chart compatibility'],
  pricing: ['AI horoscope pricing', '$1 trial', 'cancel anytime', 'AI tarot report'],
  faq: ['AI horoscope FAQ', 'AI astrologer', 'birth chart privacy', 'horoscope refund'],
  about: ['AI astrology company', 'Hong Kong Outsmart Technology Company Limited', 'global AI models'],
  astrology: ['learn astrology', 'zodiac elements', 'birth chart houses', 'planetary aspects'],
}

export async function pageMetadata(key: MetaPageKey): Promise<Metadata> {
  const locale = await currentLocale()
  const base = EN[key]
  const local = LOCALIZED[locale]?.[key]
  const title = local?.title || (locale === 'en' ? base.title : `${base.title} (${LANG_LABEL_NATIVE[locale]})`)
  const description = local?.description || base.description
  return {
    title,
    description,
    keywords: [...BASE_KEYWORDS[key], ...(local ? [title] : [])],
    openGraph: {
      title,
      description,
      locale: OG_LOCALE[locale],
    },
    twitter: { title, description },
  }
}
