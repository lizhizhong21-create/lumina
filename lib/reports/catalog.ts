// 12 种深度报告目录。名称来自需求文档，中文为原文，其余为本地化。
// 定义在代码里而非数据库：未注册 Supabase 也能显示完整目录，改价格/文案只动这里。
// 数据库的 report_catalog 表用于支付时映射价格 ID，两者靠 slug 对应。

// 语言类型统一来自 i18n.ts（唯一真相）。报告标题/摘要目前人工维护 6 种，
// 其余语言自动回退英文（localize 函数兜底）——正文由 AI 按用户语言生成，不受影响。
import type { Locale } from '@/lib/i18n'

export type ReportCategory = 'love' | 'personal' | 'tarot'
export type LangCode = Locale
type I18nText = Partial<Record<LangCode, string>> & { en: string }

export interface ReportDefinition {
  slug: string
  category: ReportCategory
  priceUsdCents: number
  delayHours: number          // 交付延时（小时），0=即时交付；环境变量 REPORT_DELAY_HOURS 优先
  needsBirthData: boolean     // 是否需要精确出生时间/地点
  needsQuestion: boolean      // 是否需要用户补充一个具体问题（塔罗类常见）
  icon: string                // lucide 图标名，前端映射
  title: I18nText
  summary: I18nText
}

const t = (en: string, zh: string, id: string, ar: string, sw: string, ms: string): I18nText =>
  ({ en, zh, id, ar, sw, ms })

