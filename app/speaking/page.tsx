import Link from "next/link";
import {
  Container,
  PageIntro,
  Heading,
  VideoEmbed,
  SpeakerLogos,
  ButtonLink,
  Structured,
} from "@/components/site";
import { siteUrl, pageMetadata } from "@/lib/seo";
import { speakerBio, talks, eventUrl, pastSessions } from "@/lib/speaking";
const contact = "/contact/?topic=speaking";
export const metadata = pageMetadata(
  "AI, Product & Entrepreneurship Speaker | Jedidiah Weller",
  "Book Jedidiah Weller for an AI and entrepreneurship keynote or a hands-on workshop. Explore six talks, watch a video and download the speaker kit.",
  "/speaking/",
);
export default function Speaking() {
  return (
    <main id="main-content">
      <PageIntro
        label="Speaking"
        title="Talks for people building companies"
        aside={<VideoEmbed title="Jedidiah Weller on stage" />}
      >
        <p>
          I bring decisions from my own businesses to your conference, classroom
          or engineering workshop. We’ll work through what happened and what
          your audience can try next.
        </p>
        <div className="actions">
          <ButtonLink href={contact}>Book Me to Speak</ButtonLink>
          <a
            download
            href="/downloads/jedidiah-weller-speaker-kit.pdf"
            className="button button-secondary"
          >
            Speaker Kit (PDF)
          </a>
        </div>
      </PageIntro>
      <section className="band">
        <Container>
          <Heading label="Keynotes and workshops">Speaking topics</Heading>
          <div className="mt-10">
            {talks.map(([title, audience, summary, href]) => (
              <article className="speaker-talk" key={title}>
                <div>
                  <h2>{title}</h2>
                  <p>{audience}</p>
                </div>
                <div>
                  <p>{summary}</p>
                  <Link className="text-link mt-4" href={href}>
                    Explore the topic
                  </Link>
                </div>
              </article>
            ))}
          </div>
          <SpeakerLogos />
        </Container>
      </section>
      <section className="band paper">
        <Container className="split top">
          <div>
            <Heading label="Past appearances">DeveloperWeek 2019</Heading>
            {pastSessions.map(([name, , date, stage]) => (
              <p className="mt-6" key={name}>
                <strong>{name}</strong>
                <br />
                {date} · {stage}
              </p>
            ))}
            <a className="text-link mt-6" href={eventUrl}>
              View the conference program
            </a>
          </div>
          <div>
            <Heading label="For event organizers">Speaker bio</Heading>
            <p className="lead">{speakerBio}</p>
          </div>
        </Container>
      </section>
      <section className="band dark">
        <Container>
          <Heading label="Event inquiries">
            Tell me about your audience.
          </Heading>
          <div className="actions">
            <ButtonLink href={contact}>Send Event Details</ButtonLink>
          </div>
        </Container>
      </section>
      <Structured
        data={{
          "@graph": pastSessions.map(([name, startDate, , stage]) => ({
            "@type": "EducationEvent",
            name,
            startDate,
            url: eventUrl,
            location: {
              "@type": "Place",
              name: "DeveloperWeek 2019, " + stage,
            },
            performer: { "@id": siteUrl + "/#person" },
          })),
        }}
      />
    </main>
  );
}
