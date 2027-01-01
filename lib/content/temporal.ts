// 月度 / 年度运势数据层：本地确定性生成，零 API 调用、零延迟、永不空白。
// 思路与配对评分一致：星座特质 + 时间 + 多语言模板组合出有信息量的内容。
// 文案：温和二次元语气，面向海外年轻用户；不写可验证的具体事件断言。
//
// 多语言说明：此前只有 en/zh 两套模板，导致 /id、/ar、/sw、/ms 等 URL 下渲染的
// 是同一份英文正文 —— 搜索引擎会判为重复内容，本地语言长尾词也拿不到排名。
// 现在补齐 id / ms / ar / sw 四种重点市场语言，与 SIGN_TRAITS 的语言保持一致。
import { SIGN_TRAITS, signName as localizedSignName, type SignKey } from '../astrology/signs'

export type TemporalSection = { label: string; body: string }
export type TemporalReading = {
  headline: string
  energy: string
  sections: TemporalSection[]
  lucky: string
}

function hash(input: string): number {
  let h = 2166136261
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

const MONTHS: Record<string, string[]> = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  zh: ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'],
  id: ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'],
  ms: ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'],
  ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
  sw: ['Januari', 'Februari', 'Machi', 'Aprili', 'Mei', 'Juni', 'Julai', 'Agosti', 'Septemba', 'Oktoba', 'Novemba', 'Desemba'],
}

// 每月一个「季节能量」主题，让不同月份内容有区分度
const THEMES: Record<string, string[]> = {
  en: [
    'a fresh start and quiet planning', 'warming connections and small joys', 'momentum and new ideas',
    'steady growth and practical steps', 'a lighter, more social mood', 'reflection and gentle recalibration',
    'confidence and creative spark', 'a slower, more intentional pace', 'focus and fresh routines',
    'balance and honest conversation', 'deeper bonds and shared moments', 'celebration and looking ahead',
  ],
  zh: [
    '新的开始与安静的规划', '回暖的关系与小确幸', '前进的动力与新点子',
    '稳步成长与务实步伐', '更轻盈、更爱社交的心情', '反思与温柔的调整',
    '自信与创造的火花', '更慢、更有意识的节奏', '专注与新的日常',
    '平衡与坦诚的对话', '更深的羁绊与共处时光', '庆祝与展望未来',
  ],
  id: [
    'awal yang baru dan perencanaan yang tenang', 'hubungan yang menghangat dan sukacita kecil', 'momentum dan ide-ide baru',
    'pertumbuhan stabil dan langkah praktis', 'suasana hati yang lebih ringan dan sosial', 'refleksi dan penyesuaian yang lembut',
    'kepercayaan diri dan percikan kreatif', 'tempo yang lebih lambat dan penuh kesadaran', 'fokus dan rutinitas baru',
    'keseimbangan dan percakapan yang jujur', 'ikatan yang lebih dalam dan momen bersama', 'perayaan dan menatap ke depan',
  ],
  ms: [
    'permulaan baharu dan perancangan yang tenang', 'hubungan yang menghangat dan kegembiraan kecil', 'momentum dan idea baharu',
    'pertumbuhan stabil dan langkah praktikal', 'suasana hati yang lebih ringan dan sosial', 'refleksi dan penyesuaian yang lembut',
    'keyakinan diri dan percikan kreatif', 'tempo yang lebih perlahan dan penuh kesedaran', 'fokus dan rutin baharu',
    'keseimbangan dan perbualan yang jujur', 'ikatan yang lebih mendalam dan detik bersama', 'sambutan dan memandang ke hadapan',
  ],
  ar: [
    'بداية جديدة وتخطيط هادئ', 'علاقات دافئة وأفراح صغيرة', 'زخم وأفكار جديدة',
    'نمو ثابت وخطوات عملية', 'مزاج أخف وأكثر اجتماعية', 'تأمل وإعادة ضبط لطيفة',
    'ثقة بالنفس وشرارة إبداعية', 'إيقاع أبطأ وأكثر وعيًا', 'تركيز وعادات جديدة',
    'توازن وحوار صادق', 'روابط أعمق ولحظات مشتركة', 'احتفال ونظرة إلى الأمام',
  ],
  sw: [
    'mwanzo mpya na mipango ya utulivu', 'uhusiano unaoendelea na furaha ndogo', 'kasi na mawazo mapya',
    'ukuaji thabiti na hatua za vitendo', 'hali ya roho nyepesi na ya kijamii', 'tafakari na marekebisho laini',
    'kujiamini na cheche za ubunifu', 'muda wa polepole na wenye nia', 'umakini na ratiba mpya',
    'usawa na mazungumzo ya kweli', 'mahusiano ya kina na nyakati za pamoja', 'sherehe na kutazama mbele',
  ],
}

