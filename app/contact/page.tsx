import { Container, InquiryForm, Structured, Book } from "@/components/site";
import { linkedIn, fractionalProfile, resume } from "@/lib/site-content";
import { pageMetadata, siteUrl } from "@/lib/seo";

export const metadata = pageMetadata(
  "Contact Jedidiah Weller | Consulting & Speaking",
  "Schedule a 30-minute introductory call, invite me to speak, or send a private message about your product, team or partnership.",
  "/contact/",
);
export default async function Contact({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string }>;
}) {
  const { topic } = await searchParams;
  return (
    <main id="main-content" className="paper">
      <section className="band">
        <Container className="contact-grid">
          <aside>
            <p className="eyebrow">Contact</p>
            <h1 className="case-title">Let’s talk.</h1>
            <p className="lead">
              Have a technical decision on your mind? Pick a time for a
              30-minute Google Meet call or send me a message here.
            </p>
            <div className="actions">
              <Book />
            </div>
            <div className="contact-links">
              <a href={linkedIn} className="text-link">
                Connect on LinkedIn
              </a>
              <a className="text-link" href={fractionalProfile}>
                View my Go Fractional profile
              </a>
              <a href={resume} download className="text-link">
                Download my résumé (PDF)
              </a>
            </div>
          </aside>
          <InquiryForm
            key={topic}
            initialTopic={
              topic === "speaking"
                ? "speaking"
                : topic === "general"
                  ? "general"
                  : "hire"
            }
          />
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
