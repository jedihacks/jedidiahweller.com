import type { ReactNode } from "react";
import Link from "next/link";
import { Container } from "@/components/site";
import { FractionalCtoInquiryForm } from "@/components/site/inquiry-form";
import { pageMetadata } from "@/lib/seo";

export function destinationMetadata(
  slug: string,
  title: string,
  summary: string,
) {
  return {
    ...pageMetadata(
      title + " | Jedidiah Weller",
      summary,
      "/fractional-cto/" + slug + "/",
    ),
    robots: { index: false, follow: true },
  };
}

export function CtoDestination({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <main id="main-content" className="paper">
      <section className="band">
        <Container className="contact-grid">
          <div>
            <p className="eyebrow">Jedidiah Weller · Fractional CTO</p>
            <h1 className="case-title">{title}</h1>
            <p className="lead">{intro}</p>
            <div className="mt-6 space-y-5 text-base leading-7">{children}</div>
            <div className="contact-links">
              <a className="text-link" href="#cto-inquiry">
                Request a CTO call
              </a>
              <Link className="text-link" href="/fractional-cto/">
                Explore fractional CTO services
              </Link>
            </div>
          </div>
          <section
            id="cto-inquiry"
            aria-label="Fractional CTO inquiry"
            tabIndex={-1}
            className="min-w-0 scroll-mt-24"
          >
            <FractionalCtoInquiryForm />
            <p className="mt-4 text-base leading-6">
              I’ll reply by email to arrange a 30-minute conversation. Estimates
              are welcome.
            </p>
          </section>
        </Container>
      </section>
    </main>
  );
}
