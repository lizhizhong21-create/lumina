import type { Metadata } from 'next'
import { LocaleLink } from '@/components/layout/LocaleLink'
import { getLocale } from '@/lib/locale-server'
import { CORE_TOPICS } from '@/lib/content/astrology-core'
import { topGuidesForLocale } from '@/lib/content/guide-links'
import { SITE_URL } from '@/lib/seo-locale'

export const dynamic = 'force-dynamic'

import { pageMetadata } from '@/lib/content/seo-meta'

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('astrology')
}

const ZH = {
  eyebrow: '✧ 占星入门 ✧',
  title: '读懂星空的语言',
  lead: '从四元素到本命盘，用西方占星的源头体系，陪你认识这张属于你的星空地图。东方智慧是看待它的视角，不改变占星本身的含义。',
  read: '阅读指南',
  guides: 'Astra热门指南',
  body1: '西方占星把出生那一刻的天空视作一张象征地图：太阳星座指向核心动力，月亮星座关乎情绪需求，上升星座影响你与世界相处的方式；行星、宫位与相位则补充细节。理解这些基础构件，比记住模糊标签更能读懂一份运势。',
  body2: '在 Gelstrix，AI 占星师「Astra」先以真实天文算法计算星盘，再用平实语言解释符号含义。所有内容仅供自我觉察与娱乐：Astra是 AI 角色，不是人类占星师，不预测具体事件，也不提供医疗、法律或财务建议。',
  note: '所有内容仅供娱乐与自我反思，不构成预测或专业建议。',
}

const EN = {
  eyebrow: '✧ Astrology basics ✧',
  title: 'The language of the sky',
  lead: 'From the four elements to the natal chart—a source-faithful guide to Western astrology. Eastern wisdom is a lens, never a change to the meaning.',
  read: 'Read guide',
  guides: 'Popular Astra guides',
  body1: 'Western astrology reads a birth chart as a symbolic map of the sky at the moment you were born. Your sun sign shows core drives, the Moon points to emotional needs, and the rising sign shapes how you meet the world. Planets, houses and aspects add context. Learning these building blocks helps you read any horoscope with more clarity instead of memorising vague labels.',
  body2: 'On Gelstrix, Astra — our AI astrologer — computes real astronomical positions first, then explains the symbols in plain language. Every reading is written for self-reflection and entertainment only: Astra is an AI character, never a human astrologer, and never predicts specific events or gives medical, legal or financial advice.',
  note: 'All content is for entertainment and self-reflection only—never prediction or professional advice.',
}

export default async function AstrologyIndexPage() {
  const locale = await getLocale()
  const zh = locale === 'zh'
  const c = zh ? ZH : EN
  const guides = await topGuidesForLocale(locale, 8)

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
        <p className="mt-4 text-sm leading-7 text-ink/85">{c.body1}</p>
        <p className="mt-3 text-sm leading-7 text-ink/85">{c.body2}</p>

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

        {guides.length ? (
          <section className="mt-12">
            <h2 className="font-display text-2xl text-ink">{c.guides} ✦</h2>
            <ul className="mt-4 divide-y divide-brand-100 rounded-2xl border border-brand-100 bg-white/80">
              {guides.map((g) => (
                <li key={g.slug}>
                  <LocaleLink
                    href={`/guide/${g.slug}`}
                    className="block px-5 py-3 text-sm text-brand-700 hover:bg-brand-50"
                  >
                    {g.h1}
                  </LocaleLink>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <p className="mt-10 border-t border-brand-100 pt-6 text-center text-xs leading-relaxed text-muted">
          {c.note}
        </p>
      </div>
    </main>
  )
}
