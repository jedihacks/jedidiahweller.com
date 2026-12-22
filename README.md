# JedidiahWeller.com

The production personal website for Jedidiah Weller, built with Next.js, TypeScript, Tailwind CSS, vinext, and OpenAI Sites.

## Routes

- `/` — founder, fractional CTO and product portfolio overview
- `/fractional-cto/` — engagements, first month and FAQs
- `/ai-automation/` — workflow examples and AI economics
- `/product-strategy/` and `/technical-due-diligence/` — specialist services
- `/work/` — six product case studies, including two shared with Ventures
- `/speaking/` — speaking topics, video, and engagement path
- `/about/` — biography and operating philosophy
- `/ventures/` — OpenForge, Startup Wars, and Summon Worlds
- `/ventures/summon-worlds/` — Summon Worlds venture profile
- `/contact/` — fractional CTO inquiries by default, with consulting, speaking and general options
- `/blog/` — essays and interactive tools
- `/blog/ai-llm-cost-comparison/` — AI economics essay and cost/ROI calculator
- `/privacy/` — privacy disclosure

The application also supplies a sitemap, robots policy, structured metadata, canonical-host redirects, a custom 404, and a reviewed redirect from `/profile/jedi/` to `/about/`.

## Local development

```bash
npm install
npm run dev
```

The development server prints its local URL when it starts.

## Validation

```bash
npm run lint
npm run typecheck
npm test
```

`npm test` creates the production vinext build and validates rendered route, metadata, redirect, 404, and video-loading behavior.

## Content and migration documentation

- [Migration plan](MIGRATION_README.md)
- [SEO and content audit](docs/SEO_CONTENT_AUDIT.md)
- [UI and brand audit](docs/UI_BRAND_AUDIT.md)
- [Media provenance](public/media/MANIFEST.md)

Update shared contacts and services in `lib/site-content.ts`, the portfolio in `lib/projects.ts` and founder articles in `lib/stories.ts`. Keep public paths in `lib/measurement.ts` synchronized with the sitemap. Public contact options use the private form, LinkedIn, Go Fractional and a 30-minute Google Calendar booking page. Keep owner addresses out of all public content, error responses, documents and client code.

## Inquiry handling

The form submits directly to a protected D1 inbox and displays a receipt after acceptance. A private Google Apps Script checks for new inquiries every ten minutes. See the owner-inbox and runtime configuration details below.

## Deployment

The build is Cloudflare Worker compatible and configured for OpenAI Sites. `.openai/hosting.json` stores only the Sites project identifier after project creation; runtime settings and secrets belong in the hosting environment rather than the repository.

## AI economics article

Article metadata lives in `lib/blog.ts`; calculator formulas and illustrative scenarios live in `lib/ai-cost.ts`. The calculator supports invoice/token baselines, cached input, partial API displacement, power and labor, rented GPUs, shareable scenarios, and CSV export. Prices are not fetched live. See `docs/AI_COST_SEO_STRATEGY.md` for measured search demand and editorial priorities.

## Inquiries, measurement, and owner inbox

The contact form POSTs to `/api/inquiry/`. Valid submissions are stored in D1 before a receipt is returned; a honeypot, bounded payload, same-origin guard, and persistent five-per-hour IP-hash limit protect the public endpoint. `/admin/` requires dispatch-owned ChatGPT identity plus the exact `SITE_OWNER_EMAIL` runtime allowlist. It displays a paginated inbox and 28 days of first-party event counts from visitors who have not opted out. Keep this route private and out of the sitemap.

Sites provisions the `DB` binding declared in `.openai/hosting.json` and applies the schema-only migrations in `drizzle/`. Generate changes with `npm run db:generate`; do not edit deployed migrations. For local preview, build and apply each new migration with `npx wrangler d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/<migration>.sql`.

Runtime values belong in Sites environment settings:

- `SITE_OWNER_EMAIL`: owner’s verified ChatGPT email (secret).
- `GOOGLE_ANALYTICS_ID`: verified GA4 measurement ID; production property is `561922842` in OpenForge account `118169306`, stream `16256969848` (`G-8NHBEYMZ7B`).
- `INQUIRY_KEY_SHA256` is the SHA-256 fingerprint of the notifier key. Store it as a Sites secret. The key itself stays in Google user properties.

### Contact notifications

Use a private standalone Google Apps Script owned by the recipient. Copy `scripts/contact-notifications.gs` into its editor, run `setup` as the owner and grant the requested permissions. Store the logged fingerprint in the environment setting above and deploy the site. No public web app or recipient address is required. Re-running setup reuses the key and replaces the notification trigger. To stop delivery, remove the trigger. To rotate the key, remove the key property in the private script and repeat setup.

