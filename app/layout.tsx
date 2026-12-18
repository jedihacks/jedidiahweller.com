import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/site";
import { jsonLd, sameAs, siteUrl } from "@/lib/seo";
import { Measurement } from "@/components/site/measurement";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Jedidiah Weller | Fractional CTO & AI Consultant | Philadelphia",
    template: "%s | Jedidiah Weller",
  },
  description:
    "Philadelphia-based fractional CTO, technology founder and AI consultant.",
  applicationName: "Jedidiah Weller",
  icons: {
    icon: {
      url: "/media/jedi-avatar.webp",
      type: "image/webp",
      sizes: "192x192",
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${siteUrl}/#person`,
    name: "Jedidiah Weller",
    alternateName: "Jedi Weller",
    url: `${siteUrl}/`,
    jobTitle: ["Founder & CEO", "Fractional CTO"],
    image: siteUrl + "/media/jedi-headshot.webp",
    homeLocation: { "@type": "City", name: "Philadelphia, PA" },
    alumniOf: { "@type": "CollegeOrUniversity", name: "Drexel University" },
    award: "Drexel Magazine 40 Under 40, Class of 2026",
    worksFor: {
      "@type": "Organization",
      name: "OpenForge",
      url: "https://openforge.io/",
    },
    knowsAbout: [
      "AI automation",
      "Product development",
      "Engineering leadership",
      "Technical due diligence",
    ],
    sameAs,
  };
  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: "Jedidiah Weller",
    url: `${siteUrl}/`,
    publisher: { "@id": `${siteUrl}/#person` },
  };
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main-content">
          Skip to main content
        </a>
        <SiteHeader />
        {children}
        <SiteFooter />
        <Measurement googleId={process.env.GOOGLE_ANALYTICS_ID || ""} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(person) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(website) }}
        />
      </body>
    </html>
  );
}
