import React from 'react'
import { render, screen } from '@testing-library/react'
import { PENDING_TEXT, isPending, siteConfig } from '../../src/lib/site.config'

// Import page components and their metadata exports
import DonationPolicyPage, { metadata as donationMeta } from '../../src/app/donation-policy/page'
import SecurityAckPage, {
  metadata as securityMeta,
} from '../../src/app/security-acknowledgements/page'
import CookiePolicyPage, { metadata as cookieMeta } from '../../src/app/cookie-policy/page'
import TermsPage, { metadata as termsMeta } from '../../src/app/terms-of-service/page'
import PrivacyPage, { metadata as privacyMeta } from '../../src/app/privacy-policy/page'
import VulnDisclosurePage, {
  metadata as vulnMeta,
} from '../../src/app/vulnerability-disclosure-policy/page'

const pages = [
  { name: 'Donation Policy', Component: DonationPolicyPage, meta: donationMeta },
  { name: 'Security Acknowledgements', Component: SecurityAckPage, meta: securityMeta },
  { name: 'Cookie Policy', Component: CookiePolicyPage, meta: cookieMeta },
  { name: 'Terms of Service', Component: TermsPage, meta: termsMeta },
  { name: 'Privacy Policy', Component: PrivacyPage, meta: privacyMeta },
  { name: 'Vulnerability Disclosure Policy', Component: VulnDisclosurePage, meta: vulnMeta },
]

function escapeForRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

describe('Policy page metadata', () => {
  it.each(pages)('$name should export a title', ({ meta }) => {
    expect(meta.title).toBeDefined()
    expect(typeof meta.title).toBe('string')
    expect((meta.title as string).length).toBeGreaterThan(0)
  })

  it.each(pages)('$name should export a description', ({ meta }) => {
    expect(meta.description).toBeDefined()
    expect(typeof meta.description).toBe('string')
    expect((meta.description as string).length).toBeGreaterThan(0)
  })

  // A page's own title is the PAGE name only. The root layout's
  // `title.template` (`%s | <site name>`) appends the site name, so a page that
  // also carries it renders "Privacy Policy | Acme | Acme". The full
  // composition is asserted for every route in __tests__/app/sitemap.test.ts.
  it.each(pages)('$name title omits the site name the template appends', ({ meta }) => {
    expect(typeof meta.title).toBe('string')
    expect((meta.title as string).length).toBeGreaterThan(0)
    expect(meta.title as string).not.toMatch(
      new RegExp(`\\|\\s*${escapeForRegExp(siteConfig.name)}\\s*$`)
    )
  })
})

