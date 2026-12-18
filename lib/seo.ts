import { linkedIn, fractionalProfile } from "./site-content";
import type { Metadata } from "next";

export const siteUrl = "https://jedidiahweller.com";
export const siteName = "Jedidiah Weller";
export const shareImage = `${siteUrl}/media/og-weller-headshot.webp`;

export function canonical(path: string) {
  const normalized = path === "/" ? "/" : `/${path.replace(/^\/+|\/+$/g, "")}/`;
  return `${siteUrl}${normalized}`;
}

export function pageMetadata(
  title: string,
  description: string,
  path: string,
): Metadata {
  const url = canonical(path);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName,
      title,
      description,
      url,
      images: [
        {
          url: shareImage,
          width: 1200,
          height: 630,
          alt: "Jedidiah Weller. Founder. Fractional CTO. Product Builder.",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [shareImage],
    },
  };
}

export function jsonLd(value: unknown) {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}

export const sameAs = [linkedIn, fractionalProfile, "https://x.com/jedihacks"];
