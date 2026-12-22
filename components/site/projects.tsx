import Link from "next/link";
import { notFound } from "next/navigation";
import { Container, Cta, Structured, ButtonLink } from "./ui";
import { portfolio, ventures, projectPath, type Project } from "@/lib/projects";
import { pageMetadata, siteUrl } from "@/lib/seo";

export function Art({
  project: p,
  eager = false,
}: {
  project: Project;
  eager?: boolean;
}) {
  return (
    <div className={"art " + p.slug} style={{ backgroundColor: p.color }}>
      <img
        src={"/media/" + p.image + ".webp"}
        alt=""
        width="700"
        height="500"
        loading={eager ? "eager" : "lazy"}
      />
    </div>
  );
}
export function ProjectGrid({ items = portfolio }: { items?: Project[] }) {
  return (
    <div className="project-grid">
      {items.map((p) => (
        <Link key={p.slug} href={projectPath(p)}>
          <Art project={p} />
          <small>{p.category}</small>
          <h3>{p.name}</h3>
          <p>{p.result}</p>
        </Link>
      ))}
    </div>
  );
}
export function CompanyList({ full = false }: { full?: boolean }) {
  return (
    <div className="companies">
      {ventures.map((p) => (
        <article key={p.slug}>
          <Link href={projectPath(p)}>
            <h3>{p.name}</h3>
            <p>{p.role}</p>
          </Link>
          <div>
            {full && <p>{p.build}</p>}
            <strong>{full ? p.result : (p.homeResult ?? p.result)}</strong>
          </div>
          <Link
            className="text-link"
            href={projectPath(p)}
            aria-label={"Read the " + p.name + " case study"}
          >
            Read case study
          </Link>
        </article>
      ))}
    </div>
  );
}
export function caseMetadata(p: Project) {
  return pageMetadata(
    p.name + " Case Study | Jedidiah Weller",
    p.title + ". " + p.result + ". " + p.role + ".",
    projectPath(p),
  );
}
export function CaseStudy({ project: p }: { project: Project }) {
  if (!p) notFound();
  const parent = p.website
    ? ["Ventures", "/ventures/"]
    : ["Portfolio", "/work/"];
  return (
    <main id="main-content">
      <section className="band paper">
        <Container className="split">
          <div>
            <nav aria-label="Breadcrumb" className="crumb">
              <Link href={parent[1]}>{parent[0]}</Link> / {p.name}
            </nav>
            <h1 className="case-title">{p.title}</h1>
            <p className="lead">{p.role}</p>
            <p className="outcome">{p.result}</p>
          </div>
          <Art project={p} eager />
        </Container>
      </section>
      <section className="band">
        <Container className="reading">
          {[
            ["The challenge", p.intro],
            ["My approach", p.decision],
            ["What we built", p.build],
            ["What changed", p.outcome],
          ].map(([title, text]) => (
            <section key={title}>
              <h2>{title}</h2>
              <p>{text}</p>
            </section>
          ))}
          <div className="actions">
            {p.source && (
              <ButtonLink href={p.source} secondary>
                OpenForge case study
              </ButtonLink>
            )}
            {p.website && (
              <ButtonLink href={p.website} secondary>
                Visit {p.name}
              </ButtonLink>
            )}
            {p.article && (
              <Link className="text-link" href={"/blog/" + p.article + "/"}>
                Read the founder story
              </Link>
            )}
          </div>
        </Container>
      </section>
      <section className="band paper">
        <Container>
          <h2 className="headline">More of my work</h2>
          <ProjectGrid
            items={portfolio.filter((other) => other !== p).slice(0, 3)}
          />
        </Container>
      </section>
      <Cta />
      <Structured
        data={{
          "@type": "BreadcrumbList",
          itemListElement: [parent, [p.name, projectPath(p)]].map(
            ([name, path], i) => ({
              "@type": "ListItem",
              position: i + 1,
              name,
              item: siteUrl + path,
            }),
          ),
        }}
      />
      <Structured
        data={{
          "@type": "Article",
          headline: p.title,
          about: { "@type": "Organization", name: p.name, url: p.website },
          author: { "@id": siteUrl + "/#person" },
          image: siteUrl + "/media/" + p.image + ".webp",
          url: siteUrl + projectPath(p),
        }}
      />
    </main>
  );
}
