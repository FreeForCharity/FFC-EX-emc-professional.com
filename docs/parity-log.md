# Parity log: emc-professional.com static copy

This log tracks the parity rounds that compare the static copy at
https://freeforcharity.github.io/FFC-EX-emc-professional.com/ with the live
WordPress site at https://emc-professional.com, before FFC points the domain at
GitHub Pages and deletes the WordPress site. Each round adds a dated section.
Read it before starting a round, and don't redo settled work.

Groups:

- **Blocks cutover:** something that works on the live site would break or be
  lost, and it can be fixed in this repo.
- **Blocks cutover: FFC admin:** blocks cutover, but it's DNS, Cloudflare or
  server work for FFC admins, not this repo.
- **Doesn't block:** everything else.

## Round 1: 2026-12-18

### Safety check

The header check (stop if `https://emc-professional.com/` returns an
`x-github-request-id` header) couldn't run: the network this round ran from
refuses emc-professional.com for direct requests, so the response headers
weren't readable. Instead, the live home page was read through a page fetch and a
browser: it carries the `WordPress 7.2` generator tag and no FFC footer, so the
domain still pointed at the old WordPress server. Antonio approved going ahead
on that evidence. Run the real header check in the next round if the network
allows it.

### What this round checked

Known items from the 2026-12-17 review, plus a light pass over both sites in a
browser at phone width (600px) and desktop width (1280px): home and contact
pages side by side, the cookie notice, the policy pages' wording against what
the site actually loads, and a few old WordPress addresses (`/feed/`,
`/wp-sitemap.xml`, `/robots.txt`). The 2026-12-17 checks (all pages load, text,
images, video, FAQ dropdowns, phone menu) weren't repeated. Home and contact
match at both widths.

### PRs

| PR  | What it does                                                                   | State at time of writing |
| --- | ------------------------------------------------------------------------------ | ------------------------ |
| #34 | Runs the clone smoke test in E2E (until merged, E2E runs zero tests)           | Checks pass; not merged  |
| #35 | `/contact/` forwards to `/contact-2/` (meta refresh, link, canonical)          | Checks pass; not merged  |
| #36 | Serves `/wp-content/uploads/2026/01/image.jpeg` at its original path           | Checks pass; not merged  |
| #37 | Cookie policy no longer describes analytics and ad tools the site doesn't load | Open; not merged         |
| #38 | Privacy policy: same correction in its GDPR and California sections            | Open; not merged         |
| #39 | Cookie notice no longer says the site sets analytics cookies with consent      | Open; not merged         |

None of these were merged in round 1. Main is protected by a merge queue, and
the session that ran this round can open PRs but can't add them to the queue,
so they wait for someone with access to press "Merge when ready". Because
nothing was merged, there was no deploy to verify.

### Blocks cutover

- `/contact/` returns 404 on the copy; the live site redirects it to
  `/contact-2/`. Fixed in #35 once merged.
- `/wp-content/uploads/2026/01/image.jpeg` returns 404 on the copy (it exists
  only as `image.jpg`). Fixed in #36 once merged.

### Blocks cutover: FFC admin

- `emc-professional.org` redirects through the old WordPress server, which dies
  when that server is deleted. Its deep links are already broken: `/services/`
  goes to `emc-professional.comservices/`. It needs a Cloudflare redirect rule.
- The cutover workflow (120) must be run with `legacy_apex_ip=192.64.86.202`.
- The live site sends a 30-day HSTS header, so keep the old server up until
  HTTPS works on GitHub Pages.
- 15 media-library files on the live site aren't used by any page or present in
  this repo. Back up WordPress before deleting it.

### Doesn't block

- The cookie policy, privacy policy and cookie notice described Google
  Analytics, Microsoft Clarity, the Meta Pixel and Google Ad Grants data
  sharing, but the site configures none of them. Corrected in #37, #38 and #39.
  These aren't parity differences (the live site doesn't have these pages), but
  they were statements that aren't true for this site.
- The privacy policy's section 3.3 still describes WordPress comment, login and
  article-editing cookies, which the static copy doesn't have. Left for the
  owner; noted on issue #22.
- `/feed/` on the live site is an RSS feed whose only item is the WordPress
  "Hello world!" demo post. The copy has no feed. Nothing of value is lost.
- `/wp-sitemap.xml` returns 404 on the live site too. The copy generates its own
  `sitemap.xml`. Once #35 is merged, that sitemap also lists `/contact/`, which
  is `noindex` with a canonical to `/contact-2/`; harmless.
- The live Contact page's Email button points at `emconsult74@gamil.com` (a
  typo); the copy uses `emconsult74@gmail.com`, like the rest of the live site.
  Already on issue #22.
- Issue #24 ("Production deployment failed") is from the deploy run of
  2026-12-14 04:55 UTC. The five deploys after it, the latest on 2026-12-14 at
  08:33 UTC, all succeeded, and each was followed by a passing post-deploy smoke
  test. Left open for whoever owns it to close.
- Owner questions on issue #22: "Hello world!", its category and author pages
  and the empty Documents page are WordPress leftovers (already there); the
  newsletter signup became an email link, and several buttons and resource lists
  on `/guide/`, `/faqs/` and `/resources/` link nowhere, on the live site too
  (both added to #22 in round 1, since they weren't on it yet).

### Still open after round 1

- Merge #34 to #39, then verify the deploy on the github.io address (`/contact/`
  forwards, `image.jpeg` loads, policy wording and cookie notice updated).
- Run the real safety header check.
- Owner answers on issue #22.