// 年运主题词（按 seed 选一）
const YEAR_THEMES: Record<string, string[]> = {
  en: ['self-discovery', 'deeper connections', 'steady building', 'brave new tries', 'inner growth'],
  zh: ['自我探索', '关系升温', '稳步积累', '勇敢尝试', '内在成长'],
  id: ['penemuan diri', 'hubungan yang lebih dalam', 'pembanguan yang stabil', 'percobaan baru yang berani', 'pertumbuhan batin'],
  ms: ['penemuan diri', 'hubungan yang lebih mendalam', 'pembinaan yang stabil', 'percubaan baharu yang berani', 'pertumbuhan dalaman'],
  ar: ['اكتشاف الذات', 'علاقات أعمق', 'بناء ثابت', 'محاولات جديدة شجاعة', 'نمو داخلي'],
  sw: ['kugundua ubinafsi', 'mahusiano ya kina', 'ujenzi thabiti', 'majaribio mapya ya ujasiri', 'ukuaji wa ndani'],
}

const YEAR_COLORS: Record<string, string[]> = {
  en: ['cream violet', 'sakura pink', 'starry blue', 'mint green', 'warm gold'],
  zh: ['奶油紫', '樱花粉', '星空蓝', '薄荷绿', '暖金色'],
  id: ['ungu krem', 'merah muda sakura', 'biru berbintang', 'hijau mint', 'emas hangat'],
  ms: ['ungu krim', 'merah jambu sakura', 'biru berbintang', 'hijau pudina', 'emas hangat'],
  ar: ['البنفسجي الكريمي', 'وردي الساكورا', 'الأزرق النجمي', 'الأخضر النعناعي', 'الذهبي الدافئ'],
  sw: ['zambarau la kremu', 'waridi la sakura', 'bluu ya nyota', 'kijani cha minti', 'dhahabu ya joto'],
}

const MONTH_LUCKY: Record<string, string[]> = {
  en: ['curiosity', 'a deep breath', 'small steps', 'speaking up', 'slowing down'],
  zh: ['好奇心', '深呼吸', '小步走', '说出来', '慢一点'],
  id: ['rasa ingin tahu', 'tarikan napas dalam', 'langkah kecil', 'berani bicara', 'melambat'],
  ms: ['rasa ingin tahu', 'tarikan nafas dalam', 'langkah kecil', 'berani bersuara', 'perlahankan'],
  ar: ['الفضول', 'نفس عميق', 'خطوات صغيرة', 'التحدث بصراحة', 'التمهل'],
  sw: ['udadisi', 'pumzi ya kina', 'hatua ndogo', 'kuzungumza', 'kupunguza kasi'],
}

type Ctx = {
  sign: string   // 本地化星座名
  month: string  // 本地化月份名
  theme: string
  trait: string
  seed: number
  year: number
}

type Tpl = {
  monthlyHeadline: (c: Ctx) => string
  monthlyEnergy: (c: Ctx) => string
  monthlySections: (c: Ctx) => TemporalSection[]
  monthlyLucky: (c: Ctx) => string
  yearlyHeadline: (c: Ctx) => string
  yearlyEnergy: (c: Ctx) => string
  yearlySections: (c: Ctx) => TemporalSection[]
  yearlyLucky: (c: Ctx) => string
}

