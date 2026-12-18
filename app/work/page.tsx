import { Container, PageIntro, Cta } from "@/components/site";
import { ProjectGrid } from "@/components/site/projects";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "Product & Engineering Portfolio | Jedidiah Weller",
  "Explore my work on consumer mobile apps, AI storytelling, SaaS, education and healthcare products with OpenForge and my own companies.",
  "/work/",
);
export default function Work() {
  return (
    <main id="main-content">
      <PageIntro label="Portfolio" title="Selected work">
        <p>
          Six products, from my work with clients at OpenForge to the companies
          I run. Here’s what we built and why we made those decisions.
        </p>
      </PageIntro>
      <section className="band">
        <Container>
          <ProjectGrid />
        </Container>
      </section>
      <Cta />
    </main>
  );
}
