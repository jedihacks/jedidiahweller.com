import { Container, InquiryForm, Structured } from "@/components/site";
import { linkedIn, fractionalProfile, resume } from "@/lib/site-content";
import { pageMetadata, siteUrl } from "@/lib/seo";

export const metadata = pageMetadata(
  "Contact Jedidiah Weller | Fractional CTO",
  "Tell me what you need from a fractional CTO, ask about consulting or invite me to speak.",
  "/contact/",
);
export default async function Contact({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string }>;
}) {
  const { topic } = await searchParams;
  const initialTopic =
    topic === "speaking" || topic === "general" || topic === "hire"
      ? topic
      : "cto";
  return (
    <main id="main-content" className="paper">
      <section className="py-9 sm:py-14">
        <Container className="contact-grid contact-page">
          <div>
            <p className="eyebrow">Contact Jedidiah Weller</p>
            <h1 className="case-title">Let’s talk.</h1>
            <p className="lead">
              Tell me where you need help. I’ll follow up by email.
            </p>
          </div>
          <div id="contact-form" className="min-w-0 scroll-mt-24" tabIndex={-1}>
            <InquiryForm
              key={initialTopic}
              initialTopic={initialTopic}
              showTopics
            />
          </div>
          <aside className="contact-links">
            <a href={linkedIn} className="text-link">
              Connect on LinkedIn
            </a>
            <a className="text-link" href={fractionalProfile}>
              View my Go Fractional profile
            </a>
            <a href={resume} download className="text-link">
              Download my résumé (PDF)
            </a>
          </aside>
        </Container>
      </section>
      <Structured
        data={{
          "@type": "ContactPage",
          name: "Contact Jedidiah Weller",
          url: siteUrl + "/contact/",
          about: { "@id": siteUrl + "/#person" },
        }}
      />
    </main>
  );
}