const TPL: Record<string, Tpl> = {
  en: {
    monthlyHeadline: (c) => `${c.month} · ${c.sign} horoscope`,
    monthlyEnergy: (c) => (c.seed % 3 === 0 ? 'Energy is glowing ✦' : c.seed % 3 === 1 ? 'Softly rising vibes' : 'Steady, shining energy'),
    monthlySections: (c) => [
      { label: 'Overall vibe', body: `For ${c.sign}, ${c.month} unfolds around ${c.theme}. Your natural ${c.trait} finds a comfortable rhythm here — there’s no rush to push hard. Following your own pace tends to bring the sweetest little surprises.` },
      { label: 'Love & connections', body: `The energy in relationships leans toward ${c.seed % 2 === 0 ? 'closeness and honesty' : 'ease and companionship'}. It’s a lovely time for an unhurried chat, or for saying something kind you’ve been holding in. If you’re single, joining activities you genuinely enjoy makes meeting like-minded people feel natural.` },
      { label: 'Career & money', body: `At work, ${c.trait} is your quiet advantage. Breaking a big goal into smaller steps will serve you better than one big push. On the money front, a simple tidy-up of what you have brings a welcome sense of calm.` },
      { label: 'Wellbeing note', body: `Leave a little space for yourself. Steady sleep, a short walk, and a bit less self-criticism add up to your most reliable good-luck charm this month.` },
    ],
    monthlyLucky: (c) => `Lucky nudge: ${MONTH_LUCKY.en[c.seed % 5]}`,
    yearlyHeadline: (c) => `${c.year} · ${c.sign} yearly horoscope`,
    yearlyEnergy: (c) => (c.seed % 2 === 0 ? 'A year full of sparkle ✦' : 'A gently unfolding year'),
    yearlySections: (c) => [
      { label: 'Yearly theme', body: `For ${c.sign}, ${c.year} carries the theme of ${YEAR_THEMES.en[c.seed % 5]}. Your natural ${c.trait} runs through the year as a steady source of confidence when things shift.` },
      { label: 'Love & relationships', body: `This year, quality matters more than quantity in love. Whether single or partnered, honest expression and good listening bring relationships closer to what you hope for. The second half is lovely for giving important people more time and patience.` },
      { label: 'Career & growth', body: `At work, ${c.trait} helps you build slowly in the direction that fits you. Rather than switching goals often, going deep on one or two things pays off. This year rewards consistency more than a single sprint.` },
      { label: 'Wellbeing & luck', body: `Caring for your energy is the best good-luck charm all year. One or two small habits you can keep beat grand plans. Remember: the stars are a companion — your choices are what truly light up the days.` },
    ],
    yearlyLucky: (c) => `Yearly lucky color: ${YEAR_COLORS.en[c.seed % 5]}`,
  },

  zh: {
    monthlyHeadline: (c) => `${c.month} · ${c.sign}星运`,
    monthlyEnergy: (c) => (c.seed % 3 === 0 ? '能量满格 ✦' : c.seed % 3 === 1 ? '温柔上升中' : '稳稳发光中'),
    monthlySections: (c) => [
      { label: '整体氛围', body: `${c.month}的星空，对${c.sign}来说围绕「${c.theme}」展开。你天生的${c.trait}会在这段时间找到舒服的着力点——不必急着冲刺，顺着自己的节奏走，反而更容易遇到小惊喜。` },
      { label: '爱情 & 人际', body: `感情线的能量偏向${c.seed % 2 === 0 ? '靠近与坦诚' : '轻松与陪伴'}。适合一次不设 agenda 的聊天，或把想说的话温柔说出口。单身的话，多参与喜欢的活动，容易遇到频率相同的人。` },
      { label: '事业 & 财运', body: `工作方面，${c.trait}是你的隐藏加分项。把大目标拆成几个小步骤，会比一次硬冲更稳妥。财务上适合做一次简单的整理，看清手里的资源，心里也更踏实。` },
      { label: '身心小叮咛', body: `记得给自己留白。规律作息、出门走走、少一点自我苛责——这些小事累积起来，就是你这个月最稳的开运符。` },
    ],
    monthlyLucky: (c) => `开运关键词：${MONTH_LUCKY.zh[c.seed % 5]}`,
    yearlyHeadline: (c) => `${c.year}年 · ${c.sign}年度星运`,
    yearlyEnergy: (c) => (c.seed % 2 === 0 ? '闪闪发光的一年 ✦' : '稳步展开的一年'),
    yearlySections: (c) => [
      { label: '年度主题', body: `${c.year}年，${c.sign}的关键词是「${YEAR_THEMES.zh[c.seed % 5]}」。你天生的${c.trait}会贯穿整年，成为你面对变化时的稳定底气。` },
      { label: '爱情 & 关系', body: `感情这年更看重质量而非数量。无论是单身还是有伴，真诚表达与好好倾听，都会让关系更靠近你期待的样子。下半年适合给重要的人多一点时间和耐心。` },
      { label: '事业 & 成长', body: `事业上，${c.trait}会帮你在适合自己的方向上慢慢积累。与其频繁切换目标，不如认准一两件事深耕。这一年 reward「持续」更胜过「一时冲刺」。` },
      { label: '身心 & 好运', body: `照顾好精力，就是全年最好的开运方式。建立一两个能长期坚持的小习惯，比宏大的计划更改变生活。记得：星象是陪伴，真正点亮日子的是你的选择。` },
    ],
    yearlyLucky: (c) => `年度幸运色：${YEAR_COLORS.zh[c.seed % 5]}`,
  },

  id: {
    monthlyHeadline: (c) => `${c.month} · horoskop ${c.sign}`,
    monthlyEnergy: (c) => (c.seed % 3 === 0 ? 'Energi bersinar ✦' : c.seed % 3 === 1 ? 'Getaran yang naik perlahan' : 'Energi stabil yang bersinar'),
    monthlySections: (c) => [
      { label: 'Suasana keseluruhan', body: `Untuk ${c.sign}, ${c.month} berpusat pada ${c.theme}. Sifat alami kamu — ${c.trait} — menemukan ritme yang nyaman di sini. Tidak perlu terburu-buru mendorong keras. Mengikuti tempo sendiri justru sering membawa kejutan kecil yang manis.` },
      { label: 'Cinta & hubungan', body: `Energi dalam hubungan condong ke arah ${c.seed % 2 === 0 ? 'kedekatan dan kejujuran' : 'kenyamanan dan kebersamaan'}. Ini waktu yang baik untuk mengobrol santai tanpa agenda, atau menyampaikan sesuatu yang sudah lama ingin kamu katakan dengan lembut. Jika masih sendiri, mengikuti kegiatan yang benar-benar kamu nikmati membuat pertemuan dengan orang yang sehati terasa alami.` },
      { label: 'Karier & uang', body: `Di tempat kerja, ${c.trait} adalah keunggulan tersembunyi kamu. Memecah tujuan besar menjadi langkah-langkah kecil akan lebih efektif daripada sekali mendorong keras. Soal keuangan, menata ulang apa yang kamu miliki secara sederhana bisa memberi rasa tenang yang menyenangkan.` },
      { label: 'Catatan kesehatan', body: `Sisakan sedikit ruang untuk diri sendiri. Tidur teratur, jalan kaki singkat, dan mengurangi kritik terhadap diri sendiri akan menjadi jimat keberuntungan paling andal bulan ini.` },
    ],
    monthlyLucky: (c) => `Dorongan beruntung: ${MONTH_LUCKY.id[c.seed % 5]}`,
    yearlyHeadline: (c) => `${c.year} · horoskop tahunan ${c.sign}`,
    yearlyEnergy: (c) => (c.seed % 2 === 0 ? 'Setahun penuh kilau ✦' : 'Setahun yang terbuka perlahan'),
    yearlySections: (c) => [
      { label: 'Tema tahunan', body: `Untuk ${c.sign}, ${c.year} membawa tema ${YEAR_THEMES.id[c.seed % 5]}. Sifat alami kamu — ${c.trait} — mengalir sepanjang tahun sebagai sumber kepercayaan diri yang stabil saat banyak hal berubah.` },
      { label: 'Cinta & hubungan', body: `Tahun ini, kualitas lebih penting daripada kuantitas dalam hal cinta. Baik masih sendiri maupun sudah berpasangan, ungkapan yang jujur dan kebiasaan mendengar yang baik membuat hubungan makin mendekati yang kamu harapkan. Paruh kedua tahun ini cocok untuk memberi lebih banyak waktu dan kesabaran kepada orang-orang penting.` },
      { label: 'Karier & pertumbuhan', body: `Di tempat kerja, ${c.trait} membantu kamu membangun perlahan di arah yang cocok untukmu. Daripada sering berganti tujuan, mendalami satu atau dua hal akan lebih membawa hasil. Tahun ini menghargai konsistensi lebih daripada satu kali lari cepat.` },
      { label: 'Kesehatan & keberuntungan', body: `Menjaga energi kamu adalah jimat keberuntungan terbaik sepanjang tahun. Satu atau dua kebiasaan kecil yang bisa kamu pertahankan lebih berguna daripada rencana besar. Ingat: bintang adalah teman seperjalanan — pilihanmu yang benar-benar menerangi hari-harimu.` },
    ],
    yearlyLucky: (c) => `Warna keberuntungan tahunan: ${YEAR_COLORS.id[c.seed % 5]}`,
  },

  ms: {
    monthlyHeadline: (c) => `${c.month} · horoskop ${c.sign}`,
    monthlyEnergy: (c) => (c.seed % 3 === 0 ? 'Tenaga bersinar ✦' : c.seed % 3 === 1 ? 'Getaran yang naik perlahan' : 'Tenaga stabil yang bersinar'),
    monthlySections: (c) => [
      { label: 'Suasana keseluruhan', body: `Untuk ${c.sign}, ${c.month} berpusat pada ${c.theme}. Sifat semula jadi anda — ${c.trait} — menemui rentak yang selesa di sini. Tiada perlu tergesa-gesa. Mengikut rentak sendiri sering membawa kejutan kecil yang manis.` },
      { label: 'Cinta & hubungan', body: `Tenaga dalam hubungan cenderung ke arah ${c.seed % 2 === 0 ? 'keakraban dan kejujuran' : 'keselesaan dan teman sekutu'}. Inilah masa yang baik untuk bersembang santai tanpa agenda, atau menyampaikan sesuatu yang sudah lama ingin anda katakan dengan lembut. Jika masih bujang, menyertai aktiviti yang benar-benar anda minati membuat pertemuan dengan orang yang sehaluan terasa semula jadi.` },
      { label: 'Kerjaya & wang', body: `Di tempat kerja, ${c.trait} ialah kelebihan tersembunyi anda. Memecahkan matlamat besar kepada langkah-langkah kecil lebih berkesan daripada satu tolakan kuat. Dari segi kewangan, menyusun semula apa yang anda ada secara ringkas boleh memberi rasa tenang yang dialu-alukan.` },
      { label: 'Nota kesihatan', body: `Tinggalkan sedikit ruang untuk diri sendiri. Tidur yang teratur, berjalan kaki sekejap, dan mengurangkan kritikan terhadap diri sendiri akan menjadi azimat tuah paling boleh dipercayai bulan ini.` },
    ],
    monthlyLucky: (c) => `Dorongan tuah: ${MONTH_LUCKY.ms[c.seed % 5]}`,
    yearlyHeadline: (c) => `${c.year} · horoskop tahunan ${c.sign}`,
    yearlyEnergy: (c) => (c.seed % 2 === 0 ? 'Setahun penuh kilauan ✦' : 'Setahun yang terbuka perlahan'),
    yearlySections: (c) => [
      { label: 'Tema tahunan', body: `Untuk ${c.sign}, ${c.year} membawa tema ${YEAR_THEMES.ms[c.seed % 5]}. Sifat semula jadi anda — ${c.trait} — mengalir sepanjang tahun sebagai sumber keyakinan yang stabil apabila banyak perkara berubah.` },
      { label: 'Cinta & hubungan', body: `Tahun ini, kualiti lebih penting daripada kuantiti dalam hal cinta. Sama ada masih bujang atau sudah berpasangan, ungkapan jujur dan tabiat mendengar yang baik membuat hubungan semakin hampir dengan apa yang anda harapkan. Separuh kedua tahun ini sesuai untuk memberi lebih banyak masa dan kesabaran kepada orang-orang penting.` },
      { label: 'Kerjaya & pertumbuhan', body: `Di tempat kerja, ${c.trait} membantu anda membina perlahan-lahan ke arah yang sesuai dengan anda. Daripada kerap menukar matlamat, mendalami satu atau dua perkara akan lebih membawa hasil. Tahun ini menghargai konsistensi lebih daripada satu pecutan.` },
      { label: 'Kesihatan & tuah', body: `Menjaga tenaga anda ialah azimat tuah terbaik sepanjang tahun. Satu atau dua tabiat kecil yang boleh anda kekalkan lebih berguna daripada rancangan besar. Ingat: bintang ialah teman seperjalanan — pilihan anda yang benar-benar mencahayai hari-hari anda.` },
    ],
    yearlyLucky: (c) => `Warna tuah tahunan: ${YEAR_COLORS.ms[c.seed % 5]}`,
  },

  ar: {
    monthlyHeadline: (c) => `${c.month} · حظ ${c.sign}`,
    monthlyEnergy: (c) => (c.seed % 3 === 0 ? 'طاقة متوهجة ✦' : c.seed % 3 === 1 ? 'أجواء ترتفع بهدوء' : 'طاقة ثابتة ومشرقة'),
    monthlySections: (c) => [
      { label: 'الأجواء العامة', body: `بالنسبة لـ${c.sign}، يتمحور شهر ${c.month} حول ${c.theme}. طبيعتك الأصيلة — ${c.trait} — تجد إيقاعًا مريحًا هنا. لا داعي للاستعجال أو الضغط. اتباع إيقاعك الخاص غالبًا ما يجلب أجمل المفاجآت الصغيرة.` },
      { label: 'الحب والعلاقات', body: `تميل طاقة العلاقات نحو ${c.seed % 2 === 0 ? 'التقارب والصدق' : 'السهولة والرفقة'}. إنه وقت جميل لحديث هادئ بلا جدول محدد، أو لقول كلمة لطيفة كنت تحتفظ بها. إذا كنت أعزب، فإن الانضمام إلى أنشطة تستمتع بها فعلًا يجعل لقاء أشخاص يشبهونك في التفكير أمرًا طبيعيًا.` },
      { label: 'العمل والمال', body: `في العمل، تُعدّ ${c.trait} ميزتك الهادئة. تقسيم الهدف الكبير إلى خطوات صغيرة يخدمك أكثر من اندفاعة واحدة كبيرة. أما ماليًا، فإن ترتيبًا بسيطًا لما تملكه يمنحك شعورًا مطمئنًا بالهدوء.` },
      { label: 'ملاحظة العافية', body: `اترك لنفسك بعض المساحة. النوم المنتظم والمشي القصير وتقليل النقد الذاتي تتراكم لتكون تعويذة الحظ الأكثر اعتمادية هذا الشهر.` },
    ],
    monthlyLucky: (c) => `دفعة حظ: ${MONTH_LUCKY.ar[c.seed % 5]}`,
    yearlyHeadline: (c) => `${c.year} · حظ ${c.sign} السنوي`,
    yearlyEnergy: (c) => (c.seed % 2 === 0 ? 'سنة مليئة بالتألق ✦' : 'سنة تنكشف بهدوء'),
    yearlySections: (c) => [
      { label: 'موضوع السنة', body: `بالنسبة لـ${c.sign}، يحمل عام ${c.year} موضوع ${YEAR_THEMES.ar[c.seed % 5]}. طبيعتك الأصيلة — ${c.trait} — ترافقك طوال العام كمصدر ثابت للثقة عندما تتغير الأمور.` },
      { label: 'الحب والعلاقات', body: `هذا العام، الجودة أهم من الكمية في الحب. سواء كنت أعزب أو مرتبطًا، فإن التعبير الصادق والإصغاء الجيد يقربان العلاقات مما تتمناه. النصف الثاني من العام مناسب لمنح الأشخاص المهمين مزيدًا من الوقت والصبر.` },
      { label: 'العمل والنمو', body: `في العمل، تساعدك ${c.trait} على البناء ببطء في الاتجاه الذي يناسبك. بدلًا من تبديل الأهداف كثيرًا، فإن التعمق في أمر أو اثنين يثمر أكثر. هذا العام يكافئ الاستمرارية أكثر من اندفاعة واحدة.` },
      { label: 'العافية والحظ', body: `الاعتناء بطاقتك هو أفضل تعويذة حظ طوال العام. عادة أو عادتان صغيرتان تستطيع الحفاظ عليهما أفضل من الخطط الكبيرة. تذكر: النجوم رفيق — وخياراتك هي ما يضيء أيامك حقًا.` },
    ],
    yearlyLucky: (c) => `لون الحظ السنوي: ${YEAR_COLORS.ar[c.seed % 5]}`,
  },

  sw: {
    monthlyHeadline: (c) => `${c.month} · nyota za ${c.sign}`,
    monthlyEnergy: (c) => (c.seed % 3 === 0 ? 'Nishati inang’aa ✦' : c.seed % 3 === 1 ? 'Mawimbi yanayopanda taratibu' : 'Nishati thabiti inayong’aa'),
    monthlySections: (c) => [
      { label: 'Hali ya jumla', body: `Kwa ${c.sign}, mwezi wa ${c.month} unahusu ${c.theme}. Tabia yako ya asili — ${c.trait} — inapata mdundo unaofaa hapa. Hakuna haja ya kukurupuka. Kufuata mwendo wako mara nyingi huleta mshangao mdogo mzuri.` },
      { label: 'Upendo na mahusiano', body: `Nishati katika mahusiano inaelekea ${c.seed % 2 === 0 ? 'ukaribu na uaminifu' : 'ustawi na urafiki'}. Huu ni wakati mzuri wa mazungumzo ya utulivu bila mpango, au kusema jambo zuri ulilokuwa umelishikilia. Kama bado huna mpenzi, kushiriki shughuli unazopenda kweli hufanya kukutana na watu wenye fikra sawa kuwa jambo la kawaida.` },
      { label: 'Kazi na fedha', body: `Kazini, ${c.trait} ndio faida yako ya siri. Kugawanya lengo kubwa kuwa hatua ndogo kutakusaidia zaidi ya msukumo mmoja mkubwa. Kuhusu fedha, kupanga upya kwa urahisi ulichonacho kunaweza kuleta utulivu wa kukaribisha.` },
      { label: 'Dokezo la afya', body: `Acha nafasi kidogo kwa ajili yako mwenyewe. Usingizi wa mara kwa mara, matembezi mafupi, na kupunguza kujikosoa ni mambo yanayojenga hirizi yako bora ya bahati mwezi huu.` },
    ],
    monthlyLucky: (c) => `Dokezo la bahati: ${MONTH_LUCKY.sw[c.seed % 5]}`,
    yearlyHeadline: (c) => `${c.year} · nyota za mwaka za ${c.sign}`,
    yearlyEnergy: (c) => (c.seed % 2 === 0 ? 'Mwaka uliojaa mng’ao ✦' : 'Mwaka unaofunuka taratibu'),
    yearlySections: (c) => [
      { label: 'Mada ya mwaka', body: `Kwa ${c.sign}, mwaka wa ${c.year} unabeba mada ya ${YEAR_THEMES.sw[c.seed % 5]}. Tabia yako ya asili — ${c.trait} — inakufuatilia mwaka mzima kama chanzo thabiti cha kujiamini wakati mambo yanapobadilika.` },
      { label: 'Upendo na mahusiano', body: `Mwaka huu, ubora ni muhimu zaidi ya wingi katika upendo. Iwe huna mpenzi au unao, kujieleza kwa uaminifu na kusikiliza vizuri kunafanya mahusiano yakaribie unayoyatumaini. Nusu ya pili ya mwaka inafaa kuwapa watu muhimu muda na uvumilivu zaidi.` },
      { label: 'Kazi na ukuaji', body: `Kazini, ${c.trait} inakusaidia kujenga polepole katika mwelekeo unaokufaa. Badala ya kubadilisha malengo mara kwa mara, kuzama kwenye jambo moja au mawili huleta matunda zaidi. Mwaka huu unathawabisha uvumilivu zaidi ya mbio moja fupi.` },
      { label: 'Afya na bahati', body: `Kutunza nishati yako ndio hirizi bora ya bahati mwaka mzima. Tabia moja au mbili ndogo unazoweza kuzidumisha ni bora kuliko mipango mikubwa. Kumbuka: nyota ni rafiki — na chaguo lako ndilo linaloangaza siku zako kweli.` },
    ],
    yearlyLucky: (c) => `Rangi ya bahati ya mwaka: ${YEAR_COLORS.sw[c.seed % 5]}`,
  },
}

