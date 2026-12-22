type Choice = "yes" | "no";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    jediGaId?: string;
    jediAdsConfigured?: boolean;
    jediAnalyticsChoice?: Choice | null;
    jediAdsChoice?: Choice | null;
    [key: `ga-disable-${string}`]: boolean | undefined;
  }
}

export const analyticsKey = "jedi-usage-counts";
export const adsKey = "jedi-cto-ad-measurement";
const attributionKey = "jedi-cto-campaign";
const retentionMs = 7 * 24 * 60 * 60 * 1000;
const adsId = "AW-803972020";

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
let inMemory: CampaignAttribution | undefined;

export function preferences() {
  try {
    const analytics =
      window.jediAnalyticsChoice ?? localStorage.getItem(analyticsKey);
    const ads = window.jediAdsChoice ?? localStorage.getItem(adsKey);
    const privacySignal =
      navigator.doNotTrack === "1" ||
      !!(navigator as Navigator & { globalPrivacyControl?: boolean })
        .globalPrivacyControl;
    const enabled = !privacySignal && analytics !== "no";
    return {
      enabled,
      adMeasurement: enabled && ads === "yes",
      analyticsChosen: analytics !== null,
      adsChosen: ads === "yes" || ads === "no",
      privacySignal,
    };
  } catch {
    return {
      enabled: false,
      adMeasurement: false,
      analyticsChosen: true,
      adsChosen: true,
      privacySignal: true,
    };
  }
}

export function analyticsAllowed() {
  return preferences().enabled;
}

export function ctoPage(path: string) {
  return (
    path === "/" ||
    /^\/contact\/?$/.test(path) ||
    /^\/fractional-cto(?:\/|$)/.test(path)
  );
}

function clearCampaign() {
  inMemory = undefined;
  clearStoredCampaign();
}

function clearStoredCampaign() {
  try {
    localStorage.removeItem(attributionKey);
  } catch {
    // The browser may already be blocking access to site storage.
  }
}

// A successful save must not hide a later opt-out in another tab.
function savePreference(key: string, value: Choice) {
  try {
    localStorage.setItem(key, value);
    return null;
  } catch {
    return value;
  }
}

export function setAnalyticsPreference(value: Choice, ads?: Choice) {
  if (value === "no" || preferences().privacySignal) ads = "no";
  if (ads === "no") clearCampaign();
  if (ads) window.jediAdsChoice = savePreference(adsKey, ads);
  window.jediAnalyticsChoice = savePreference(analyticsKey, value);
  window.dispatchEvent(new Event("jedi-analytics-preference"));
}

export function watchPreferences(sync: () => void) {
  const storage = (event: StorageEvent) => {
    if (
      event.key !== analyticsKey &&
      event.key !== adsKey &&
      event.key !== null
    )
      return;
    if (event.key !== adsKey) window.jediAnalyticsChoice = null;
    if (event.key !== analyticsKey) window.jediAdsChoice = null;
    sync();
  };
  const restored = (event: PageTransitionEvent) => {
    // A frozen page can miss storage events. Keep any unsaved opt-outs.
    if (!event.persisted) return;
    if (window.jediAnalyticsChoice === "yes") window.jediAnalyticsChoice = null;
    if (window.jediAdsChoice === "yes") window.jediAdsChoice = null;
    sync();
  };
  window.addEventListener("storage", storage);
  window.addEventListener("pageshow", restored);
  window.addEventListener("jedi-analytics-preference", sync);
  return () => {
    window.removeEventListener("storage", storage);
    window.removeEventListener("pageshow", restored);
    window.removeEventListener("jedi-analytics-preference", sync);
  };
}

function parseCampaign(params: URLSearchParams, allowAds: boolean) {
  const values: CampaignAttribution = {};
  for (const field of utmFields) {
    const [value, duplicate] = params.getAll(field);
    const trimmed = value?.trim() ?? "";
    if (duplicate === undefined && /^[\w .~-]{1,128}$/.test(trimmed)) {
      values[field] = trimmed;
    }
  }
  if (allowAds) {
    for (const field of clickIdFields) {
      const [value, duplicate] = params.getAll(field);
      if (duplicate === undefined && /^[\w.~-]{1,256}$/.test(value ?? "")) {
        values[field] = value;
      }
    }
  }
  return Object.keys(values).length ? values : undefined;
}

// Only the private inbox may reuse a previous visit. Never replay a stored
// click as a fresh Google Ads landing or extend its expiry on a return visit.
function storedCampaign() {
  try {
    const saved = localStorage.getItem(attributionKey);
    if (!saved) return;
    const { query, expires } = JSON.parse(saved);
    const now = Date.now();
    if (
      typeof query === "string" &&
      Number.isSafeInteger(expires) &&
      expires > now &&
      expires <= now + retentionMs
    ) {
      return parseCampaign(new URLSearchParams(query), true);
    }
  } catch {
    // Ignore malformed or unavailable storage.
  }
  clearCampaign();
}

function currentCampaign() {
  const params = new URLSearchParams(location.search);
  const allowAds = preferences().adMeasurement && ctoPage(location.pathname);
  const tagged = [...utmFields, ...clickIdFields].some((key) =>
    params.has(key),
  );
  return {
    tagged,
    values: tagged ? parseCampaign(params, allowAds) : undefined,
  };
}

