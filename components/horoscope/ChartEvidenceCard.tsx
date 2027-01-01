'use client'

// 个人星盘证据卡：把 AI 实际读取的星盘参数与当日过境显性化，
// 并生成一张随出生日期与当天星象变化的极简 SVG 星盘卡供保存/分享。
// 这是「千人千面」最直观的证据：同一天、同一星座的两个人，卡片点位与角度不同。
import { useState } from 'react'
import { Download, Sparkles } from 'lucide-react'
import { signName, ZODIAC_SIGNS, type SignKey } from '@/lib/astrology/signs'
import type { PersonalChart } from '@/lib/astrology/personal'

const TXT = {
  en: {
    title: 'What Astra read from your chart',
    why: 'Two people born on the same day under the same Sun sign can still get different readings — your Moon, rising sign and today’s Moon angle change which themes come forward.',
    sun: 'Sun', moon: 'Moon', rising: 'Rising', todayMoon: 'Today’s Moon', angle: 'Moon angle',
    focus: 'Today’s focus',
    save: 'Save my chart card',
    saved: 'Saved as SVG',
    unknown: 'Add birth time & place',
    aspect: {
      conjunction: 'Close together', sextile: 'Gentle flow', square: 'Productive tension',
      trine: 'Easy flow', opposition: 'Balance needed', other: 'Quiet stretch',
    } as Record<string, string>,
  },
  zh: {
    title: 'Astra 读到了你的这些星盘信息',
    why: '同一天出生、同一个太阳星座的人，解读也会不同——你的月亮、上升与今日月亮的角度，决定了今天哪些主题被放到前面。',
    sun: '太阳', moon: '本命月亮', rising: '上升', todayMoon: '今日月亮', angle: '月亮相位角',
    focus: '今日重点',
    save: '保存我的星盘卡',
    saved: '已保存为 SVG',
    unknown: '补充出生时间与地点可计算',
    aspect: {
      conjunction: '紧密贴合', sextile: '柔和顺畅', square: '带张力的推动',
      trine: '和谐顺流', opposition: '需要平衡', other: '平缓区间',
    } as Record<string, string>,
  },
}

function signIndex(sign: SignKey | null): number {
  if (!sign) return -1
  return ZODIAC_SIGNS.findIndex((s) => s.key === sign)
}

/** 圆盘坐标：0° 在正上方（上升点位置），顺时针递增 */
function pointOnWheel(angleDeg: number, radius: number, cx = 80, cy = 80) {
  const rad = ((angleDeg - 90) * Math.PI) / 180
  return { x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) }
}

function buildChartSvg(chart: PersonalChart, locale: string): string {
  const t = locale === 'zh' ? TXT.zh : TXT.en
  const cx = 80
  const cy = 80
  const sunIdx = signIndex(chart.sun)
  const moonIdx = signIndex(chart.moon)
  const risingIdx = signIndex(chart.rising)
  const todayIdx = signIndex(chart.todayMoon)

  const ticks = Array.from({ length: 12 }, (_, i) => {
    const a = i * 30
    const p1 = pointOnWheel(a, 64)
    const p2 = pointOnWheel(a, 72)
    const label = pointOnWheel(a + 15, 54)
    return `<line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}" stroke="#C4B5FD" stroke-width="1"/><text x="${label.x.toFixed(1)}" y="${(label.y + 3).toFixed(1)}" font-size="9" text-anchor="middle" fill="#8B7CA8">${ZODIAC_SIGNS[i].symbol}</text>`
  }).join('')

  const dot = (idx: number, color: string, r: number, ring = false) => {
    if (idx < 0) return ''
    const p = pointOnWheel(idx * 30 + 15, 40)
    return `${ring ? `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r + 4}" fill="none" stroke="${color}" stroke-width="1.2" stroke-dasharray="2 2"/>` : ''}<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r}" fill="${color}" stroke="#fff" stroke-width="1.5"/>`
  }

  const asc = pointOnWheel(0, 78)
  const moonP = moonIdx >= 0 ? pointOnWheel(moonIdx * 30 + 15, 40) : null
  const todayP = todayIdx >= 0 ? pointOnWheel(todayIdx * 30 + 15, 40) : null

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="160" height="160">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#F5F3FF"/><stop offset="100%" stop-color="#FCE7F3"/></linearGradient></defs>
  <rect width="160" height="160" rx="24" fill="url(#g)"/>
  <circle cx="${cx}" cy="${cy}" r="72" fill="none" stroke="#DDD6FE" stroke-width="1"/>
  <circle cx="${cx}" cy="${cy}" r="64" fill="none" stroke="#DDD6FE" stroke-width="1"/>
  ${ticks}
  ${moonP && todayP ? `<line x1="${moonP.x.toFixed(1)}" y1="${moonP.y.toFixed(1)}" x2="${todayP.x.toFixed(1)}" y2="${todayP.y.toFixed(1)}" stroke="#EC4899" stroke-width="1.2" stroke-dasharray="3 3" opacity="0.8"/>` : ''}
  ${dot(moonIdx, '#6366F1', 4.5)}
  ${dot(sunIdx, '#F59E0B', 5)}
  ${dot(todayIdx, '#EC4899', 4, true)}
  <line x1="${cx}" y1="8" x2="${cx}" y2="152" stroke="#A78BFA" stroke-width="1.2" opacity="0.6"/>
  <line x1="8" y1="${cy}" x2="152" y2="${cy}" stroke="#A78BFA" stroke-width="1.2" opacity="0.6"/>
  <circle cx="${asc.x.toFixed(1)}" cy="${asc.y.toFixed(1)}" r="2.5" fill="#A78BFA"/>
  <text x="80" y="156" font-size="8" text-anchor="middle" fill="#8B7CA8" font-family="sans-serif">Gelstrix · Astra · ${chart.moonSunAngle}° · ${chart.aspect}</text>
</svg>`
}

