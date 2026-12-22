# Go-live runbook

Status: live. Application publishing, DNS cutover, apex and `www` hostname
validation, TLS provisioning, and initial production route verification completed on
2026-08-31.

## Production

- Hosted deployment: `https://jedidiah-weller.openforge-2104.chatgpt.site`
- Canonical domain: `https://jedidiahweller.com`
- Canonical host policy: apex domain is primary; `www` redirects to apex.
- Public routes are listed in `app/sitemap.ts`. Paid CTO landing variants are intentionally excluded.
- Discovery routes: `/robots.txt` and `/sitemap.xml`.
- Legacy route: `/profile/jedi/` permanently redirects to `/about/`.

## DNS cutover

The authoritative nameservers are Cloudflare:

- `gigi.ns.cloudflare.com`
- `tom.ns.cloudflare.com`

GoDaddy accepted the nameserver change on 2026-08-31. Cloudflare is configured
with the following DNS-only records:

| Type | Name | Value |
| --- | --- | --- |
| A | `@` | `162.159.143.30` |
| A | `@` | `172.66.3.26` |
| CNAME | `www` | `custom-domains.chatgpt.site` |
| TXT | `_openai-site-verification` | `openai-site-verification=3SYZPW3FOh8-2fjES7nnm0cVxJP1o6ZBvACb-ErpiGw` |
| TXT | `_cf-custom-hostname` | `c0f50780-7975-4dde-8422-10251b01ec50` |
| TXT | `_openai-site-verification.www` | `openai-site-verification=gFbIvJTQpYHTj_j1L6bw9vjv1HDc-xaOYB0o0e6_8qA` |
| TXT | `_cf-custom-hostname.www` | `fe4988f0-e4b8-4656-9df6-95013314f5a7` |

The records above and the authoritative nameserver change have been confirmed
through public DNS. Existing non-web records were preserved during the zone
migration. The obsolete Kinsta `_acme-challenge` CNAME was removed after the
cutover so it cannot intercept certificate validation for the new host.

## Rollback values

If the new host does not validate or serve correctly, move DNS authority back
to GoDaddy and restore these records:

| Type | Name | Value |
| --- | --- | --- |
| A | `@` | `3.33.251.168` |
| A | `@` | `15.197.225.128` |
| CNAME | `www` | `ced0f0bc-404d-4ddd-961a-f89fc07540b4.unbouncepages.com` |

Do not unpublish or delete the existing Unbounce page until the new domain has
served successfully through a normal DNS propagation window.

## Production verification

After DNS propagation:

1. Confirm `https://jedidiahweller.com/` returns `200` with a valid certificate.
2. Confirm `https://www.jedidiahweller.com/` permanently redirects to the apex.
3. Confirm every public route returns `200`, contains one H1, and uses its
   canonical apex URL.
4. Confirm `/profile/jedi/` redirects to `/about/`.
5. Confirm an unknown path returns a real `404` with `noindex`.
6. Confirm `/robots.txt` references the production sitemap and
   `/sitemap.xml` contains all six public routes.
7. Check the browser console, responsive layouts, and contact workflow.
8. Submit the sitemap in Google Search Console after the domain is serving the
   new site.

## Form operations

Visitors submit the form to `/api/inquiry/`. The site returns a reference number
after saving the message to D1. Sign in at [the owner inbox](https://jedidiahweller.com/admin/)
to check submissions and notification status.

A private Google Apps Script checks for queued messages every ten minutes and
emails each full submission to its owner. Reply-To uses the visitor’s address.
If a notification is missing, check the inbox first, then review the
script’s execution history and [notification setup](../README.md#contact-notifications).
Keep recipient addresses, credentials and form contents out of public issue reports.


## Fractional CTO release checks

1. Keep the Search campaign paused. Confirm the four states, the dedicated GA4 goal and the exclusions list before any separately authorized launch.
2. Test the campaign URL in Ads and check for one copy of each campaign key on the main page and each sitelink. Confirm the www redirect keeps query parameters.
3. In a fresh browser verify the ad tag stays off until allowed. Inspect actual requests and the browser policy console after opting in. Check analytics-only, opt-out, GPC and DNT separately.
4. Verify a validation error generates no lead. For a controlled inquiry use `utm_campaign=cto_release_qa` to label it as a test in the inbox. Check one stored receipt, the notification, one GA4 success event, and no direct duplicate Ads conversion.
5. A manual test verifies delivery to Analytics. Google Ads attribution requires an eligible ad interaction. Do not click the live ad to generate a test conversion. Reconcile a genuine inquiry before expanding any separately authorized pilot.
