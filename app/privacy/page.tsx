import Link from "next/link";
import { Container } from "@/components/site";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "Privacy — Jedidiah Weller",
  "How this site handles inquiry submissions, optional Google Analytics and aggregate measurement, calculator scenarios, and embedded video.",
  "/privacy/",
);
export default function PrivacyPage() {
  return (
    <main id="main-content">
      <section className="bg-cream py-20">
        <Container>
          <p className="blog-kicker">UPDATED DECEMBER 22, 2026</p>
          <h1 className="mt-4 text-5xl font-black tracking-tight">
            A straightforward privacy approach.
          </h1>
        </Container>
      </section>
      <section className="py-16">
        <Container className="max-w-3xl space-y-10 leading-8 text-ink/80">
          <section>
            <h2 className="text-2xl font-black">Information you provide</h2>
            <p className="mt-3">
              Inquiry forms send your name, email, organization, engagement
              type, and message to this website’s server. The fractional CTO
              form also collects your monthly budget and estimated hours per
              week. Speaking inquiries can include an event date and audience
              details. The site saves the submission in a private database
              hosted through Sites on Cloudflare and displays a reference
              number. The site owner can read your submission in an
              authenticated inbox. Google Apps Script emails the owner a
              notification and sets your email address as the reply address so
              the owner can respond directly.
            </p>
            <p className="mt-3">
              When analytics is on, a fractional CTO inquiry may include
              campaign labels in the private inbox. Only visitors who also allow
              ad measurement can have Google ad click identifiers attached to
              their inquiry. These identifiers stay out of notification emails.
              Turning off analytics stops campaign data from being attached to
              future inquiries.
            </p>
            <p className="mt-3">
              Inquiry information is used to evaluate, respond to, and manage
              your request. Inquiry information is not sold or added to a
              marketing list. Please omit sensitive information. Use the{" "}
              <a href="/contact/?topic=general" className="underline">
                contact form
              </a>{" "}
              to request access, correction, or deletion of an inquiry. Include
              its reference number if available. Inquiries are retained while
              needed for correspondence and engagement records. Retention is
              reviewed by the site owner.
            </p>
          </section>
          <section>
            <h2 className="text-2xl font-black">
              Optional analytics & aggregate usage counts
            </h2>
            <p className="mt-3">
              Google Analytics and first-party usage measurement run by default.
              You can opt out at any time using Privacy preferences in the
              footer. Previously saved opt-outs are preserved. The site stores
              aggregate counts by UTC day, page, and action. Events include page
              views, calculator edits, exports and shares, contact clicks, CTO
              form starts, speaker-kit downloads and successful inquiries.
              First-party count events contain no visitor IDs, cookies, form
              details, financial inputs, URL query strings, or referrers. These
              counts do not identify unique people. Google Analytics uses
              analytics cookies to measure visits and engagement, and Google
              receives technical request information. The site sends page paths,
              recognized campaign labels and the referring site’s domain. It
              excludes raw queries, calculator values and inquiry fields from
              analytics events.
            </p>
            <h2 className="mt-6 text-2xl font-black">
              Optional ad measurement
            </h2>
            <p className="mt-3">
              Ad measurement is off by default. If you allow it, Google
              Analytics and Google Ads can use advertising cookies and validated
              Google click identifiers on the homepage, contact page and
              fractional CTO pages to link ad clicks to inquiries.
              Ad personalization stays off. The site keeps
              campaign details in your browser’s local storage for up to seven
              days of return-visit attribution. Expired details are ignored and
              removed on your next visit. Turning off ad measurement clears
              these details and stops future click matching.
            </p>
            <p className="mt-3">
              Your preference is stored in this browser’s local storage. Do Not
              Track and Global Privacy Control disable optional measurement.{" "}
              <Link href="/measurement/" className="underline">
                Change your preference and read the measurement details
              </Link>
              . See{" "}
              <a
                href="https://policies.google.com/privacy"
                className="underline"
              >
                Google’s privacy policy
              </a>{" "}
              for its handling of data.
            </p>
          </section>
          <section>
            <h2 className="text-2xl font-black">
              Hosting and abuse prevention
            </h2>
            <p className="mt-3">
              Hosting providers process technical request information to deliver
              and protect the site. Inquiry rate limiting uses a hash of the
              request IP address and the current hour. The application does not
              store the raw address in its database. Limit records expire after
              two hours and are removed during later submissions. Cloudflare may
              use security cookies and process request data under its own
              service practices.
            </p>
          </section>
          <section>
            <h2 className="text-2xl font-black">Calculator scenarios</h2>
            <p className="mt-3">
              Changing calculator values does not submit them to the measurement
              endpoint. Copying a scenario link includes the assumptions in the
              URL. Anyone with that link can read those values. Visiting or
              reloading a shared URL sends it to the hosting infrastructure and
              may leave it in browser history. Avoid using confidential budgets
              in links you share. CSV exports are generated in your browser.
            </p>
          </section>
          <section>
            <h2 className="text-2xl font-black">Video and external links</h2>
            <p className="mt-3">
              The featured video loads a YouTube privacy-enhanced embed only
              after you press Play. YouTube then receives technical request
              information and handles playback under its own privacy practices.
              Google Calendar booking, company and social links lead to services
              with their own policies.
            </p>
          </section>
          <section>
            <h2 className="text-2xl font-black">Questions</h2>
            <p className="mt-3">
              Use the{" "}
              <a href="/contact/?topic=general" className="underline">
                contact form
              </a>{" "}
              with privacy questions.
            </p>
          </section>
        </Container>
      </section>
    </main>
  );
}
