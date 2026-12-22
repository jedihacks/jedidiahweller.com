declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    jediGaId?: string;
    jediAdsConfigured?: boolean;
    jediAnalyticsChoice?: "yes" | "no" | null;
    [key: `ga-disable-${string}`]: boolean | undefined;
  }
}

const clickIdFields = ["gclid", "gbraid", "wbraid"] as const;
const utmFields = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "utm_id",
] as const;
type CampaignAttribution = Partial<
  Record<(typeof clickIdFields)[number] | (typeof utmFields)[number], string>
>;
let campaignAttribution: CampaignAttribution | undefined;

export function analyticsAllowed() {
  try {
    return (
      (window.jediAnalyticsChoice ??
        localStorage.getItem("jedi-usage-counts")) !== "no" &&
      navigator.doNotTrack !== "1" &&
      !(navigator as Navigator & { globalPrivacyControl?: boolean })
        .globalPrivacyControl
    );
  } catch {
    return false;
  }
}
export function setAnalyticsPreference(value: "yes" | "no") {
  window.jediAnalyticsChoice = value;
  if (value === "no") campaignAttribution = undefined;
  try {
    localStorage.setItem("jedi-usage-counts", value);
  } catch {
    /* Keep the choice for this page if browser storage is unavailable. */
  }
  window.dispatchEvent(new Event("jedi-analytics-preference"));
}

export function readCampaignAttribution(): CampaignAttribution | undefined {
  if (!analyticsAllowed()) {
    campaignAttribution = undefined;
    return;
  }
  const params = new URLSearchParams(window.location.search);
  const fields = [...clickIdFields, ...utmFields];
  if (fields.some((field) => params.has(field))) {
    const incoming: CampaignAttribution = {};
    for (const field of clickIdFields) {
      const [value, duplicate] = params.getAll(field);
      if (duplicate === undefined && /^[\w.~-]{1,256}$/.test(value ?? "")) {
        incoming[field] = value;
      }
    }
    for (const field of utmFields) {
      const [value, duplicate] = params.getAll(field);
      const trimmed = value?.trim() ?? "";
      if (duplicate === undefined && /^[\w .~-]{1,128}$/.test(trimmed)) {
        incoming[field] = trimmed;
      }
    }
    // Keep a single campaign snapshot in memory while navigating this site.
    campaignAttribution = Object.keys(incoming).length ? incoming : undefined;
  }
  return campaignAttribution && { ...campaignAttribution };
}

function analyticsCampaign() {
  const attribution = readCampaignAttribution();
  // GA receives only the fixed campaign labels used by the CTO ads.
  if (
    attribution?.utm_source === "google" &&
    attribution.utm_medium === "cpc" &&
    attribution.utm_campaign === "fractional_cto"
  ) {
    return {
      campaign_source: "google",
      campaign_medium: "cpc",
      campaign_name: "fractional_cto",
    };
  }
  return {};
}

function referrerOrigin() {
  try {
    const ref = new URL(document.referrer);
    return ref.origin === location.origin ? "" : `${ref.origin}/`;
  } catch {
    return "";
  }
}
function configureCtoAdsTag() {
  const w = window;
  if (
    !w.gtag ||
    w.jediAdsConfigured ||
    w.location.pathname.replace(/\/$/, "") !== "/fractional-cto"
  )
    return;

  w.gtag("config", "AW-803972020", {
    groups: "ads",
    send_page_view: false,
    page_location: location.origin + location.pathname,
    page_referrer: referrerOrigin(),
    allow_ad_personalization_signals: false,
    restricted_data_processing: true,
  });
  w.jediAdsConfigured = true;
}

export function startAnalytics(id: string) {
  if (
    !/^G-[A-Z0-9]+$/.test(id) ||
    !analyticsAllowed() ||
    window.location.pathname.startsWith("/admin")
  )
    return;
  const w = window;
  w.jediGaId = id;
  w[`ga-disable-${id}`] = false;
  if (w.gtag) {
    w.gtag("consent", "update", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    configureCtoAdsTag();
    return;
  }
  w.dataLayer = w.dataLayer || [];
  w.gtag = function () {
    // eslint-disable-next-line prefer-rest-params -- The Google tag snippet queues an Arguments object.
    w.dataLayer!.push(arguments);
  };
  w.gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  w.gtag("set", "ads_data_redaction", true);
  w.gtag("js", new Date());
  w.gtag("config", id, {
    send_page_view: false,
    page_location: location.origin + location.pathname,
    page_referrer: referrerOrigin(),
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  configureCtoAdsTag();
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  document.head.appendChild(script);
}
export function sendAnalyticsEvent(event: string) {
  if (!analyticsAllowed() || window.location.pathname.startsWith("/admin"))
    return;
  const w = window;
  w.gtag?.("event", event === "inquiry_received" ? "generate_lead" : event, {
    send_to: w.jediGaId,
    page_location: location.origin + location.pathname,
    page_path: location.pathname,
    page_referrer: referrerOrigin(),
    ...analyticsCampaign(),
  });
}
export function stopAnalytics() {
  campaignAttribution = undefined;
  const w = window;
  if (w.jediGaId) w[`ga-disable-${w.jediGaId}`] = true;
  w.gtag?.("consent", "update", {
    analytics_storage: "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  for (const cookie of document.cookie.split(";")) {
    const name = cookie.split("=")[0].trim();
    if (!/^_ga(?:_|$)/.test(name)) continue;
    for (const domain of [
      "",
      `;domain=${location.hostname}`,
      `;domain=.${location.hostname}`,
    ])
      document.cookie = `${name}=;Max-Age=0;path=/${domain};SameSite=Lax`;
  }
}