const FALLBACK = 'en'

function pick<T>(locale: string, table: Record<string, T>): T {
  return table[locale] ?? table[FALLBACK]
}

/** 月度运势 */
export function monthlyReading(sign: SignKey, month: number, locale: string): TemporalReading {
  const m = Math.max(0, Math.min(11, month))
  const seed = hash(`${sign}-${m}`)
  const tpl = pick(locale, TPL)
  const ctx: Ctx = {
    sign: localizedSignName(sign, locale),
    month: pick(locale, MONTHS)[m],
    theme: pick(locale, THEMES)[m],
    trait: SIGN_TRAITS[sign][locale] || SIGN_TRAITS[sign].en,
    seed,
    year: 0,
  }
  return {
    headline: tpl.monthlyHeadline(ctx),
    energy: tpl.monthlyEnergy(ctx),
    sections: tpl.monthlySections(ctx),
    lucky: tpl.monthlyLucky(ctx),
  }
}

/** 年度运势 */
export function yearlyReading(sign: SignKey, year: number, locale: string): TemporalReading {
  const seed = hash(`${sign}-y${year}`)
  const tpl = pick(locale, TPL)
  const ctx: Ctx = {
    sign: localizedSignName(sign, locale),
    month: '',
    theme: '',
    trait: SIGN_TRAITS[sign][locale] || SIGN_TRAITS[sign].en,
    seed,
    year,
  }
  return {
    headline: tpl.yearlyHeadline(ctx),
    energy: tpl.yearlyEnergy(ctx),
    sections: tpl.yearlySections(ctx),
    lucky: tpl.yearlyLucky(ctx),
  }
}

