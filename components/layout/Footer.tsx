import { LocaleLink } from './LocaleLink'

export function Footer() {
  return (
    <footer className="border-t border-brand-100 bg-white/60 py-6 pb-24">
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 px-5 text-center">
        <p className="font-display text-lg text-ink">Gelstrix</p>
        <p className="max-w-sm text-xs leading-6 text-muted">
          Gentle astrology for self-reflection. Content is for entertainment only and is not a prediction.
        </p>
        <nav className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-muted">
          <LocaleLink href="/pricing" className="hover:text-brand-600">Pricing</LocaleLink>
          <LocaleLink href="/faq" className="hover:text-brand-600">FAQ</LocaleLink>
          <LocaleLink href="/about" className="hover:text-brand-600">About</LocaleLink>
          <LocaleLink href="/privacy" className="hover:text-brand-600">Privacy</LocaleLink>
          <LocaleLink href="/terms" className="hover:text-brand-600">Terms</LocaleLink>
          <LocaleLink href="/refund" className="hover:text-brand-600">Refund</LocaleLink>
        </nav>
        <p className="text-[11px] text-muted">© {new Date().getFullYear()} Gelstrix</p>
      </div>
    </footer>
  )
}
