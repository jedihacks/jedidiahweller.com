import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";
import { fieldNotes } from "@/lib/field-notes";
import { aiCostArticle } from "@/lib/blog";
import { metricPaths } from "@/lib/measurement";

export default function sitemap(): MetadataRoute.Sitemap {
  const dates = new Map(
    fieldNotes.map((n) => [
      "/blog/" + n.slug + "/",
      n.published ?? "2026-11-02",
    ]),
  );
  dates.set(aiCostArticle.path, aiCostArticle.published);
  // Campaign destinations have their own analytics, but stay out of organic search.
  const publicPaths = metricPaths.filter(
    (path) => !path.startsWith("/fractional-cto/") || path === "/fractional-cto/",
  );
  return publicPaths.map((path) => ({
    url: siteUrl + path,
    lastModified: dates.get(path),
    changeFrequency: "monthly",
    priority: path === "/" ? 1 : path === "/fractional-cto/" ? 0.9 : 0.7,
  }));
}