// ───────────────────────── 页面 metadata（标题 / 描述 / 关键词）─────────────────────────
// 抽到数据层，保证「正文语言」与「标题语言」一致 —— 否则会出现本地语言正文配英文标题，
// 搜索引擎会判定页面语言与声明不符。

const MONTH_META: Record<string, (sign: string, month: string) => { title: string; description: string }> = {
  en: (s, m) => ({
    title: `${m} ${s} Horoscope — Love, Career & Luck`,
    description: `${m} horoscope for ${s}: love, career, money and wellbeing vibes. A gentle monthly companion for self-reflection.`,
  }),
  zh: (s, m) => ({
    title: `${m}${s}运势解读`,
    description: `${m}${s}的月度星运：爱情、事业、财运与身心能量提示。仅供娱乐与自我反思。`,
  }),
  id: (s, m) => ({
    title: `Horoskop ${s} ${m} — Cinta, Karier & Keberuntungan`,
    description: `Horoskop ${m} untuk ${s}: cinta, karier, uang, dan energi kesehatan. Teman bulanan yang lembut untuk refleksi diri.`,
  }),
  ms: (s, m) => ({
    title: `Horoskop ${s} ${m} — Cinta, Kerjaya & Tuah`,
    description: `Horoskop ${m} untuk ${s}: cinta, kerjaya, wang dan tenaga kesihatan. Pendamping bulanan yang lembut untuk refleksi diri.`,
  }),
  ar: (s, m) => ({
    title: `حظ ${s} في ${m} — الحب والعمل والحظ`,
    description: `حظ ${s} في شهر ${m}: الحب والعمل والمال وطاقة العافية. رفيق شهري لطيف للتأمل الذاتي.`,
  }),
  sw: (s, m) => ({
    title: `Nyota za ${s} ${m} — Upendo, Kazi na Bahati`,
    description: `Nyota za ${m} kwa ${s}: upendo, kazi, fedha na nishati ya afya. Mwenzi wa mwezi mpole wa kujitafakari.`,
  }),
}

