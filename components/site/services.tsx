import Link from "next/link";
import { services } from "@/lib/site-content";
import {
  Book,
  ButtonLink,
  Container,
  Cta,
  FAQ,
  Heading,
  PageIntro,
  ServiceSchema,
} from "./ui";

export function Steps({ items }: { items: string[][] }) {
  return (
    <div className="steps">
      {items.map(([title, description]) => (
        <div key={title}>
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
      ))}
    </div>
  );
}
export function ServiceIntro({
  index,
  title,
  description,
}: {
  index: number;
  title: string;
  description: string;
}) {
  const service = services[index];
  return (
    <>
      <PageIntro label={service.name} title={title}>
        <p>{description}</p>
        <div className="actions">
          <Book />
          <ButtonLink href="/contact/" secondary>
            Send a Message
          </ButtonLink>
        </div>
      </PageIntro>
      <ServiceSchema
        name={service.name}
        path={service.href}
        description={description}
      />
    </>
  );
}
export function SpecialistPage({
  index,
  title,
  description,
  steps,
  deliverable,
  example,
  link,
  questions,
}: {
  index: number;
  title: string;
  description: string;
  steps: string[][];
  deliverable: string;
  example: string;
  link: string[];
  questions: string[][];
}) {
  return (
    <main id="main-content">
      <ServiceIntro index={index} title={title} description={description} />
      <section className="band" id="delivery">
        <Container className="split top">
          <div>
            <Heading label="How we’ll work">What you’ll take away</Heading>
            <p className="lead">{deliverable}</p>
          </div>
          <Steps items={steps} />
        </Container>
      </section>
      <section className="band paper">
        <Container className="split">
          <img
            width="1170"
            height="771"
            loading="lazy"
            className="aspect-[1.52] rounded-2xl object-cover"
            alt={
              index === 2
                ? "King Arthur Baking"
                : "A fantasy world in Summon Worlds"
            }
            src={
              index === 2
                ? "/media/work-king-arthur-wide.webp"
                : "/media/summon-worlds.webp"
            }
          />
          <div>
            <Heading label="In practice">{example}</Heading>
            <div className="actions">
              <Link className="text-link" href={link[1]}>
                {link[0]}
              </Link>
            </div>
          </div>
        </Container>
      </section>
      <FAQ questions={questions} />
      <Cta />
    </main>
  );
}
