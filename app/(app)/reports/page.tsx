import type { Metadata } from 'next'
import { ReportCard } from '@/components/reports/ReportCard'
import { getLocale } from '@/lib/locale-server'
import {
  REPORTS, CATEGORY_LABELS, localize, type ReportCategory,
} from '@/lib/reports/catalog'

export const dynamic = 'force-dynamic'

import { pageMetadata } from '@/lib/content/seo-meta'

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('reports')
}

const ORDER: ReportCategory[] = ['love', 'personal', 'tarot']

const INTRO: Record<string, string> = {
  en: 'Go deeper. Astra, your AI astrologer, writes each report around your details — for a quiet moment of self-reflection, never a prediction.',
  zh: '更深入地了解自己。AI 占星师Astra根据你的信息撰写每份报告——陪你安静地反思片刻，不是预言。',
  id: 'Lebih mendalam. Astra, astrologer AI, menulis tiap laporan sesuai detail Anda — untuk refleksi diri, bukan ramalan pasti.',
  ar: 'تعمّق أكثر. يكتب أسترا، منجّمك بالذكاء الاصطناعي، كل تقرير وفق تفاصيلك — للتأمّل الذاتي، لا للتنبؤ.',
  sw: 'Endelea kina. Astra, mnajimu wa AI, huandika kila ripoti kulingana na maelezo yako — kwa kujitafakari, si utabiri.',
  ms: 'Lebih mendalam. Astra, ahli astrologi AI, menulis setiap laporan mengikut butiran anda — untuk refleksi diri, bukan ramalan.',
  hi: 'और गहराई से जानें। Astra, आपका AI ज्योतिषी, हर रिपोर्ट आपके विवरण से लिखता है — आत्म-चिंतन के लिए, भविष्यवाणी नहीं।',
  bn: 'আরও গভীরে জানুন। Astra, আপনার AI জ্যোতিষী, প্রতিটি রিপোর্ট আপনার তথ্য থেকে লেখেন — আত্ম-চিন্তার জন্য, ভবিষ্যৎবাণী নয়।',
  ur: 'مزید گہرائی سے جانیں۔ Astra، آپ کا AI ماہرِ نجوم، ہر رپورٹ آپ کی تفصیل سے لکھتا ہے — خود شناسی کے لیے، پیشین گوئی نہیں۔',
  th: 'ลึกซึ้งยิ่งขึ้น Astra นักโหราศาสตร์ AI เขียนรายงานแต่ละฉบับจากข้อมูลของคุณ เพื่อการทบทวนตนเอง ไม่ใช่การทำนาย',
  vi: 'Đi sâu hơn. Astra, chiêm tinh gia AI, viết từng báo cáo từ thông tin của bạn — để tự suy ngẫm, không phải tiên đoán.',
  fil: 'Mas malalim. Isinulat ni Astra, ang AI astrologer mo, ang bawat ulat mula sa iyong detalye — para sa pagmuni-muni, hindi hula.',
  es: 'Ve más profundo. Astra, tu astrólogo IA, escribe cada informe a partir de tus datos — para reflexionar, no para predecir.',
  pt: 'Vá mais fundo. Astra, seu astrólogo IA, escreve cada relatório a partir dos seus dados — para reflexão, não previsão.',
  fr: 'Allez plus loin. Astra, votre astrologue IA, rédige chaque rapport à partir de vos données — pour la réflexion, pas la prédiction.',
}

export default async function ReportsPage() {
  const locale = await getLocale()

  return (
    <main className="min-h-screen bg-canvas pb-28">
      <div className="mx-auto max-w-2xl px-5 pt-10">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-brand-500">
          ✦ Written by Astra · Your AI Astrologer
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold text-ink">
          {locale === 'zh' ? '深度报告' : 'Explore your chart'}
        </h1>
        <p className="mt-3 text-sm leading-7 text-muted">
          {INTRO[locale] || INTRO.en}
        </p>

        {ORDER.map((cat) => {
          const items = REPORTS.filter((r) => r.category === cat)
          return (
            <section key={cat} className="mt-10">
              <h2 className="mb-4 font-display text-2xl text-ink">
                {localize(CATEGORY_LABELS[cat], locale)}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {items.map((report) => (
                  <ReportCard key={report.slug} report={report} locale={locale} />
                ))}
              </div>
            </section>
          )
        })}

        <p className="mx-auto mt-12 max-w-md text-center text-xs leading-relaxed text-muted">
          Reports are for entertainment and self-reflection only. Each is generated for you and ready in minutes.
        </p>
      </div>
    </main>
  )
}