const YEAR_META: Record<string, (sign: string, year: number) => { title: string; description: string }> = {
  en: (s, y) => ({
    title: `${y} ${s} Horoscope — Yearly Reading`,
    description: `${y} yearly horoscope for ${s}: love, career, growth and luck. A gentle companion for self-reflection.`,
  }),
  zh: (s, y) => ({
    title: `${y}年${s}年度运势`,
    description: `${y}年${s}年度星运：爱情、事业、成长与好运全面解读。仅供娱乐与自我反思。`,
  }),
  id: (s, y) => ({
    title: `Horoskop ${s} ${y} — Cinta, Karier & Keberuntungan Tahunan`,
    description: `Horoskop tahunan ${y} untuk ${s}: tema cinta, karier, uang, dan kesehatan untuk tahun ini. Untuk refleksi diri, bukan ramalan.`,
  }),
  ms: (s, y) => ({
    title: `Horoskop ${s} ${y} — Cinta, Kerjaya & Tuah Tahunan`,
    description: `Horoskop tahunan ${y} untuk ${s}: tema cinta, kerjaya, wang dan kesihatan untuk tahun ini. Untuk refleksi diri, bukan ramalan.`,
  }),
  ar: (s, y) => ({
    title: `حظ ${s} لعام ${y} — الحب والعمل والحظ السنوي`,
    description: `الحظ السنوي لعام ${y} لـ${s}: موضوعات الحب والعمل والمال والعافية. للتأمل الذاتي، وليس تنبؤًا.`,
  }),
  sw: (s, y) => ({
    title: `Nyota za ${s} mwaka ${y} — Upendo, Kazi na Bahati ya Mwaka`,
    description: `Nyota za mwaka ${y} kwa ${s}: mada za upendo, kazi, fedha na afya. Kwa kujitafakari, si utabiri.`,
  }),
}

/** 月运页 metadata：标题/描述与正文同语言 */
export function monthlyMeta(sign: SignKey, month: number, locale: string) {
  const m = Math.max(0, Math.min(11, month))
  const fn = MONTH_META[locale] ?? MONTH_META.en
  return fn(localizedSignName(sign, locale), (MONTHS[locale] ?? MONTHS.en)[m])
}

/** 年运页 metadata：标题/描述与正文同语言 */
export function yearlyMeta(sign: SignKey, year: number, locale: string) {
  const fn = YEAR_META[locale] ?? YEAR_META.en
  return fn(localizedSignName(sign, locale), year)
}

/** 本地化月份名（供页面内 H1 / JSON-LD 使用） */
export function monthName(month: number, locale: string): string {
  const m = Math.max(0, Math.min(11, month))
  return (MONTHS[locale] ?? MONTHS.en)[m]
}
