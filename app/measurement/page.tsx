import { Container } from "@/components/site";
import { Measurement } from "@/components/site/measurement";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "Measurement & Privacy Preferences | Jedidiah Weller",
  "Choose whether to allow Google Analytics and aggregate usage counts, and learn what the site measures.",
  "/measurement/",
);
export default function MeasurementPage() {
  return (
    <main id="main-content">
      <section className="bg-cream py-20">
        <Container>
          <p className="blog-kicker">PRIVACY</p>
          <h1 className="mt-4 text-5xl font-black tracking-tight">
            Analytics preferences
          </h1>
          <div className="mt-8 max-w-3xl space-y-5 leading-8">
            <p>
              Optional Google Analytics and first-party measurement count page
              views, calculator edits, exports and shares, contact clicks, CTO
              form starts, speaker-kit downloads and successful inquiries.
              First-party counts are grouped by UTC day, page, and action. They
              measure interactions. Google Analytics provides separate visit and
              engagement reporting.
            </p>
            <p>
              Analytics runs by default unless you opt out or your browser sends
              a privacy signal. Your choice is kept in local storage on this
              browser. First-party count events contain no visitor identifier or
              cookie. Google Analytics uses analytics cookies and processes
              technical request information while analytics is enabled. We send
              page paths, named actions, fixed campaign labels and the referring
              site’s domain. We exclude raw queries, calculator values and
              inquiry fields. Campaign labels can be saved with your fractional
              CTO inquiry.
            </p>
            <p>
              Ad measurement is optional and off by default. If you allow it,
              Google Analytics and Google Ads can link ad clicks to CTO
              inquiries using cookies and validated Google click identifiers.
              The site can keep these identifiers and campaign labels in your
              browser for seven days of return visits and save them in the
              private inbox with your inquiry. You can clear the saved campaign
              details in your browser by choosing “Analytics only” or “Opt out”.
              Ad personalization stays off. Global Privacy Control and Do Not
              Track disable both types of measurement.
            </p>
            <Measurement
              settings
              googleId={process.env.GOOGLE_ANALYTICS_ID || ""}
            />
            <p>
              First-party aggregate counters are stored in the site’s database
              and are available only to the site owner. Hosting infrastructure
              may separately process technical request information for delivery
              and abuse prevention. Search-engine impressions and rankings
              require separate Search Console reporting.
            </p>
            <p>
              <a className="underline" href="/privacy/">
                Full privacy notice
              </a>
            </p>
          </div>
        </Container>
      </section>
    </main>
  );
}
