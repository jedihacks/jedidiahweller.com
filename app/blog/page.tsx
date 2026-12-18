import Link from "next/link";
import { Container } from "@/components/site";
import { fieldNotes } from "@/lib/field-notes";
import { aiCostArticle as article } from "@/lib/blog";
import { jsonLd, pageMetadata, siteUrl } from "@/lib/seo";

export const metadata = pageMetadata(
  "Insights — AI, Product & Engineering | Jedidiah Weller",
  "Field notes on AI economics, product strategy, and building useful technology. Essays and interactive tools by Jedidiah Weller.",
  "/blog/",
);

export default function BlogPage() {
  return (
    <main id="main-content" className="blog-home">
      <section className="intro dark">
        <Container>
          <p className="eyebrow">Insights</p>
          <h1>Notes from building software</h1>
          <p>
            Decisions I’ve made as a founder, practical advice for engineering
            teams and tools for working out what AI costs.
          </p>
        </Container>
      </section>
      <section className="band">
        <Container>
          <div className="blog-section-label">
            <h2>Interactive guide</h2>
          </div>
          <article className="featured-post">
            <Link
              href={article.path}
              className="featured-post-art"
              aria-label="Read The real cost of AI: API vs. local LLMs"
            >
              <div className="mini-chart-label">THE ECONOMICS OF AI</div>
              <div className="mini-chart-number">
                Own it.
                <br />
                Rent it.
                <br />
                <em>Run the numbers.</em>
              </div>
              <svg viewBox="0 0 500 170" aria-hidden="true">
                <path d="M0 160H500M0 110H500M0 60H500" stroke="#ffffff20" />
                <path
                  d="M0 160L500 15"
                  stroke="#b9a6df"
                  strokeWidth="3"
                  strokeDasharray="7 6"
                />
                <path d="M0 90L500 38" stroke="#e8782e" strokeWidth="4" />
                <path d="M0 160L500 125" stroke="#9fc7bf" strokeWidth="4" />
              </svg>
              <span className="mini-chart-foot">
                API / OWNED HARDWARE / RENTED GPUs
              </span>
            </Link>
            <div className="featured-post-copy">
              <p className="blog-kicker">
                AI ECONOMICS <span>·</span> INTERACTIVE GUIDE
              </p>
              <h2>
                <Link href={article.path}>{article.title}</Link>
              </h2>
              <p>
                The token price is only the beginning. A practical framework for
                comparing APIs, rented GPUs, and hardware you own—with a
                calculator to challenge the assumptions.
              </p>
              <div className="blog-post-meta">
                <time dateTime={article.published}>November 2, 2026</time>
                <span>{article.readingTime}</span>
              </div>
              <Link className="blog-text-link" href={article.path}>
                Read the essay & run your numbers
              </Link>
            </div>
          </article>
          <div className="notes">
            {fieldNotes.map((note) => (
              <Link key={note.slug} href={`/blog/${note.slug}/`}>
                <small>
                  {note.topic ?? "AI economics"} · {note.minutes}
                </small>
                <h3>{note.title}</h3>
                <p>{note.description}</p>
              </Link>
            ))}
          </div>
        </Container>
      </section>
      <section className="blog-index-footer">
        <Container>
          <p className="blog-kicker">FROM IDEAS TO DECISIONS</p>
          <h2>Making an AI investment decision?</h2>
          <p>Bring a builder’s perspective to your team’s next conversation.</p>
          <Link className="button" href="/contact/">
            Start a conversation
          </Link>
        </Container>
      </section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@type": "Blog",
            name: "Field notes by Jedidiah Weller",
            url: `${siteUrl}/blog/`,
            blogPost: [
              ...fieldNotes.map((n) => ({
                "@type": "BlogPosting",
                headline: n.title,
                url: siteUrl + "/blog/" + n.slug + "/",
                datePublished: n.published ?? "2026-11-02",
                author: { "@id": siteUrl + "/#person" },
              })),
              {
                "@type": "BlogPosting",
                headline: article.title,
                url: `${siteUrl}${article.path}`,
                datePublished: article.published,
                author: { "@id": `${siteUrl}/#person` },
              },
            ],
          }),
        }}
      />
    </main>
  );
}