export const REPORTS: ReportDefinition[] = [
  // ---------- 爱情类 6 ----------
  {
    slug: 'soulmate-portrait', category: 'love', priceUsdCents: 999, delayHours: 0,
    needsBirthData: true, needsQuestion: false, icon: 'heart',
    title: t('Soulmate Portrait', '灵魂伴侣画像', 'Potret Jodoh', 'صورة الشريك الروحي', 'Picha ya Mpenzi', 'Potret Pasangan Jiwa'),
    summary: t('A gentle portrait of the qualities you tend to seek in a partner, and how to nurture lasting closeness.', '描绘你傾向于寻找的伴侣特质，以及如何经营长久的亲密关系。', 'Potret sifat yang Anda cari pada pasangan, dan cara merawat kedekatan.', 'صورة لصفات الشريك الذي تبحث عنه وكيفية تنمية القرب الدائم.', 'Sifa unazotafuta kwa mpenzi na jinsi ya kukuza ukaribu.', 'Gambaran sifat pasangan yang anda cari dan cara memupuk hubungan.'),
  },
  {
    slug: 'compatibility-reading', category: 'love', priceUsdCents: 899, delayHours: 0,
    needsBirthData: true, needsQuestion: false, icon: 'users',
    title: t('Compatibility Reading', '契合度解读', 'Bacaan Kecocokan', 'قراءة التوافق', 'Uchambuzi wa Utangamano', 'Bacaan Keserasian'),
    summary: t('How two charts weave together — where you naturally align and where patience helps.', '两张星盘如何交织——天然契合处，以及需要耐心经营的地方。', 'Bagaimana dua bagan saling melengkapi, di mana selaras dan di mana perlu sabar.', 'كيف تتشابك الخريطتان وأين تحتاجان إلى الصبر.', 'Jinsi chati mbili zinavyoingiliana na mahali subira inahitajika.', 'Bagaimana dua carta bersilang dan di mana kesabaran membantu.'),
  },
  {
    slug: 'ex-insight-tarot', category: 'love', priceUsdCents: 699, delayHours: 0,
    needsBirthData: false, needsQuestion: true, icon: 'eye',
    title: t('Ex Insight Tarot', '前任洞察塔罗', 'Tarot Wawasan Mantan', 'طرح البطاقة عن الماضي', 'Tarot ya Ufahamu wa Zamani', 'Tarot Wawasan Bekas'),
    summary: t('Reflect on a past connection with the cards — what it taught you and what you can carry forward.', '借牌面回望一段过往关系——它教会了你什么，什么值得带走。', 'Renungkan hubungan masa lalu lewat kartu — apa yang diajarkannya.', 'تأمل في علاقة ماضية من خلال البطاقات وما علمتك.', 'Tafakari uhusiano wa zamani kwa kadi — ulijifunza nini.', 'Renung hubungan lama melalui kad — apa yang anda pelajari.'),
  },
  {
    slug: 'love-triangle-tarot', category: 'love', priceUsdCents: 799, delayHours: 0,
    needsBirthData: false, needsQuestion: true, icon: 'git-fork',
    title: t('Love Triangle Tarot', '三角恋塔罗', 'Tarot Segitiga Cinta', 'طرح مثلث الحب', 'Tarot ya Pembaharau', 'Tarot Segi Tiga Cinta'),
    summary: t('A card spread for untangling complicated feelings and seeing each side with more clarity.', '用牌阵梳理复杂情绪，更清晰地看见每一方的位置。', 'Spread kartu untuk meluruskan perasaan yang rumit.', 'مجموعة بطاقات لتوضيح المشاعر المعقدة.', 'Kadi za kufafanua hisia ngumu.', 'Spread kad untuk meluruskan perasaan rumit.'),
  },
  {
    slug: 'true-compatibility-tarot', category: 'love', priceUsdCents: 799, delayHours: 0,
    needsBirthData: false, needsQuestion: true, icon: 'heart-handshake',
    title: t('True Compatibility Tarot', '真实契合度塔罗', 'Tarot Kecocokan Sejati', 'طرح التوافق الحقيقي', 'Tarot ya Utangamano wa Kweli', 'Tarot Keserasian Sebenar'),
    summary: t('Look beneath the surface of a connection and ask what would make it genuinely work.', '深入一段关系的表层之下，看看什么能让它真正走得下去。', 'Lihat lebih dalam sebuah hubungan dan tanya apa yang membuatnya benar-benar berhasil.', 'انظر إلى ما تحت سطح العلاقة وما يجعلها تنجح حقاً.', 'Angalia chini ya uso wa uhusiano na ufanye nini lifanikiwe.', 'Lihat lebih dalam hubungan dan apa yang buat ia berjaya.'),
  },
  {
    slug: 'heartbreak-healing-tarot', category: 'love', priceUsdCents: 699, delayHours: 0,
    needsBirthData: false, needsQuestion: false, icon: 'sparkles',
    title: t('Heartbreak Healing Tarot', '心碎疗愈塔罗', 'Tarot Penyembuhan Luka Hati', 'طرح شفاء القلب', 'Tarot ya Kuponya Moyo', 'Tarot Penyembuhan Hati'),
    summary: t('A compassionate spread for processing heartbreak and finding your footing again.', '一副温柔的牌阵，陪你走过心碎，重新站稳。', 'Spread yang lembut untuk memproses sakit hati dan bangkit kembali.', 'مجموعة بطاقات لطيفة لتجاوز ألم القلب.', 'Kadi za upole kwa ajili ya uponyaji.', 'Spread lembut untuk pulih dari patah hati.'),
  },

  // ---------- 个人类 4 ----------
  {
    slug: 'natal-chart', category: 'personal', priceUsdCents: 999, delayHours: 0,
    needsBirthData: true, needsQuestion: false, icon: 'sun',
    title: t('Natal Chart Report', '本命星盘报告', 'Laporan Bagan Kelahiran', 'تقرير الخريطة الفلكية', 'Ripoti ya Chati ya Kuzaliwa', 'Laporan Carta Kelahiran'),
    summary: t('Your sun, moon and rising read together — a grounded introduction to your chart.', '把太阳、月亮与上升放在一起解读——一份易懂的星盘入门。', 'Matahari, bulan dan ascendants Anda dibaca bersama.', 'قراءة الشمس والقمر والطالع معاً.', 'Jua, mwezi na nyota yako ya kuzaliwa.','Matahari, bulan dan rising anda dibaca bersama.'),
  },
  {
    slug: 'chart-map', category: 'personal', priceUsdCents: 899, delayHours: 0,
    needsBirthData: true, needsQuestion: false, icon: 'map',
    title: t('Astrocartography Map', '星盘地图报告', 'Peta Astrokarografi', 'خريطة الفلك الجغرافي', 'Ramani ya Astrokarografia', 'Peta Astrokarografi'),
    summary: t('How different places may colour your energy, and where you might feel most at ease.', '不同地方如何影响你的状态，哪里可能让你最自在。', 'Bagaimana tempat berbeda memengaruhi energi Anda.', 'كيف تؤثر الأماكن المختلفة على طاقتك.', 'Mahali gani panakufanya uhisi vizuri.', 'Bagaimana tempat berbeza memberi kesan pada anda.'),
  },
  {
    slug: 'numerology', category: 'personal', priceUsdCents: 599, delayHours: 0,
    needsBirthData: true, needsQuestion: false, icon: 'hash',
    title: t('Life Path Numerology', '生命灵数报告', 'Numerologi Jalan Hidup', 'علم الأرقام لمسار الحياة', 'Numerolojia ya Njia ya Maisha', 'Numerologi Laluan Hidup'),
    summary: t('What your birth date says about the themes you keep returning to.', '从出生日期看你反复遇到的生命主题。', 'Apa tanggal lahir Anda katakan tentang tema hidup Anda.', 'ما يقوله تاريخ ميلادك عن مسار حياتك.', 'Namba ya kuzaliwa inasema nini kuhusu maisha yako.', 'Apa tarikh lahir anda katakan tentang hidup anda.'),
  },
  {
    slug: 'annual-forecast', category: 'personal', priceUsdCents: 999, delayHours: 0,
    needsBirthData: true, needsQuestion: false, icon: 'calendar-days',
    title: t('Annual Astrology Forecast', '年度占星预测', 'Ramalan Astrologi Tahunan', 'توقعات الفلك السنوية', 'Utabiri wa Kila Mwaka', 'Ramalan Astrologi Tahunan'),
    summary: t('A year ahead, explored through the major transits touching your chart.', '借行运星象，陪你预览接下来一年的主题。', 'Setahun ke depan lewat transits utama pada bagan Anda.', 'عام قادم من خلال transcits كوكبية.', 'Mwaka ujao kupitia mwendo wa sayari.', 'Satu tahun akan datang melalui transit planet.'),
  },

  // ---------- 塔罗类 2 ----------
  {
    slug: 'yes-no-tarot', category: 'tarot', priceUsdCents: 499, delayHours: 0,
    needsBirthData: false, needsQuestion: true, icon: 'circle-help',
    title: t('Yes / No Tarot', '是否塔罗', 'Tarot Ya / Tidak', 'طرح نعم / لا', 'Tarot Ndio / Hapana', 'Tarot Ya / Tidak'),
    summary: t('A focused card draw for a question you have been holding onto.', '为你一直放在心上的问题，抽一组专注的牌。', 'Tarikan kartu fokus untuk pertanyaan yang Anda simpan.', 'سحب بطاقة لسؤال تحمله.', 'Kadi maalum kwa swali lako.', 'Satu kad fokus untuk soalan anda.'),
  },
  {
    slug: 'past-present-future', category: 'tarot', priceUsdCents: 599, delayHours: 0,
    needsBirthData: false, needsQuestion: true, icon: 'hourglass',
    title: t('Past · Present · Future Tarot', '过去·现在·未来塔罗', 'Tarot Masa Lalu · Kini · Depan', 'طرح الماضي · الحاضر · المستقبل', 'Tarot ya Zamani · Sasa · Kesho', 'Tarot Masa Lalu · Kini · Depan'),
    summary: t('A three-card story: where you came from, where you are, and what you might become.', '三张牌的故事：从哪里来，在哪里，可能走向哪里。', 'Kisah tiga kartu: asal, kini, dan kemungkinan masa depan.', 'قصة ثلاث بطاقات: الماضي والحاضر والمستقبل.', 'Hadithi ya kadi tatu: zamani, sasa, kesho.', 'Kisah tiga kad: masa lalu, kini, depan.'),
  },
]

export const CATEGORY_LABELS: Record<ReportCategory, I18nText> = {
  love: t('Love', '爱情', 'Cinta', 'الحب', 'Mapenzi', 'Cinta'),
  personal: t('Personal', '个人', 'Pribadi', 'شخصي', 'Binafsi', 'Peribadi'),
  tarot: t('Tarot', '塔罗', 'Tarot', 'طرح البطاقات', 'Tarot', 'Tarot'),
}

export function getReport(slug: string): ReportDefinition | undefined {
  return REPORTS.find((r) => r.slug === slug)
}

export function localize(text: I18nText, locale: string): string {
  return text[(locale as LangCode)] || text.en
}

export function formatPrice(usdCents: number): string {
  return `$${(usdCents / 100).toFixed(2)}`
}
