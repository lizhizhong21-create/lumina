// AI 占星大师 Astra 展示卡片。
// 服务端组件：语言由 props 传入（调用方用 getLocale() 获取）。
// 关键：诚实边界声明（AI 角色 + 娱乐定位）显著展示——这是信任的核心。
// 首页主入口：直接渲染 Astra 的迎宾语与「Ask Astra」CTA，让 AI 占星师从幕后走到台前。

import MasterAvatar from './MasterAvatar'
import { LocaleLink } from '@/components/layout/LocaleLink'
import { masterCopy } from '@/lib/content/master'
import { uiCopy } from '@/lib/content/ui'
import type { Locale } from '@/lib/i18n'

function SpecialtyIcon({ name }: { name: string }) {
  const common = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  if (name === 'chart') {
    return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M12 3v3M12 18v3M3 12h3M18 12h3" /><circle cx="12" cy="12" r="3" /></svg>
  }
  if (name === 'tarot') {
    return <svg {...common}><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M12 7l1.4 3.2 3.4.3-2.6 2.2.8 3.3L12 14.3 9 16l.8-3.3L7.2 10.5l3.4-.3z" /></svg>
  }
  if (name === 'daily') {
    return <svg {...common}><path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z" /></svg>
  }
  return <svg {...common}><circle cx="6" cy="12" r="3" /><circle cx="18" cy="12" r="3" /><path d="M8.5 12h7" /></svg>
}

export default function MasterGuide({ locale, compact = false }: { locale: Locale; compact?: boolean }) {
  const m = masterCopy(locale)
  const u = uiCopy(locale)
  const zh = locale === 'zh'

  return (
    <section id="astra" className="dream-panel mx-auto mt-14 max-w-5xl px-6 py-10 md:px-10">
      <div className="flex flex-col items-center gap-8 md:flex-row md:items-start">
        {/* 角色形象 */}
        <div className="flex shrink-0 flex-col items-center">
          <div className="rounded-full bg-gradient-to-br from-brand-50 to-accent-500/10 p-2 ring-2 ring-brand-100">
            <MasterAvatar size={compact ? 108 : 132} />
          </div>
          <p className="mt-2 font-display text-lg font-medium text-ink">{zh ? m.name : m.nameEn}</p>
          <p className="text-xs text-muted">{m.role}</p>
          <span className="mt-2 rounded-full bg-white/90 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.18em] text-brand-600">
            ✦ AI astrologer
          </span>
        </div>

        {/* 角色介绍 */}
        <div className="flex-1 text-center md:text-left">
          <p className="mb-2 font-mono text-xs uppercase tracking-[0.3em] text-brand-600">
            ✧ {zh ? m.title : m.titleEn} ✧
          </p>
          <h2 className="font-display text-2xl font-semibold text-ink md:text-3xl">
            {m.tagline}
          </h2>

          {/* Astra 的迎宾语：AI 占星师直接对用户说话 */}
          <blockquote className="mx-auto mt-5 max-w-xl rounded-card border border-brand-100 bg-white/80 px-5 py-4 text-sm italic leading-7 text-ink/85 md:mx-0">
            “{m.greeting}”
          </blockquote>

          {/* 真实入口：Ask Astra */}
          <div className="mt-5 flex flex-wrap justify-center gap-3 md:justify-start">
            <LocaleLink href="/horoscope" className="btn-gradient">
              {u.askAstra}
            </LocaleLink>
            {!compact && (
              <LocaleLink
                href="/onboarding"
                className="inline-flex items-center justify-center rounded-full border border-brand-200 bg-white/80 px-6 py-3 font-medium text-brand-700 transition-all hover:-translate-y-0.5 hover:shadow-soft"
              >
                {u.birthProfile}
              </LocaleLink>
            )}
          </div>

          {!compact && (
            <>
              <p className="mt-4 leading-relaxed text-muted">{m.bio[0]}</p>

              {/* 性格标签 */}
              <div className="mt-5 flex flex-wrap justify-center gap-2 md:justify-start">
                {m.traits.map((t) => (
                  <span key={t} className="rounded-full bg-brand-50 px-3 py-1 text-xs text-brand-700">
                    {t}
                  </span>
                ))}
              </div>

              {/* 四项能力 */}
              <div className="mt-7 grid grid-cols-2 gap-3">
                {m.specialties.map((s) => (
                  <div key={s.key} className="flex items-start gap-3 rounded-card bg-white/70 p-4">
                    <span className="mt-0.5 text-brand-500"><SpecialtyIcon name={s.icon} /></span>
                    <div>
                      <p className="text-sm font-medium text-ink">{s.title}</p>
                      <p className="mt-1 text-xs leading-relaxed text-muted">{s.body}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* 东方力量与占星内核的关系（关键：不篡改内核） */}
              <div className="mt-6 rounded-card border border-brand-100 bg-brand-50/50 p-4">
                <p className="text-xs leading-relaxed text-ink/80">{m.origin}</p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* 诚实边界声明：信任核心，显著展示 */}
      <div className="mt-8 flex items-start gap-2 border-t border-brand-100 pt-5 text-xs leading-relaxed text-muted">
        <span aria-hidden="true" className="mt-0.5 text-brand-500">✦</span>
        <p>{m.disclaimer}</p>
      </div>
    </section>
  )
}
