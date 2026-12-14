import Link from 'next/link'
import type { Metadata } from 'next'
import { siteConfig } from '@/lib/site.config'
import { pageMetadata } from '@/lib/pageMetadata'
import ContactDetails from '@/components/policy/ContactDetails'
import ContactEmail from '@/components/policy/ContactEmail'

// The date this text last changed in substance. It merged the template's two
// donation policies into this one (FFC footer standard: one donation policy per
// site, branded to the site's own organization).
const EFFECTIVE_DATE = 'December 14, 2026'

export const metadata: Metadata = pageMetadata({
  title: 'Donation Policy',
  description: `Donation Policy for ${siteConfig.name}: ${siteConfig.name} does not accept donations`,
  path: '/donation-policy',
})

const h2 = 'font-[var(--font-faustina)] text-[32px] leading-[40px] mt-8 mb-4'

/**
 * The site's ONE donation policy, always about the site's own organization.
 *
 * Every name, address and claim comes from siteConfig, so a provisioned
 * charity's site publishes the charity's policy with its public email and city
 * and state (ContactDetails), and the template as shipped publishes the
 * supporting organization's. There is no second, supporter-branded donation
 * policy: the gift-acceptance, acknowledgment, recognition and privacy terms
 * that page carried are folded in here.
 */
export default function DonationPolicy() {
  const name = siteConfig.name
  // A legal claim, made only when siteConfig.taxStatusLabel says the
  // organization holds IRS 501(c)(3) recognition.
  const taxExempt = siteConfig.taxStatusLabel.trim() !== ''
  // An EIN still awaiting the charity (listed in siteConfig.pending) is empty:
  // leave the parenthetical out rather than render "(EIN: )".
  const ein = siteConfig.ein.trim()
  const einClause = ein ? ` (EIN: ${ein})` : ''

  return (
    <main id="main-content" className="ffc-container py-16">
      <div className="max-w-4xl mx-auto">
        <h1 className="font-[var(--font-faustina)] text-[48px] leading-[60px] mb-8">
          {name} Donation Policy
        </h1>

        <div className="prose max-w-none font-[var(--font-lato)] text-[18px] leading-[28px]">
          <p>
            <strong>Effective Date:</strong> {EFFECTIVE_DATE}
          </p>
          <p>
            {name} is a business, not a charity. It does not ask for or accept donations through
            this website, and nothing paid to {name} is a charitable gift or tax-deductible as one.
          </p>
          <p>
            Fees for {name}&apos;s planning services are agreed directly with {name} and are
            governed by that agreement. This website does not take payments.
          </p>

          <h2 className={h2}>Contact Us</h2>
          <p>For questions about this policy, please contact us:</p>
        </div>
        {/* Organization, public email, phone (only when published), city and
            state (the address provisioning writes from the application) and
            website, from siteConfig — the same block the other policies use. */}
        <ContactDetails />
      </div>
    </main>
  )
}
