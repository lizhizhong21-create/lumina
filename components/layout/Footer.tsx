import { LocaleLink } from './LocaleLink'

const COPY = {
  en: {
    tagline: 'AI astrology by Astra, your AI astrologer. Personal horoscopes and tarot for self-reflection — entertainment only, never a prediction.',
    pricing: 'Pricing', faq: 'FAQ', about: 'About',
    privacy: 'Privacy', terms: 'Terms', refund: 'Refund', support: 'Support',
  },
  zh: {
    tagline: 'Gelstrix 的 AI 占星师 Astra，依据真实星盘生成每日运势、塔罗与深度报告。仅供自我觉察与娱乐参考，不是预言。',
    pricing: '价格', faq: '常见问题', about: '关于我们',
    privacy: '隐私政策', terms: '服务条款', refund: '退款政策', support: '联系客服',
  },
}

export function Footer({ locale = 'en' }: { locale?: string }) {
  const t = locale === 'zh' ? COPY.zh : COPY.en
  return (
    <footer className="border-t border-brand-100 bg-white/60 py-6 pb-24 md:pb-6">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-3 px-5 text-center">
        <p className="font-display text-lg text-ink">✦ Gelstrix</p>
        <p className="max-w-sm text-xs leading-6 text-muted">{t.tagline}</p>
        <nav aria-label={locale === 'zh' ? '页脚导航' : 'Footer navigation'} className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-muted">
          <LocaleLink href="/pricing" className="inline-flex min-h-11 min-w-11 items-center justify-center hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">{t.pricing}</LocaleLink>
          <LocaleLink href="/faq" className="inline-flex min-h-11 min-w-11 items-center justify-center hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">{t.faq}</LocaleLink>
          <LocaleLink href="/about" className="inline-flex min-h-11 min-w-11 items-center justify-center hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">{t.about}</LocaleLink>
          <LocaleLink href="/privacy" className="inline-flex min-h-11 min-w-11 items-center justify-center hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">{t.privacy}</LocaleLink>
          <LocaleLink href="/terms" className="inline-flex min-h-11 min-w-11 items-center justify-center hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">{t.terms}</LocaleLink>
          <LocaleLink href="/refund" className="inline-flex min-h-11 min-w-11 items-center justify-center hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">{t.refund}</LocaleLink>
          <LocaleLink href="/support" className="inline-flex min-h-11 min-w-11 items-center justify-center hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">{t.support}</LocaleLink>
        </nav>
        <p className="text-[11px] text-muted">© {new Date().getFullYear()} Gelstrix</p>
      </div>
    </footer>
  )
}
