# FFC-EX-emc-professional.com

EMC Professional (Emergency Management Consulting) — practical emergency & continuity
planning (static, GitHub Pages).

This repository holds a fully localized static capture of the former WordPress site at
`emc-professional.com` (previously on InterServer DA), migrated as part of the FFC
Wave-1 WordPress-to-Pages program
([FFC-Cloudflare-Automation#702](https://github.com/FreeForCharity/FFC-Cloudflare-Automation/issues/702)).

> **Note:** this is a for-profit property (sites-list classification: For-Profit),
> migrated as a host-exit necessity. The footer carries the minimal
> "Site hosted by Free For Charity" credit, not charity attribution.

## Hosting

- Deployed to GitHub Pages on the default URL:
  <https://freeforcharity.github.io/FFC-EX-emc-professional.com/>
- Deployment runs from `.github/workflows/static.yml` on every push to `main`.
- No custom domain and no DNS changes are configured at this stage.

## Structure

Plain static HTML capture (Divi theme) — no build step. Pages: home, `/services/`,
`/guide/`, `/faqs/`, `/resources/`, `/documents/`, `/contact-2/`.

## Migration notes

- Google Fonts (IBM Plex Sans Condensed, Montserrat, Open Sans) localized — including
  702 inline `fonts.gstatic.com` URLs and the Hummingbird `data-wphbdelayedstyle`
  deferred-load links (converted to normal local stylesheet links).
- WPMUDEV Hummingbird CDN (`hb.wpmucdn.com`) CSS bundles localized to
  `wp-content/ffc-local-css/`.
- 10 Unsplash hero/background images downloaded to `wp-content/ffc-local-images/`
  and all HTML/CSS references rewritten.
- Stripped: CF Insights beacon, wpmudev/matomo analytics, WP runtime cruft
  (wp-json/, feeds, xmlrpc, `?p=` duplicates, `hello-world` sample post,
  author/category archives with gravatar avatars).
- No contact form existed on the site (contact page publishes a phone number).

## Maintenance

- Edit the HTML in place; every push to `main` redeploys.
- `linkcheck.yml` runs lychee weekly and on pushes/PRs to catch link rot.

---

Site hosted by [Free For Charity](https://freeforcharity.org).
