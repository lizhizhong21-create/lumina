import type { Metadata } from 'next'
import { LocaleLink } from '@/components/layout/LocaleLink'
import { CompatibilityTool } from '@/components/compatibility/CompatibilityTool'
import ShareButtons from '@/components/ShareButtons'
import { getLocale } from '@/lib/locale-server'

export const dynamic = 'force-dynamic'

import { pageMetadata } from '@/lib/content/seo-meta'
import { faqSchema, safeJsonLd } from '@/lib/seo/jsonld'

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('compatibility')
}

const INTRO: Record<string, string> = {
  en: 'Choose two signs to explore how their energies meet — across love, friendship, trust, communication and shared values. Astra, your AI astrologer, frames it as reflection, never a verdict.',
  zh: '选择两个星座，看看它们的能量如何交汇——涵盖爱情、友情、信任、沟通与价值观。AI 占星师Astra把它当作自我觉察，而不是打分判决。',
  id: 'Pilih dua tanda untuk melihat bagaimana energi mereka bertemu. Astra, astrologer AI, menyajikannya untuk refleksi, bukan penilaian.',
  ar: 'اختر برجين لاستكشاف كيف تتقاطع طاقاتهما. يقدّم أسترا، منجّمك بالذكاء الاصطناعي، ذلك للتأمّل لا للحكم.',
  sw: 'Chagua ishara mbili kuona jinsi nishati zinavyokutana. Astra, mnajimu wa AI, huwasilisha kwa kujitafakari, si hukumu.',
  ms: 'Pilih dua tanda untuk lihat bagaimana tenaga mereka bertemu. Astra, ahli astrologi AI, membingkainya untuk refleksi, bukan penghakiman.',
  hi: 'दो राशियाँ चुनें और देखें कि उनकी ऊर्जा कैसे मिलती हैं। Astra, आपका AI ज्योतिषी, इसे चिंतन के लिए प्रस्तुत करता है, निर्णय नहीं।',
  bn: 'দুটি রাশি বেছে নিয়ে দেখুন কীভাবে তাদের শক্তি মিলিত হয়। Astra, আপনার AI জ্যোতিষী, এটি চিন্তার জন্য দেখান, বিচার নয়।',
  ur: 'دو برج منتخب کریں اور دیکھیں کہ ان کی توانائیاں کیسے ملتی ہیں۔ Astra، آپ کا AI ماہرِ نجوم، اسے خود شناسی کے لیے پیش کرتا ہے، فیصلے کے لیے نہیں۔',
  th: 'เลือกราศีสองราศีเพื่อดูว่าพลังงานเข้ากันอย่างไร Astra นักโหราศาสตร์ AI นำเสนอเพื่อการทบทวนตนเอง ไม่ใช่คำตัดสิน',
  vi: 'Chọn hai cung để xem năng lượng của chúng gặp nhau thế nào. Astra, chiêm tinh gia AI, trình bày để suy ngẫm, không phải phán xét.',
  fil: 'Pumili ng dalawang sign para makita kung paano nagtagpo ang enerhiya nila. Inilalahad ito ni Astra para sa pagmuni-muni, hindi paghusga.',
  es: 'Elige dos signos para explorar cómo se encuentran sus energías. Astra, tu astrólogo IA, lo plantea para reflexionar, no para juzgar.',
  pt: 'Escolha dois signos para ver como suas energias se encontram. Astra, seu astrólogo IA, apresenta isso para reflexão, não para julgar.',
  fr: 'Choisissez deux signes pour explorer la rencontre de leurs énergies. Astra, votre astrologue IA, le présente pour la réflexion, pas le jugement.',
}