The database stores each new submission with status `queued`. The private script checks up to ten pending records every ten minutes. The queue is indexed by status, creation time and ID. The script sends one plain-text email per submission to its owner, including all submitted fields and a private inbox link. Only the validated visitor address is used for Reply-To. Treat the address as self-reported. No submitted content belongs in the execution logs. The authenticated endpoint accepts acknowledgments after sending, and advances status to `sent` when Google accepts the message. It does not confirm final delivery. A pending acknowledgment survives a network failure. If the script stops between sending and recording that acknowledgment, a retry may duplicate an alert. Failed sends stay queued for retry. Earlier unconfigured submissions are excluded. The form sends no automatic reply to visitors.

Google Analytics and local aggregate event counting run by default unless the visitor opts out. Existing saved opt-outs, Do Not Track, and Global Privacy Control remain effective. GA enhanced measurement is off. The app sends explicit sanitized page events (referrer domain only) and uses `generate_lead` for contact inquiries and `fractional_cto_lead` for accepted CTO inquiries. Never send form values, calculator inputs, raw URL queries, or full referrer URLs to Analytics. Visitors manage their analytics preference at `/measurement/`.

### Fractional CTO campaign

Use `https://jedidiahweller.com/` for the main ad. Work With Me opens `/contact/` with Fractional CTO selected. The campaign-level template is `{lpurl}` and its suffix is `utm_source=google&utm_medium=cpc&utm_campaign=fractional_cto&utm_id={campaignid}&utm_term={keyword}&utm_content={creative}`. Keep keys unique. The site intentionally ignores ambiguous repeated values. Test the expanded URL after changing any shared template. Dedicated, unindexed sitelink paths under `/fractional-cto/` are `engagements/`, `first-month/`, `experience/` and `inquiry/`. All four use the same inquiry form.

General analytics is opt-out. Google Ads measurement is opt-in on the homepage, contact page and fractional CTO pages. Personalization stays off. Only opted-in visits can send validated Google click IDs to Google or retain them with a private CTO inquiry. For those visitors the site retains campaign data in the browser for seven days for private return-visit attribution. It never replays an old click as a fresh visit. Opt-outs, Do Not Track and Global Privacy Control override optional tracking. Never add personal or form data to advertising URLs. GA4 gets fixed campaign labels and the successful `fractional_cto_lead` event. Do not add a second native Ads conversion for the same lead.

Budget and hours are separate estimates. Either can be explicitly unknown. The notification queue formats both in the authenticated response for the existing private mailer. The original message stays intact, and click identifiers stay out of email.

On the owner dashboard, mark each receipt as it progresses or exclude tests, spam and duplicates. Prior QA receipts and the reserved `cto_release_qa` campaign are excluded by default. Choose a month and enter that campaign’s ad spend plus any other acquisition costs. The report groups by inquiry month in Eastern time, counts only the four matching campaign tags in the paid cohort and leaves unmeasurable costs blank. Site tags alone cannot prove a billable click. Reconcile against Google Ads before treating estimates as actual acquisition costs.

CI runs on PRs and pushes to `master`: type checking, financial and service tests, the production build, and rendered-route checks. It deliberately contains no hosting or email credentials.

## Editorial evidence and speaker kit

Run `python3 scripts/create-speaker-kit.py` with ReportLab to refresh both the two-page speaker kit and one-page résumé. Check text, PDF links and page renderings before publishing.

The December 2026 brief supplied the business impact metrics. The automation figure is an estimate of recurring workflows with some automation, not a time-savings measure. The Summon Worlds figures are whole-product outcomes. Do not infer reporting periods or assign a share to individual changes without data.
Client project evidence is linked on each case study. Testimonials are excerpts from the [Go Fractional profile](https://www.gofractional.com/member/jedidiah-weller) and the [OpenForge site](https://openforge.io/). See [Drexel’s 2026 class](https://drexelmagazine.org/story/40-under-40-2026/), the [Drexel judges biography](https://cci.drexel.edu/SeniorDesign/judges.html), the [DeveloperWeek program](https://developerweek2019.sched.com/speaker/jedidiah_weller.1ysptcne) and [media sources](docs/OPENFORGE-MEDIA.md).

The follow-up field notes distinguish hypothetical worked calculations from hardware measurements. `public/downloads/record-local-benchmark.mjs` is a local sequential recorder; it has no measured results bundled, no concurrency or first-token benchmark, and requires manual acceptance review. A measured workstation case study still needs hardware, workload, power, latency, acceptance, and repair-time evidence.
