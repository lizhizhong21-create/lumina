import type { Metadata } from 'next'
import { LegalPage, Section } from '@/components/legal/LegalPage'
import { LEGAL_ENTITY_NAME, SERVICE_NAME, SUPPORT_EMAIL } from '@/lib/content/legal'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How Hong Kong Outsmart Technology Company Limited collects, uses and protects your account, birth-chart and payment data on Gelstrix.',
}

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy">
      <p>
        {LEGAL_ENTITY_NAME} (&ldquo;we&rdquo;, &ldquo;us&rdquo;, &ldquo;our&rdquo;) operates {SERVICE_NAME}.
        This policy explains what information we collect, why we collect it, how we use it, and the
        choices you have. By using the service you agree to the practices described here.
      </p>

      <Section title="Information we collect">
        <p>
          <strong>Account information.</strong> Your email address and a password (stored only as a
          secure hash), plus your language and currency preferences.
        </p>
        <p>
          <strong>Birth details.</strong> If you choose to provide them: date of birth, time of birth,
          place of birth, and timezone. These are used solely to personalise your readings.
        </p>
        <p>
          <strong>Usage and device information.</strong> Pages you visit, approximate region derived
          from your IP address (used to detect language and currency), browser type, and basic
          technical logs. We do not use this to track you across other websites.
        </p>
        <p>
          <strong>Purchase records.</strong> Subscription and one-time purchase history, transaction
          IDs, and entitlement status. We do not store full card numbers—payments are handled by our
          payment provider.
        </p>
      </Section>

      <Section title="How we use your information">
        <p>
          To create and secure your account, generate personalised horoscopes, tarot readings and
          reports, process payments, deliver purchased content, provide customer support, and improve
          the quality of the service. We process your data only where we have a lawful basis: to
          perform our contract with you, to comply with legal obligations, or with your consent.
        </p>
      </Section>

      <Section title="AI and content generation">
        <p>
          Some content is generated with the help of AI models. When you request a reading, the
          information needed to produce it (such as your birth details and the question you ask) is
          sent to our AI provider strictly for that purpose. Your personal data is not used to train
          models, and birth details are never sold. All content is for entertainment and
          self-reflection, not professional advice.
        </p>
      </Section>

      <Section title="Cookies">
        <p>
          We use essential cookies to keep you signed in and to remember your language choice. We do
          not use advertising or cross-site tracking cookies.
        </p>
      </Section>

      <Section title="Data sharing and retention">
        <p>
          We share data only with service providers who help us operate—such as our hosting provider,
          database provider, payment provider, and AI provider—and only to the extent needed. We keep
          your data for as long as your account is active, and delete or anonymise it after account
          deletion, except where retention is required by law (for example, transaction records for
          accounting).
        </p>
      </Section>

      <Section title="Your rights">
        <p>
          You may request access to, correction of, or deletion of your personal data at any time by
          {SUPPORT_EMAIL ? `contacting us at ${SUPPORT_EMAIL}` : 'contacting us through our support form'}. You can also delete your account from your account
          settings. Depending on where you live, you may have additional rights under applicable data
          protection law, including the right to object to processing or to request a portable copy of
          your data.
        </p>
      </Section>

      <Section title="Children">
        <p>
          The service is not intended for children under 13. We do not knowingly collect personal
          data from children. If you believe a child has provided us with data, please contact us and
          we will delete it.
        </p>
      </Section>

      <Section title="Changes to this policy">
        <p>
          We may update this policy from time to time. The effective date at the top will reflect the
          latest version, and we will notify you of material changes where appropriate.
        </p>
      </Section>

      <Section title="Contact">
        <p>
          {SUPPORT_EMAIL
            ? `For privacy questions or requests, email ${SUPPORT_EMAIL}.`
            : 'For privacy questions or requests, use our support form — we reply by email within one business day.'}
        </p>
      </Section>
    </LegalPage>
  )
}
