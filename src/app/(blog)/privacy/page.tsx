import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How The Curator handles your data.',
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#fbf9f8]">
      <div className="max-w-2xl mx-auto px-6 py-16">
        {/* Header */}
        <div className="mb-12">
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#af5cfe] mb-3">Legal</p>
          <h1
            className="font-serif text-5xl font-bold text-[#121212] mb-4"
            style={{ letterSpacing: '-0.03em' }}
          >
            Privacy Policy
          </h1>
          <p className="text-sm text-[#797b7b]">Last updated: April 2026</p>
        </div>

        {/* Intro */}
        <div className="prose-editorial mb-10">
          <p className="text-base text-[#5d5f60] leading-relaxed">
            At <strong className="text-[#303333]">The Curator</strong>, we respect your privacy and are
            committed to being transparent about how we collect, use, and protect your information.
            This policy explains what data we collect when you visit our publication and how it is handled.
          </p>
        </div>

        <div className="space-y-10">
          <Section title="Information We Collect">
            <p>
              We collect minimal information necessary to operate the publication. This includes:
            </p>
            <ul>
              <li>
                <strong>Email address</strong> — when you subscribe to our newsletter or create an account.
              </li>
              <li>
                <strong>Profile information</strong> — name and avatar URL, if you choose to provide them.
              </li>
              <li>
                <strong>Usage data</strong> — page views and reading patterns, collected anonymously to
                understand which content resonates with our readers.
              </li>
            </ul>
            <p>
              We do not collect financial information. We do not track you across other websites.
            </p>
          </Section>

          <Section title="How We Use Your Information">
            <ul>
              <li>To send newsletter emails you have subscribed to.</li>
              <li>To personalize your reading experience.</li>
              <li>To improve the quality and relevance of our editorial content.</li>
              <li>To maintain the security and integrity of the platform.</li>
            </ul>
            <p>
              We do not sell, rent, or share your personal data with third parties for marketing purposes.
            </p>
          </Section>

          <Section title="Cookies">
            <p>
              We use minimal, functional cookies to maintain your session when you log in. We do not use
              advertising cookies or third-party tracking pixels.
            </p>
          </Section>

          <Section title="Data Storage and Security">
            <p>
              Your data is stored securely via{' '}
              <span className="text-[#303333] font-medium">Supabase</span>, which provides
              industry-standard encryption at rest and in transit. We take reasonable precautions
              to protect your information, though no system is completely impenetrable.
            </p>
          </Section>

          <Section title="Your Rights">
            <p>You have the right to:</p>
            <ul>
              <li>Access the personal data we hold about you.</li>
              <li>Request deletion of your account and associated data.</li>
              <li>Unsubscribe from our newsletter at any time via the link in any email.</li>
              <li>Update or correct your profile information in your account settings.</li>
            </ul>
            <p>
              To exercise any of these rights, please contact us directly.
            </p>
          </Section>

          <Section title="Third-Party Services">
            <p>
              The Curator uses a small number of third-party services to operate:
            </p>
            <ul>
              <li>
                <strong>Supabase</strong> — database and authentication hosting.
              </li>
              <li>
                <strong>Vercel</strong> — website hosting and delivery.
              </li>
              <li>
                <strong>Google Gemini</strong> — AI-assisted editorial tools (admin only, no reader data
                is transmitted).
              </li>
            </ul>
          </Section>

          <Section title="Changes to This Policy">
            <p>
              We may update this policy from time to time. When we do, we will update the date at the top
              of this page. Continued use of The Curator after changes constitutes acceptance of the
              updated policy.
            </p>
          </Section>
        </div>

        {/* Footer nav */}
        <div className="mt-16 pt-8 border-t border-[rgba(177,178,178,0.15)] flex items-center gap-6 text-sm text-[#797b7b]">
          <Link href="/" className="hover:text-[#303333] transition-all duration-200">
            ← Back to Journal
          </Link>
          <Link href="/about" className="hover:text-[#303333] transition-all duration-200">
            About
          </Link>
        </div>
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2
        className="font-serif text-2xl font-bold text-[#121212] mb-4"
        style={{ letterSpacing: '-0.01em' }}
      >
        {title}
      </h2>
      <div className="text-[#5d5f60] text-sm leading-relaxed space-y-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 [&_strong]:text-[#303333] [&_strong]:font-semibold">
        {children}
      </div>
    </section>
  )
}