describe('Policy page rendering', () => {
  it.each(pages)(
    '$name owns exactly one main landmark with the skip target id',
    ({ Component }) => {
      render(<Component />)
      const mains = screen.getAllByRole('main')

      expect(mains).toHaveLength(1)
      expect(mains[0]).toHaveAttribute('id', 'main-content')
    }
  )

  it('Donation Policy renders heading and EIN', () => {
    render(<DonationPolicyPage />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      `${siteConfig.name} Donation Policy`
    )
    // A pending EIN is empty, and an empty RegExp would match every element.
    if (!isPending('ein')) expect(screen.getByText(new RegExp(siteConfig.ein))).toBeInTheDocument()
  })

  // Same guard as the footer: a number shows only when both parts are set.
  it.each([
    ['both empty', { display: '', tel: '' }],
    ['display only', { display: '(555) 123-4567', tel: '' }],
    ['tel only', { display: '', tel: '5551234567' }],
  ])('Donation Policy shows no phone line when %s', (_label, phone) => {
    const original = { ...siteConfig.phone }
    try {
      siteConfig.phone = { ...phone }
      const { container } = render(<DonationPolicyPage />)
      expect(container.textContent).not.toContain('Phone:')
    } finally {
      siteConfig.phone = original
    }
  })

  it("Donation Policy publishes this organization's public city and state", () => {
    const original = siteConfig.addresses
    try {
      siteConfig.addresses = [{ label: 'Main Address', lines: ['Springfield, IL'], mapUrl: '' }]
      const { container } = render(<DonationPolicyPage />)
      expect(container.textContent).toContain('Main Address: Springfield, IL')
    } finally {
      siteConfig.addresses = original
    }
  })

  it('Donation Policy has a contact email link', () => {
    const { container } = render(<DonationPolicyPage />)
    // A pending email is empty: the placeholder shows, and no empty mailto: link.
    // The email appears twice: in the Refunds section and in Contact Us.
    if (isPending('email')) {
      for (const note of screen.getAllByText(PENDING_TEXT)) expect(note.closest('a')).toBeNull()
      expect(container.querySelector('a[href^="mailto:"]')).toBeNull()
      return
    }
    const emailLinks = screen.getAllByText(siteConfig.contactEmail)
    expect(emailLinks.length).toBeGreaterThan(0)
    for (const link of emailLinks) {
      expect(link.closest('a')).toHaveAttribute('href', `mailto:${siteConfig.contactEmail}`)
    }
  })

  // EMC Professional is a for-profit business (WHMCS client 278): its donation
  // policy says it takes no donations and makes no tax claim.
  it('Donation Policy says this business accepts no donations and makes no tax claim', () => {
    const { container } = render(<DonationPolicyPage />)
    const text = container.textContent ?? ''
    expect(text).toContain(`${siteConfig.name} is a business, not a charity.`)
    expect(text).toContain('does not ask for or accept donations')
    expect(text).not.toMatch(/501\(c\)\(3\)|EIN|receipt for tax purposes/)
  })

  it('Security Acknowledgements renders heading', () => {
    render(<SecurityAckPage />)
    expect(screen.getByText('Security Acknowledgements')).toBeInTheDocument()
  })

  it('Security Acknowledgements links to vulnerability disclosure policy', () => {
    render(<SecurityAckPage />)
    const link = screen.getByText('Vulnerability Disclosure Policy')
    expect(link.closest('a')).toHaveAttribute('href', '/vulnerability-disclosure-policy')
  })

  it('Cookie Policy renders heading', () => {
    render(<CookiePolicyPage />)
    expect(screen.getByText('Cookie Policy')).toBeInTheDocument()
  })

  it('Terms of Service renders heading', () => {
    render(<TermsPage />)
    expect(screen.getByRole('heading', { name: /Terms of Service/ })).toBeInTheDocument()
  })

  it('Privacy Policy renders heading', () => {
    render(<PrivacyPage />)
    expect(screen.getByText('Privacy Policy')).toBeInTheDocument()
  })

  // The copy is static: no comments, accounts, uploads, payments or newsletter
  // form. The policy must not describe features visitors cannot find here.
  it('Privacy Policy describes only what this site does', () => {
    const { container } = render(<PrivacyPage />)
    const text = container.textContent ?? ''
    expect(text).toContain('no accounts, sign-up forms, comment forms or online payments')
    expect(text).toContain('This site sets one cookie')
    expect(text).not.toMatch(
      /log in|login|upload|leave comments|spam detection|process transactions|user profile/i
    )
  })

  // JSX drops the line break after an expression, which once joined the name to
  // the next word ("EMC Professionalhas never received").
  it.each(pages)('$name keeps a space after the organization name', ({ Component }) => {
    const { container } = render(<Component />)
    expect(container.textContent).not.toMatch(
      new RegExp(`${escapeForRegExp(siteConfig.name)}[a-z]`)
    )
  })

  it('Vulnerability Disclosure Policy renders heading', () => {
    render(<VulnDisclosurePage />)
    expect(
      screen.getByRole('heading', { name: /Vulnerability Disclosure Policy/ })
    ).toBeInTheDocument()
  })
})
