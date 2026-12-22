import Link from "next/link";
import {
  ButtonLink,
  Container,
  FAQ,
  Heading,
  Logos,
  ServiceSchema,
  Structured,
} from "@/components/site";
import { FractionalCtoInquiryForm } from "@/components/site/inquiry-form";
import { Portrait } from "@/components/site/portrait";
import { Steps } from "@/components/site/services";
import { pageMetadata, siteUrl } from "@/lib/seo";
import { services } from "@/lib/site-content";

const description =
  "I work alongside founders and engineering teams to set technical direction, manage vendors and ship products. I’m based in Philadelphia and work with startups and established companies.";
export const metadata = pageMetadata(
  "Fractional CTO in Philadelphia for Startups & AI Companies | Jedidiah Weller",
  description,
  "/fractional-cto/",
);
const offerings = [
  [
    "Fractional CTO",
    "Set engineering priorities, coach team leads and hold outside vendors accountable to a delivery plan.",
    "#engagements",
  ],
  [
    "AI adoption and automation",
    "Find repeatable tasks, build a pilot, measure the results and train the people who will run it.",
    "/ai-automation/",
  ],
  [
    "Product strategy",
    "Test the riskiest assumption with customers and turn what we learn into a roadmap.",
    "/product-strategy/",
  ],
  [
    "Product design and development",
    "Prototype the experience, choose the architecture and lead the work through a production release.",
    "/product-strategy/#delivery",
  ],
  [
    "Technical due diligence",
    "Inspect the code, the team and the costs behind a potential investment or acquisition.",
    "/technical-due-diligence/",
  ],
  [
    "Platform modernization",
    "Trace reliability problems and rising bills to their source. Replace the highest-risk pieces in stages.",
    "#modernization",
  ],
];
const questions = [
  [
    "When does a fractional CTO make sense for a startup?",
    "If hiring, architecture and release decisions keep landing on the founder’s desk, you may need an experienced technical lead for part of the week. When coaching and operations need daily executive attention, I can help you hire a full-time CTO.",
  ],
  [
    "Can you work with our CTO or development agency?",
    "Yes. We agree on who owns each decision before I join. I can review a vendor’s scope, pair with your engineering lead on a design or take responsibility for one project while your CTO runs the wider team.",
  ],
  [
    "Do you write code?",
    "Yes. I can trace a production issue, build a prototype, review a pull request or pair with a developer. We set that balance when we decide what the engagement needs to accomplish.",
  ],
  [
    "How do you work with AI companies?",
    "We pick a real workload and measure whether users get an acceptable result, how long they wait and what it costs after retries. I help the team use those numbers to make product, model and infrastructure choices.",
  ],
  [
    "What should I bring to the first call?",
    "One decision you’re trying to make, your deadline and a rough picture of the team. We’ll use 30 minutes to decide whether an advisory session, a focused review or ongoing leadership fits.",
  ],
  [
    "How do you price the work?",
    "My fee depends on the decisions I’ll own and the time your team needs. For example, suppose you’ve budgeted $5,000 a month and expect to need five hours a week. Would that cover reviewing a vendor’s plan and guiding the next release? I’ll estimate the time each task takes, explain what fits your budget and send a written scope and fee before we start.",
  ],
];
export default function CTO() {
  return (
    <main id="main-content">
      <section className="hero dark">
        <Container className="hero-inner">
          <div className="hero-copy">
            <p className="eyebrow">Jedidiah Weller</p>
            <h1>
              Fractional <span>CTO.</span>
            </h1>
            <p className="hero-deck">
              I help founders set priorities, lead engineering teams and ship
              their next release.
            </p>
            <div className="actions">
              <ButtonLink href="#cto-inquiry">Request a CTO Call</ButtonLink>
            </div>
          </div>
          <Portrait />
        </Container>
      </section>
      <ServiceSchema
        name={services[0].name}
        path={services[0].href}
        description={description}
      />
      <Logos />
      <section className="cto-testimonial" aria-label="Client testimonial">
        <Container className="quotes">
          <figure>
            <blockquote>
              “Jedi &amp; team delivered high-caliber products that adhered to
              strict healthcare compliance requirements. Three years later, the
              work they did remains functional and in-use.”
            </blockquote>
            <figcaption>
              <strong>Chris Betz</strong>
              CTO, New Ocean Health Solutions
            </figcaption>
          </figure>
        </Container>
      </section>
      <section className="band paper">
        <Container className="split top">
          <div>
            <Heading label="When to bring me in">
              Which decision keeps getting pushed to next week?
            </Heading>
          </div>
          <div className="reading">
            <p>
              Your agency recommends a rewrite. Your engineering lead wants two
              more hires. A customer needs a feature by the end of the quarter.
              Each request makes sense on its own, but you have one budget.
            </p>
            <p>
              I work with the people closest to the problem to compare the cost,
              risk and time involved. Then I help the team carry out the
              decision.
            </p>
            <div className="actions">
              <Link
                className="text-link"
                href="/blog/when-to-hire-a-fractional-cto/"
              >
                When should a startup hire a fractional CTO?
              </Link>
            </div>
          </div>
        </Container>
      </section>
      <section className="band">
        <Container>
          <Heading label="Services">Six ways I can help</Heading>
          <div className="service-grid">
            {offerings.map(([name, text, href]) => (
              <Link href={href} key={name}>
                <h3>{name}</h3>
                <p>{text}</p>
              </Link>
            ))}
          </div>
        </Container>
      </section>
      <section className="band paper">
        <Container className="split top">
          <div>
            <Heading label="The first 30 days">
              From a priority list to a first release
            </Heading>
            <p className="lead">
              Here’s a typical first month when I join a team in a hands-on
              role. We adapt the plan to your deadlines and release cycle.
            </p>
          </div>
          <Steps
            items={[
              [
                "Week 1 · Meet the team",
                "I sit down with leadership, product, engineering and support. We follow a customer issue from first report to release and agree on the biggest obstacle.",
              ],
              [
                "Week 2 · Check the system",
                "I review the architecture, deployment process, cloud bills and vendor agreements with your leads. You get a short list of risks with evidence and options.",
              ],
              [
                "Week 3 · Make one change",
                "We pick a change small enough to ship safely and agree on a measure of success. I work in your tools, alongside the people who will maintain it.",
              ],
              [
                "Week 4 · Review and plan",
                "We look at the result together. You get a 90-day roadmap with owners, dependencies and a list of work we’re deliberately postponing.",
              ],
            ]}
          />
        </Container>
      </section>
      <section className="band" id="engagements">
        <Container>
          <Heading label="Working together">
            How much leadership do you need?
          </Heading>
          <div className="service-grid two">
            <div>
              <h3>Advisory</h3>
              <p>
                You have an engineering leader who needs a second opinion. Bring
                me into design reviews, vendor selection and hiring decisions.
                I’ll leave a written recommendation and your team owns
                execution.
              </p>
            </div>
            <div>
              <h3>Hands-on leadership</h3>
              <p>
                I join planning and reviews, coach technical leads, manage
                vendors and take responsibility for agreed outcomes. We work in
                the same backlog and document decisions for the person who will
                take over.
              </p>
            </div>
          </div>
        </Container>
      </section>
      <section id="modernization" className="band paper">
        <Container className="split">
          <div>
            <Heading label="Platform modernization">
              Does the platform really need a rewrite?
            </Heading>
          </div>
          <p className="lead">
            I start with the slowest customer journey, the most frequent outage
            or the fastest-growing cost. We measure it, isolate one component,
            test a replacement and keep a rollback path. That gives you evidence
            for the next investment.
          </p>
        </Container>
      </section>
      <FAQ questions={questions} />
      <section
        id="cto-inquiry"
        className="band paper"
        aria-label="Fractional CTO inquiry"
        tabIndex={-1}
      >
        <Container className="contact-grid">
          <div>
            <Heading label="Let’s talk">Let’s look at that decision.</Heading>
            <p className="lead">
              Tell me what you’re building and where you need help. Rough
              estimates are fine. We can work out the budget or weekly hours
              together if you’re unsure. I’ll reply by email to find a time
              for a 30-minute call.
            </p>
          </div>
          <FractionalCtoInquiryForm />
        </Container>
      </section>
      <Structured
        data={{
          "@type": "ItemList",
          name: "Fractional technology leadership services",
          itemListElement: offerings.map(([name, description, href], i) => ({
            "@type": "ListItem",
            position: i + 1,
            item: {
              "@type": "Service",
              name,
              description,
              url:
                siteUrl + (href.startsWith("#") ? services[0].href : "") + href,
              provider: { "@id": siteUrl + "/#person" },
            },
          })),
        }}
      />
    </main>
  );
}