export function ChartEvidenceCard({
  chart,
  focusLabels,
  locale = 'en',
}: {
  chart: PersonalChart
  focusLabels: string[]
  locale?: string
}) {
  const t = locale === 'zh' ? TXT.zh : TXT.en
  const [saved, setSaved] = useState(false)
  const rows = [
    { label: t.sun, value: `${ZODIAC_SIGNS[Math.max(0, signIndex(chart.sun))].symbol} ${signName(chart.sun, locale)}`, color: 'text-amber-600' },
    { label: t.moon, value: chart.moon ? `${ZODIAC_SIGNS[Math.max(0, signIndex(chart.moon))].symbol} ${signName(chart.moon, locale)}` : t.unknown, color: 'text-brand-600' },
    { label: t.rising, value: chart.rising ? `${ZODIAC_SIGNS[Math.max(0, signIndex(chart.rising))].symbol} ${signName(chart.rising, locale)}` : t.unknown, color: 'text-brand-600' },
    { label: t.todayMoon, value: `${ZODIAC_SIGNS[Math.max(0, signIndex(chart.todayMoon))].symbol} ${signName(chart.todayMoon, locale)}`, color: 'text-accent-600' },
    { label: t.angle, value: `${chart.moonSunAngle}° · ${t.aspect[chart.aspect] || chart.aspect}`, color: 'text-ink' },
  ]

  function download() {
    const svg = buildChartSvg(chart, locale)
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `gelstrix-chart-${chart.sun}-${chart.todayMoon}.svg`
    a.click()
    URL.revokeObjectURL(url)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <section className="mt-6 rounded-card border border-brand-200/80 bg-white p-5 shadow-soft">
      <div className="flex items-center gap-2 text-sm font-semibold text-ink">
        <Sparkles size={16} className="text-brand-500" aria-hidden="true" />
        <h2>{t.title}</h2>
      </div>
      <div className="mt-4 flex flex-col items-center gap-5 sm:flex-row sm:items-start">
        <div
          className="shrink-0 overflow-hidden rounded-2xl border border-brand-100"
          dangerouslySetInnerHTML={{ __html: buildChartSvg(chart, locale) }}
        />
        <div className="min-w-0 flex-1">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5">
            {rows.map((r) => (
              <div key={r.label} className="min-w-0">
                <dt className="text-[11px] text-muted">{r.label}</dt>
                <dd className={`truncate text-sm font-medium ${r.color}`}>{r.value}</dd>
              </div>
            ))}
          </dl>
          {focusLabels.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              <span className="text-[11px] text-muted">{t.focus}:</span>
              {focusLabels.map((label) => (
                <span key={label} className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] text-brand-700">
                  {label}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
      <p className="mt-4 text-xs leading-6 text-muted">{t.why}</p>
      <button
        type="button"
        onClick={download}
        className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full border border-brand-200 bg-brand-50/60 px-4 text-xs font-medium text-brand-700 transition-colors hover:border-brand-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
      >
        <Download size={14} aria-hidden="true" />
        <span aria-live="polite">{saved ? t.saved : t.save}</span>
      </button>
    </section>
  )
}
