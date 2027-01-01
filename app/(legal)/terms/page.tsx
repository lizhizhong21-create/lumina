import type { Metadata } from 'next'
import { LegalPage, Section } from '@/components/legal/LegalPage'
import { LEGAL_ENTITY_NAME, SERVICE_NAME, SUPPORT_EMAIL } from '@/lib/content/legal'

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'Terms governing your use of Gelstrix, operated by Hong Kong Outsmart Technology Company Limited, including the self-reflection-only boundary for AI astrology content.',
}

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service">
      <p>
        These Terms of Service (&ldquo;Terms&rdquo;) are an agreement between you and{' '}
        {LEGAL_ENTITY_NAME} (&ldquo;we&rdquo;, &ldquo;us&rdquo;) governing your use of {SERVICE_NAME}.
        By accessing or using the service you agree to these Terms. Please read them carefully.
      </p>

      <Section title="Nature of content">
        <p>
          All horoscopes, tarot readings, compatibility scores and reports are provided for
          entertainment and self-reflection only. They are not predictions and do not constitute
          medical, legal, financial, or other professional advice. Do not make important decisions
          solely based on this content. {SERVICE_NAME} is a companion, never a prediction.
        </p>
      </Section>

      <Section title="Eligibility and accounts">
        <p>
          You must be at least 13 years old to use the service. You are responsible for keeping your
          account credentials secure and for all activity under your account, and for providing
          accurate information. Please notify us promptly of any unauthorised use.
        </p>
      </Section>

      <Section title="Subscriptions and automatic renewal">
        <p>
          Paid plans renew automatically at the price shown at checkout unless you cancel before the
          end of the current billing period. The $1 seven-day trial converts to a $9.99/month
          subscription after the trial ends, as clearly disclosed before purchase. You may cancel at
          any time from your account page in one tap; cancellation takes effect at the end of the
          current billing period, and you keep access until then. Prices may vary by currency and
          region, and applicable taxes may be added at checkout.
        </p>
      </Section>

      <Section title="Digital content delivery">
        <p>
          In-depth reports are generated for you and become available in your account within a few
          minutes. Content becomes available in your account once ready.
          Because each reading is generated for you, similar questions may produce different
          readings.
        </p>
      </Section>

      <Section title="Refunds">
        <p>
          You may request a full refund within 7 days of a purchase or subscription charge. See our{' '}
          <a href="/refund" className="text-brand-600 underline">Refund Policy</a> for details.
        </p>
      </Section>

      <Section title="Acceptable use">
        <p>
          Do not misuse the service, attempt to access other accounts, reverse engineer, or use
          automated means to scrape content. We may suspend or terminate accounts that violate these
          Terms.
        </p>
      </Section>

      <Section title="Intellectual property">
        <p>
          The service, its design, and the content it generates are protected by applicable
          intellectual property laws. You may use generated content for your personal, non-commercial
          purposes.
        </p>
      </Section>

      <Section title="Disclaimer and limitation of liability">
        <p>
          The service is provided &ldquo;as is&rdquo;. To the fullest extent permitted by law, we
          disclaim implied warranties and are not liable for indirect or consequential losses arising
          from your use of the service or reliance on its content.
        </p>
      </Section>

      <Section title="Governing law and jurisdiction">
        <p>
          These Terms are governed by the laws of Hong Kong, and the courts of Hong Kong have
          exclusive jurisdiction over any dispute arising out of or in connection with them.
        </p>
      </Section>

      <Section title="Changes and contact">
        <p>
          We may update these Terms from time to time. Continued use after changes constitutes
          acceptance. The effective date at the top reflects the latest version.{' '}
          {SUPPORT_EMAIL
            ? `Contact us at ${SUPPORT_EMAIL} with any questions.`
            : 'Use our support form for any questions — we reply by email within one business day.'}
        </p>
      </Section>
    </LegalPage>
  )
}
