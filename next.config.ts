import type { NextConfig } from "next";
// Keep Google destinations explicit. Both fetch and the Ads image fallback
// need access to the measurement endpoints.
const measurementHosts = [
  "https://www.googletagmanager.com",
  "https://*.google-analytics.com",
  "https://analytics.google.com",
  "https://*.analytics.google.com",
  "https://pagead2.googlesyndication.com",
  "https://googleads.g.doubleclick.net",
  "https://www.googleadservices.com",
  "https://www.google.com",
].join(" ");

const nextConfig: NextConfig = {
  trailingSlash: true,
  htmlLimitedBots: /.*/,
  async redirects() {
    return [
      { source: "/profile/jedi", destination: "/about/", permanent: true },
      { source: "/profile/jedi/", destination: "/about/", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/admin/:path*",
        headers: [
          { key: "Cache-Control", value: "private, no-store" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              `img-src 'self' data: ${measurementHosts}`,
              "style-src 'self' 'unsafe-inline'",
              "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com",
              "frame-src https://www.youtube-nocookie.com https://www.googletagmanager.com",
              `connect-src 'self' ${measurementHosts} https://ad.doubleclick.net`,
              "base-uri 'self'",
              "form-action 'self'",
              "frame-ancestors 'self'",
            ].join("; "),
          },
        ],
      },
    ];
  },
};
export default nextConfig;
