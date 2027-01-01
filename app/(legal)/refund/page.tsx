import type { Metadata } from 'next'
import { LegalPage, Section } from '@/components/legal/LegalPage'
import { SUPPORT_EMAIL } from '@/lib/content/legal'

export const metadata: Metadata = {
  title: 'Refund & Cancellation Policy',
  description: 'Gelstrix offers a 7-day money-back guarantee, one-tap subscription cancellation and clear rules for single AI report purchases.',
}

export default function RefundPage() {
  return (
    <LegalPage title="Refund & Cancellation Policy">
      <p>
        We want you to feel comfortable trying Gelstrix. This policy explains how cancellation and
        refunds work. It applies to all subscriptions and one-time report purchases.
      </p>

      <Section title="7-day money-back guarantee">
        <p>
          If you are not satisfied, you may request a full refund within 7 days of a purchase or
          subscription charge, no questions asked. For subscriptions, this covers your initial
          charge and any renewal charge made within the last 7 days.
        </p>
      </Section>

      <Section title="How to request a refund">
        <p>
          {SUPPORT_EMAIL ? `Email ${SUPPORT_EMAIL}` : 'Submit a request through our support form'} with your account email address and the transaction date. Our support
          team will review your request and process approved refunds back to your original payment
          method. Refunds are handled manually by our team, so please allow a little time for payment
          providers to reflect the credit on your statement.
        </p>
      </Section>

      <Section title="Cancelling your subscription">
        <p>
          You can cancel anytime in one tap from your account page. Cancellation takes effect at the
          end of the current billing period, and you keep access until then. You never need to
          contact support just to cancel—only to request a refund.
        </p>
      </Section>

      <Section title="The $1 trial">
        <p>
          The $1 seven-day trial converts to a $9.99/month subscription unless you cancel before the
          trial ends. Cancel from your account page at any time during the trial. If you cancel
          before the trial ends, you will not be charged the subscription fee.
        </p>
      </Section>

      <Section title="One-time reports">
        <p>
          If a report was not delivered after the stated preparation period, or you encounter a
          technical problem that prevents access, contact us and we will refund the purchase or
          re-deliver the report, whichever you prefer.
        </p>
      </Section>

      <Section title="Contact">
        <p>{SUPPORT_EMAIL
          ? `For refund or cancellation questions, email ${SUPPORT_EMAIL}.`
          : 'For refund or cancellation questions, use our support form — we reply by email within one business day.'}</p>
      </Section>
    </LegalPage>
  )
}
