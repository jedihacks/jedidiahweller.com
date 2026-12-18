import Link from "next/link";
import type { ReactNode } from "react";
import { booking, clients } from "@/lib/site-content";
import { jsonLd, siteUrl } from "@/lib/seo";

export function Container({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={"wrap " + className}>{children}</div>;
}

export function Calendar() {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      stroke="currentColor"
      fill="none"
      strokeWidth="1.9"
      strokeLinecap="round"
    >
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M7 3v4m10-4v4M3 10h18M8 14h1m3 0h1m3 0h1M8 17h1m3 0h1" />
    </svg>
  );
}

export function ButtonLink({
  href,
  children,
  secondary = false,
}: {
  href: string;
  children: ReactNode;
  secondary?: boolean;
}) {
  const className = secondary ? "button button-secondary" : "button";
  return href.startsWith("/") ? (
    <Link className={className} href={href}>
      {children}
    </Link>
  ) : (
    <a className={className} href={href}>
      {children}
    </a>
  );
}

export function Book() {
  return (
    <ButtonLink href={booking}>
      <Calendar />
      Schedule a Call
    </ButtonLink>
  );
}
export function Heading({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <>
      <p className="eyebrow">{label}</p>
      <h2 className="headline">{children}</h2>
    </>
  );
}
export function Cta({
  title = "What are you working on?",
}: {
  title?: string;
}) {
  return (
    <section className="band dark closing">
      <Container className="split">
        <div>
          <Heading label="Let’s talk">{title}</Heading>
          <p>Bring one question to a 30-minute call, or send me a note.</p>
        </div>
        <div className="actions">
          <Book />
          <ButtonLink href="/contact/" secondary>
            Send a Message
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}

export function PageIntro({
  label,
  title,
  children,
  aside,
}: {
  label: string;
  title: string;
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <section className="intro dark">
      <Container className={aside ? "split" : ""}>
        <div>
          <p className="eyebrow">{label}</p>
          <h1>{title}</h1>
          {children}
        </div>
        {aside}
      </Container>
    </section>
  );
}
export function Logos() {
  return (
    <section className="logos">
      <Container>
        <h2>Companies I’ve worked with</h2>
        <div>
          {clients.map(([slug, name]) => (
            <img
              key={slug}
              className={slug}
              src={"/media/logo-" + slug + ".webp"}
              alt={name}
              width="166"
              height="70"
            />
          ))}
        </div>
      </Container>
    </section>
  );
}
export function Structured({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: jsonLd({ "@context": "https://schema.org", ...data }),
      }}
    />
  );
}
export function ServiceSchema({
  name,
  path,
  description,
}: {
  name: string;
  path: string;
  description: string;
}) {
  return (
    <Structured
      data={{
        "@type": "Service",
        name,
        description,
        url: siteUrl + path,
        serviceType: name,
        provider: { "@id": siteUrl + "/#person" },
      }}
    />
  );
}
export function FAQ({ questions }: { questions: string[][] }) {
  return (
    <section className="band">
      <Container className="split top">
        <div>
          <Heading label="FAQ">Common questions</Heading>
        </div>
        <div className="questions">
          {questions.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </Container>
      <Structured
        data={{
          "@type": "FAQPage",
          mainEntity: questions.map(([name, text]) => ({
            "@type": "Question",
            name,
            acceptedAnswer: { "@type": "Answer", text },
          })),
        }}
      />
    </section>
  );
}
export function SpeakerLogos() {
  return (
    <img
      src="/media/featured-in-logos.webp"
      alt="DeveloperWeek, CEO, ProductWorld, MAXCBA and Driven by Dreams"
      width="921"
      height="60"
      className="speaker-logos"
      loading="lazy"
    />
  );
}
