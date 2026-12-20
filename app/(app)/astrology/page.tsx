import type { Metadata } from 'next'
import { LocaleLink } from '@/components/layout/LocaleLink'
import { getLocale } from '@/lib/locale-server'
import { CORE_TOPICS } from '@/lib/content/astrology-core'
import { SITE_URL } from '@/lib/seo-locale'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Learn Astrology: Elements, Planets, Houses & Aspects | Lumina',
  description:
    'A gentle, source-faithful guide to Western astrology: the four elements, ten planets, twelve houses, aspects and how to read a birth chart. Eastern wisdom as a lens, never a change to the core.',
  keywords: [
    'astrology basics', 'birth chart', 'zodiac elements', 'planets in astrology',
    'astrology houses', 'aspects', 'natal chart', '占星基础', '本命盘', '十二宫',
  ],
}

const ZH = {
  eyebrow: '✧ 占星入门 ✧',
  title: '读懂星空的语言',
  lead: '从四元素到本命盘，用西方占星的源头体系，陪你认识这张属于你的星空地图。东方智慧是看待它的视角，不改变占星本身的含义。',
  read: '阅读指南',
  note: '所有内容仅供娱乐与自我反思，不构成预测或专业建议。',
}

const EN = {
  eyebrow: '✧ Astrology basics ✧',
  title: 'The language of the sky',
  lead: 'From the four elements to the natal chart—a source-faithful guide to Western astrology. Eastern wisdom is a lens, never a change to the meaning.',
  read: 'Read guide',
  note: 'All content is for entertainment and self-reflection only—never prediction or professional advice.',
}

export default async function AstrologyIndexPage() {
  const locale = await getLocale()
  const zh = locale === 'zh'
  const c = zh ? ZH : EN

  const descriptions: Record<string, string> = {
    elements: zh ? '火、土、风、水——理解星盘的第一种语言。' : 'Fire, earth, air, water—the first language of any chart.',
    planets: zh ? '每颗行星代表人格的一种功能与动力。' : 'Each planet represents a function and drive of the personality.',
    houses: zh ? '十二宫对应生活的十二个领域。' : 'The twelve houses map twelve areas of life.',
    aspects: zh ? '行星之间的角度，和谐与张力如何互动。' : 'The angles between planets—harmony and tension.',
    'birth-chart': zh ? '把出生那一刻的天空定格下来的地图。' : 'A snapshot of the sky at the moment you were born.',
  }

  return (
    <main className="min-h-screen bg-canvas pb-28">
      <div className="mx-auto max-w-3xl px-5 pt-12">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-brand-600">{c.eyebrow}</p>
        <h1 className="mt-3 font-display text-4xl font-semibold text-ink">{c.title}</h1>
        <p className="mt-4 text-base leading-8 text-muted">{c.lead}</p>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {CORE_TOPICS.map((t, i) => (
            <LocaleLink
              key={t.slug}
              href={`/astrology/${t.slug}`}
              className="card-soft group block p-6 transition-all hover:-translate-y-1 hover:shadow-glow"
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-3xl text-brand-500">{['✦', '☉', '⌂', '∠', '◯'][i]}</span>
                <span className="text-brand-400 transition-transform group-hover:translate-x-1">→</span>
              </div>
              <h2 className="mt-4 font-display text-xl text-ink">{zh ? t.title : t.titleEn}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{descriptions[t.slug]}</p>
              <p className="mt-4 text-xs font-medium text-brand-600">{c.read} →</p>
            </LocaleLink>
          ))}
        </div>

        <p className="mt-10 border-t border-brand-100 pt-6 text-center text-xs leading-relaxed text-muted">
          {c.note}
        </p>
      </div>
    </main>
  )
}
