import { Container, PageIntro, Cta, Structured } from "@/components/site";
import { CompanyList } from "@/components/site/projects";
import { ventures, projectPath } from "@/lib/projects";
import { pageMetadata, siteUrl } from "@/lib/seo";
export const metadata = pageMetadata(
  "Ventures — OpenForge, Startup Wars, and Summon Worlds",
  "I founded OpenForge and Startup Wars and acquired Summon Worlds. See how I run a consultancy, an education platform and an AI storytelling product.",
  "/ventures/",
);
export default function Ventures() {
  return (
    <main id="main-content">
      <PageIntro label="Ventures" title="My companies">
        <p>
          I founded a software consultancy and an education company, then
          acquired an AI storytelling app in 2024. I still work on all three.
        </p>
      </PageIntro>
      <section className="band">
        <Container>
          <CompanyList full />
        </Container>
      </section>
      <Cta />
      <Structured
        data={{
          "@graph": ventures.map((p) => ({
            "@type": "Organization",
            name: p.name,
            url: p.website,
            subjectOf: siteUrl + projectPath(p),
            founder:
              p.slug === "summon-worlds"
                ? undefined
                : { "@id": siteUrl + "/#person" },
          })),
        }}
      />
    </main>
  );
}