export default async function CompatibilityPage({
  searchParams,
}: {
  searchParams: { a?: string; b?: string }
}) {
  const locale = await getLocale()
  const faq = locale === 'zh'
    ? [
        { q: '星座配对准确吗？', a: '配对解读基于占星象征与 AI 生成，适合作为自我觉察和沟通话题，不是对关系结果的判断或预测。' },
        { q: '需要出生时间吗？', a: '不需要也可以开始。只选两个太阳星座即可看到基础解读；填写出生信息后，Astra 能结合月亮与上升写得更贴合。' },
        { q: '最配的星座组合是什么？', a: '传统上常看元素与相位是否互补，但任何组合都能通过理解彼此节奏而相处融洽。Astra 会给出每对组合的优点与提醒。' },
      ]
    : [
        { q: 'Is zodiac compatibility accurate?', a: 'Compatibility readings use astrological symbols and AI to support self-reflection and conversation. They are not a judgment or prediction of any relationship.' },
        { q: 'Do I need a birth time?', a: 'No. Two sun signs are enough for a starter reading. Adding birth details lets Astra include your Moon and rising signs for a more personal reflection.' },
        { q: 'Which zodiac signs are most compatible?', a: 'Tradition looks at element harmony and aspects, but every pairing can work with understanding. Astra highlights both strengths and gentle reminders for each pair.' },
      ]
  const jsonLd = { '@context': 'https://schema.org', ...faqSchema(faq) }
  return (
    <main className="min-h-screen bg-canvas pb-28">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }} />
      <div className="mx-auto max-w-2xl px-5 pt-10">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-brand-500">
          ✦ Astra · AI Astrologer
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold text-ink">
          {locale === 'zh' ? '星座配对' : 'How two stars meet'}
        </h1>
        <p className="mt-3 text-sm leading-7 text-muted">{INTRO[locale] || INTRO.en}</p>

        <CompatibilityTool
          locale={locale}
          initialA={searchParams.a}
          initialB={searchParams.b}
        />

        <ShareButtons locale={locale} title="Zodiac compatibility ✦ Gelstrix" />

        <section className="mt-10 space-y-4">
          <h2 className="font-display text-2xl text-ink">
            {locale === 'zh' ? '星座配对怎么看？' : 'How zodiac compatibility works'}
          </h2>
          <p className="text-sm leading-7 text-ink/85">
            {locale === 'zh'
              ? '星座配对比较的是两种象征语言：四元素（火、土、风、水）决定彼此自然的节奏，三分性（开创、固定、变动）影响相处中的推进方式，而金星与火星的位置常被用来看待爱与表达的方式。这些只是对话的起点，不是结论。'
              : 'Zodiac compatibility compares two symbolic languages. The four elements (fire, earth, air, water) describe natural rhythm, the three modalities (cardinal, fixed, mutable) shape how people move together, and Venus and Mars are often read as clues about affection and expression. These are conversation starters, not verdicts.'}
          </p>
          <p className="text-sm leading-7 text-ink/85">
            {locale === 'zh'
              ? 'Astra 是 Gelstrix 的 AI 占星师：它先把两人的太阳、月亮与上升等星盘信息整理清楚，再用 AI 写出温柔、具体的相处建议。真实关系还取决于沟通、价值观与共同经历，因此本页内容仅供自我反思与娱乐，不预测关系走向。'
              : 'Astra, Gelstrix’s AI astrologer, organises both charts — sun, Moon, rising and more — before writing gentle, specific reflections with AI. Real relationships also depend on communication, values and shared choices. This page is for self-reflection and entertainment only, never a prediction.'}
          </p>
          <div className="mt-6">
            <h3 className="font-display text-lg text-ink">
              {locale === 'zh' ? '常见问题' : 'Frequently asked questions'}
            </h3>
            <div className="mt-3 space-y-3">
              {(locale === 'zh'
                ? [
                    { q: '星座配对准确吗？', a: '配对解读基于占星象征与 AI 生成，适合作为自我觉察和沟通话题，不是对关系结果的判断或预测。' },
                    { q: '需要出生时间吗？', a: '不需要也可以开始。只选两个太阳星座即可看到基础解读；填写出生信息后，Astra 能结合月亮与上升写得更贴合。' },
                    { q: '最配的星座组合是什么？', a: '传统上常看元素与相位是否互补，但任何组合都能通过理解彼此节奏而相处融洽。Astra 会给出每对组合的优点与提醒。' },
                  ]
                : [
                    { q: 'Is zodiac compatibility accurate?', a: 'Compatibility readings use astrological symbols and AI to support self-reflection and conversation. They are not a judgment or prediction of any relationship.' },
                    { q: 'Do I need a birth time?', a: 'No. Two sun signs are enough for a starter reading. Adding birth details lets Astra include your Moon and rising signs for a more personal reflection.' },
                    { q: 'Which zodiac signs are most compatible?', a: 'Tradition looks at element harmony and aspects, but every pairing can work with understanding. Astra highlights both strengths and gentle reminders for each pair.' },
                  ]
              ).map((item) => (
                <details key={item.q} className="card-soft p-4">
                  <summary className="flex min-h-11 cursor-pointer items-center font-medium text-ink">{item.q}</summary>
                  <p className="mt-2 text-sm leading-7 text-ink/80">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <div className="mt-8 flex flex-wrap justify-center gap-4 text-sm">
          <LocaleLink href="/guide/zodiac-compatibility" className="inline-flex min-h-11 items-center text-brand-600 hover:underline">
            {locale === 'zh' ? '了解星座配对的原理 →' : 'Read the zodiac compatibility guide →'}
          </LocaleLink>
          <LocaleLink href="/sign/aries" className="inline-flex min-h-11 items-center text-brand-600 hover:underline">
            {locale === 'zh' ? '浏览 12 星座百科 →' : 'Explore all 12 star signs →'}
          </LocaleLink>
          <LocaleLink href="/reports" className="inline-flex min-h-11 items-center text-brand-600 hover:underline">
            {locale === 'zh' ? '深度配对与爱情报告 →' : 'In-depth love reports →'}
          </LocaleLink>
        </div>

        <p className="mx-auto mt-6 max-w-md text-center text-xs leading-relaxed text-muted">
          Compatibility here is a lens for reflection, not a verdict on any relationship.
        </p>
      </div>
    </main>
  )
}
