import Link from "next/link";
import { Portrait } from "@/components/site/portrait";
import { Container, Cta, Heading, Structured } from "@/components/site";
import { linkedIn, drexel, resume } from "@/lib/site-content";
import { siteUrl, pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "About Jedidiah Weller",
  "Meet Jedi, a Philadelphia technology founder, fractional CTO, Drexel graduate and 2026 40 Under 40 honoree behind OpenForge, Startup Wars and Summon Worlds.",
  "/about/",
);
export default function About() {
  return (
    <main id="main-content">
      <section className="hero dark">
        <Container className="hero-inner">
          <div className="hero-copy">
            <p className="eyebrow">Jedidiah Weller</p>
            <h1>
              Hey, I’m <span>Jedi.</span>
            </h1>
            <p className="hero-deck">
              I’m a technology founder and fractional CTO based in Philadelphia.
              I’ve spent 12 years building software, leading engineering teams
              and helping other founders get their products into people’s hands.
            </p>
            <div className="actions">
              <a className="button" href={linkedIn}>
                LinkedIn
              </a>
              <a className="button button-secondary" href={resume} download>
                Download résumé
              </a>
            </div>
          </div>
          <Portrait />
        </Container>
      </section>
      <section className="band paper">
        <Container className="split">
          <div>
            <Heading label="Drexel University">
              40 Under 40, Class of 2026
            </Heading>
          </div>
          <div>
            <p className="lead">
              I graduated from Drexel in 2012 with a degree in computer science.
              Fourteen years later, Drexel Magazine recognized me for my work
              with Startup Wars.
            </p>
            <div className="actions">
              <a href={drexel} className="text-link">
                Meet the 2026 class
              </a>
            </div>
          </div>
        </Container>
      </section>
      <section className="band">
        <Container className="reading">
          <section>
            <h2>From engineering to running a company</h2>
            <p>
              Before I ran a company, I worked in software at Analytical
              Graphics and Unisys and in operations at Geeklist. In 2014 I
              became co-CEO and head of technology at Webjunto. I was still
              solving engineering problems, but now I had to figure out who
              should be in the room when we picked the problem.
            </p>
            <p>
              I founded{" "}
              <Link className="text-link" href="/ventures/openforge/">
                OpenForge
              </Link>{" "}
              and grew it into a team of more than 30 people. Together we’ve
              helped deliver products used by more than 20 million people.
            </p>
          </section>
          <section>
            <h2>Teaching and learning by building</h2>
            <p>
              I’ve organized Startup Junto in Philly, mentored students and
              served on the board of Kitchen Cred, where young people learned
              leadership and teamwork in the kitchen. I also spent time at
              hackathons from PennApps to HackDuke.
            </p>
            <p>
              That interest in learning by doing led me to start{" "}
              <Link className="text-link" href="/ventures/startup-wars/">
                Startup Wars
              </Link>
              . Students get to run a business, make a mistake and try again.
              More than 12,000 learners have used it.
            </p>
          </section>
          <section>
            <h2>What’s on my desk today</h2>
            <p>
              In 2024 I acquired{" "}
              <Link className="text-link" href="/ventures/summon-worlds/">
                Summon Worlds
              </Link>
              , an AI worldbuilding platform. Now I spend a lot of time asking
              how to give writers and players a better story while keeping the
              cost of each interaction under control.
            </p>
            <p>
              When I’m away from my desk, I love traveling and spending time
              with dogs. The running tally below probably explains why I have so
              many stories.
            </p>
          </section>
        </Container>
      </section>
      <section className="impact" aria-label="Personal trivia">
        <Container>
          <dl>
            {[
              ["23", "Broken bones"],
              ["133", "Cities"],
              ["1,001", "Stories"],
              ["500", "Bruises"],
            ].map(([n, l]) => (
              <div key={n}>
                <dt>{l}</dt>
                <dd>{n}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>
      <Cta />
      <Structured
        data={{
          "@type": "ProfilePage",
          url: siteUrl + "/about/",
          mainEntity: { "@id": siteUrl + "/#person" },
        }}
      />
    </main>
  );
}