function captureCampaign() {
  const { tagged, values } = currentCampaign();
  if (!tagged) return;
  // A new tagged visit replaces the entire snapshot, never individual fields.
  clearCampaign();
  inMemory = values;
  if (!values || !preferences().adMeasurement || !ctoPage(location.pathname))
    return;
  try {
    localStorage.setItem(
      attributionKey,
      JSON.stringify({
        query: new URLSearchParams(values).toString(),
        expires: Date.now() + retentionMs,
      }),
    );
    inMemory = undefined;
  } catch {
    // Retain only in memory when storage is unavailable.
  }
}

export function readCampaignAttribution(): CampaignAttribution | undefined {
  const { enabled, adMeasurement } = preferences();
  if (!enabled) {
    clearCampaign();
    return;
  }
  const { tagged, values } = currentCampaign();
  const snapshot = tagged
    ? values
    : (inMemory ?? (adMeasurement ? storedCampaign() : undefined));
  if (!snapshot) return;
  const result = { ...snapshot };
  if (!adMeasurement) {
    for (const field of clickIdFields) delete result[field];
  }
  return Object.keys(result).length ? result : undefined;
}

function referrerOrigin() {
  try {
    const ref = new URL(document.referrer);
    return ref.origin === location.origin ? "" : `${ref.origin}/`;
  } catch {
    return "";
  }
}

// Rebuild the URL from scratch. Only current, validated Google click IDs
// may leave the site on an opted-in CTO page. No form fields or raw query.
function googlePage() {
  const { values } = currentCampaign();
  const url = new URL(location.origin + location.pathname);
  for (const field of clickIdFields) {
    const value = values?.[field];
    if (value) url.searchParams.set(field, value);
  }
  return { page_location: url.href, page_referrer: referrerOrigin() };
}

function analyticsCampaign() {
  const { values } = currentCampaign();
  if (
    values?.utm_source === "google" &&
    values.utm_medium === "cpc" &&
    values.utm_campaign === "fractional_cto"
  ) {
    return {
      campaign_source: "google",
      campaign_medium: "cpc",
      campaign_name: "fractional_cto",
    };
  }
  return {};
}

function deleteCookies(pattern: RegExp) {
  try {
    for (const cookie of document.cookie.split(";")) {
      const name = cookie.split("=")[0].trim();
      if (!pattern.test(name)) continue;
      for (const domain of ["", `;domain=${location.hostname}`]) {
        document.cookie = `${name}=;Max-Age=0;path=/${domain};SameSite=Lax`;
      }
    }
  } catch {
    // Some private browsers block document.cookie entirely.
  }
}

export function startAnalytics(id: string) {
  if (!analyticsAllowed() || location.pathname.startsWith("/admin")) return;
  const ads = preferences().adMeasurement;
  const measureAds = ads && ctoPage(location.pathname);
  if (!ads) {
    if (clickIdFields.some((key) => inMemory?.[key])) inMemory = undefined;
    clearStoredCampaign();
    deleteCookies(/^_g(?:cl|ac)_/);
  } else {
    storedCampaign(); // Remove an expired snapshot even without a form visit.
  }
  captureCampaign();
  if (!/^G-[A-Z0-9]+$/.test(id)) return;
  const w = window;
  w.jediGaId = id;
  w[`ga-disable-${id}`] = false;
  w[`ga-disable-${adsId}`] = !measureAds;
  const first = !w.gtag;
  if (!w.gtag) {
    w.dataLayer = w.dataLayer || [];
    w.gtag = function () {
      // eslint-disable-next-line prefer-rest-params -- The Google tag snippet queues an Arguments object.
      w.dataLayer!.push(arguments);
    };
  }
  w.gtag("consent", first ? "default" : "update", {
    analytics_storage: "granted",
    ad_storage: measureAds ? "granted" : "denied",
    ad_user_data: measureAds ? "granted" : "denied",
    ad_personalization: "denied",
  });
  w.gtag("set", "ads_data_redaction", true);
  if (first) w.gtag("js", new Date());
  const page = googlePage();
  w.gtag("config", id, {
    ...(!first && { update: true }),
    send_page_view: false,
    ...page,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  if (measureAds) {
    w.gtag("config", adsId, {
      ...(w.jediAdsConfigured && { update: true }),
      groups: "ads",
      send_page_view: false,
      ...page,
      allow_ad_personalization_signals: false,
      restricted_data_processing: true,
    });
    w.jediAdsConfigured = true;
  }
  if (!first) return;
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  document.head.appendChild(script);
}

export function sendAnalyticsEvent(event: string) {
  if (!analyticsAllowed() || location.pathname.startsWith("/admin")) return;
  const w = window;
  w.gtag?.("event", event === "inquiry_received" ? "generate_lead" : event, {
    send_to: w.jediGaId,
    ...googlePage(),
    page_path: location.pathname,
    ...analyticsCampaign(),
  });
}

export function stopAnalytics() {
  clearCampaign();
  const w = window;
  if (w.jediGaId) w[`ga-disable-${w.jediGaId}`] = true;
  w[`ga-disable-${adsId}`] = true;
  w.gtag?.("consent", "update", {
    analytics_storage: "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  deleteCookies(/^_(?:ga(?:_|$)|gcl_|gac_)/);
}
