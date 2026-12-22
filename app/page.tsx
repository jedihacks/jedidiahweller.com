import Link from "next/link";
import { Portrait } from "@/components/site/portrait";
import {
  Container,
  ButtonLink,
  Heading,
  Logos,
  VideoEmbed,
  SpeakerLogos,
} from "@/components/site";
import { ProjectGrid, CompanyList } from "@/components/site/projects";
import { portfolio } from "@/lib/projects";
import {
  services,
  calculator,
  drexel,
  fractionalProfile,
} from "@/lib/site-content";
import { pageMetadata } from "@/lib/seo";
import { stories } from "@/lib/stories";

export const metadata = pageMetadata(
  "Jedidiah Weller | Fractional CTO & AI Consultant | Philadelphia",
  "Philadelphia-based fractional CTO and technology founder helping companies build software products, lead engineering teams and automate workflows with AI.",
  "/",
);

const impact = [
  ["20M", "+", "Users served across products"],
  ["~80", "%", "Internal workflows automated"],
  ["2", "×", "Weekly bookings at Schedulicity"],
  ["12", " Years", "Leading software teams"],
];
const quotes = [
  [
    "Jedi & team delivered high-caliber products that adhered to strict healthcare compliance requirements. Three years later, the work they did remains functional and in-use.",
    "Chris Betz",
    "CTO, New Ocean Health Solutions",
  ],
  [
    "OpenForge was a fantastic mobile-first development partner for Panorama Education. Their contributions in Design as well as Engineering were stellar, and the level of communication and ability to flex into staff-augmentation as well as managed-project models really stand out.",
    "Marc Siegel",
    "Head of Strategic Projects, Panorama Education",
  ],
];

export default function Home() {
  return (
    <main id="main-content">
      <section className="hero dark">
        <Container className="hero-inner">
          <div className="hero-copy">
            <p className="eyebrow">Jedidiah Weller</p>
            <h1>
              Founder.
              <br />
              <span>Fractional CTO.</span>
              <br />
              Product Builder.
            </h1>
            <p className="hero-deck">
              I’m a Philadelphia-based technology founder and fractional CTO. I
              help companies build software products, lead engineering teams and
              automate work with AI.
            </p>
            <div className="actions">
              <ButtonLink href="/contact/">Work With Me</ButtonLink>
              <ButtonLink href="/work/" secondary>
                Explore My Work
              </ButtonLink>
            </div>
          </div>
          <Portrait />
        </Container>
      </section>
      <section className="impact" aria-label="Business impact">
        <Container>
          <dl>
            {impact.map(([n, unit, label]) => (
              <div key={n}>
                <dt>{label}</dt>
                <dd>
                  {n}
                  <span>{unit}</span>
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>
      <Logos />
      <section className="band paper">
        <Container className="split top">
          <div>
            <Heading label="Work with me">How I can help</Heading>
            <p className="lead">
              Over the past 12 years, I’ve built three technology businesses. I
              work directly with founders and their teams on the decisions I
              face in my own companies.
            </p>
          </div>
          <div className="service-list">
            {services.map((s) => (
              <Link key={s.href} href={s.href}>
                <h3>{s.name}</h3>
                <p>{s.text}</p>
              </Link>
            ))}
          </div>
        </Container>
      </section>
      <section className="band dark feature">
        <Container className="split">
          <div>
            <Heading label="AI in practice">
              How we automated nearly 80% of our internal workflows
            </Heading>
            <p>
              Our QA specialists and marketers now ship code. Here’s where we
              use AI across three companies and where a person still makes the
              call.
            </p>
            <div className="actions">
              <ButtonLink href="/ai-automation/">See the workflows</ButtonLink>
            </div>
          </div>
          <Link className="calculator-art" href={calculator}>
            <span>Interactive tool</span>
            <h3>
              What does AI cost
              <br />
              your business?
            </h3>
            <svg viewBox="0 0 380 115" aria-hidden="true">
              <path
                d="M0 20h380M0 50h380M0 80h380M0 110h380"
                stroke="#fff"
                opacity=".22"
              />
              <path d="M0 106L380 4" stroke="#ff904e" strokeWidth="4" />
              <path d="M0 61L380 20" stroke="white" strokeWidth="3" />
              <path
                d="M0 95L380 35"
                stroke="#85d8cd"
                strokeWidth="3"
                strokeDasharray="8 5"
              />
            </svg>
            <strong>Open the AI cost calculator</strong>
          </Link>
        </Container>
      </section>
      <section className="band">
        <Container>
          <div className="row">
            <Heading label="Portfolio">Featured projects</Heading>
            <Link href="/work/" className="text-link">
              Explore all six projects
            </Link>
          </div>
          <ProjectGrid items={portfolio.slice(0, 3)} />
        </Container>
      </section>
      <section className="band paper">
        <Container>
          <Heading label="Ventures">My companies</Heading>
          <CompanyList />
        </Container>
      </section>
      <section className="band">
        <Container>
          <Heading label="Client perspectives">Working with my team</Heading>
          <div className="quotes">
            {quotes.map(([q, n, t]) => (
              <figure key={n}>
                <blockquote>“{q}”</blockquote>
                <figcaption>
                  <strong>{n}</strong>
                  {t}
                </figcaption>
              </figure>
            ))}
          </div>
          <a className="text-link" href={fractionalProfile}>
            More testimonials on Go Fractional
          </a>
        </Container>
      </section>
      <section className="band paper">
        <Container>
          <div className="split">
            <VideoEmbed />
            <div>
              <Heading label="Speaking">Stories from the work</Heading>
              <p className="lead">
                I speak about running AI products, buying a software company and
                teaching entrepreneurship through simulation.
              </p>
              <div className="actions">
                <ButtonLink href="/speaking/" secondary>
                  Explore Speaking
                </ButtonLink>
              </div>
            </div>
          </div>
          <SpeakerLogos />
        </Container>
      </section>
      <section className="band">
        <Container>
          <div className="row">
            <Heading label="From the blog">Latest insights</Heading>
            <Link className="text-link" href="/blog/">
              All insights
            </Link>
          </div>
          <div className="notes">
            {stories.slice(0, 3).map((n) => (
              <Link key={n.slug} href={"/blog/" + n.slug + "/"}>
                <small>{n.topic}</small>
                <h3>{n.title}</h3>
                <p>{n.description}</p>
              </Link>
            ))}
          </div>
        </Container>
      </section>
      <section className="band paper">
        <Container className="personal">
          <img
            src="/media/jedi-avatar.webp"
            alt=""
            loading="lazy"
            width="96"
            height="96"
          />
          <div>
            <Heading label="About me">Hey, I’m Jedi.</Heading>
            <p className="lead">
              I’m a developer, dog lover and Drexel grad. I’ve been a startup
              mentor, a hackathon regular and, in 2026, one of{" "}
              <a className="text-link" href={drexel}>
                Drexel’s 40 Under 40
              </a>
              .
            </p>
          </div>
          <ButtonLink href="/about/" secondary>
            More About Me
          </ButtonLink>
        </Container>
      </section>
      <section className="band dark closing">
        <Container className="split">
          <div>
            <Heading label="Let’s talk">Need a fractional CTO?</Heading>
            <p>Tell me where your team needs help.</p>
          </div>
          <div className="actions">
            <ButtonLink href="/contact/">Work With Me</ButtonLink>
          </div>
        </Container>
      </section>
    </main>
  );
}
