"use client";
import { useEffect, useRef, useState } from "react";
import { booking } from "@/lib/site-content";
import { usePathname } from "next/navigation";
import {
  analyticsAllowed,
  ctoPage,
  preferences,
  startAnalytics,
  sendAnalyticsEvent,
  stopAnalytics,
  setAnalyticsPreference,
  watchPreferences,
} from "@/lib/google-analytics";
import { metricEvents } from "@/lib/measurement";

export function trackEvent(event: (typeof metricEvents)[number]) {
  if (!analyticsAllowed() || window.location.pathname.startsWith("/admin"))
    return;
  sendAnalyticsEvent(event);
  const path = window.location.pathname.replace(/\/*$/, "/");
  void fetch("/api/metrics/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event, path }),
    keepalive: true,
  }).catch(() => {});
}

export function Measurement({
  settings = false,
  googleId = "",
}: {
  settings?: boolean;
  googleId?: string;
}) {
  const [choice, setChoice] = useState<ReturnType<typeof preferences> | null>(
    null,
  );
  const path = usePathname();
  const viewed = useRef<string | null>(null);
  useEffect(() => {
    const sync = () => {
      const state = preferences();
      setChoice(state);
      // The root instance owns the tag. The settings panel only changes
      // preferences, even when both components are rendered on the same page.
      if (settings) return;
      if (viewed.current !== path) viewed.current = null;
      if (!state.enabled || path.startsWith("/admin")) {
        stopAnalytics();
        return;
      }
      startAnalytics(googleId);
      if (viewed.current === null) {
        viewed.current = path;
        trackEvent("page_view");
      }
    };
    sync();
    return watchPreferences(sync);
  }, [path, settings, googleId]);

  useEffect(() => {
    if (settings) return;
    const started = new WeakSet<HTMLFormElement>();
    const click = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const href = event.target.closest("a")?.getAttribute("href") || "";
      if (
        href.startsWith("/contact") ||
        href === booking ||
        href.endsWith("#cto-inquiry") ||
        href === "/fractional-cto/inquiry/"
      )
        trackEvent("contact_click");
      if (href.includes("speaker-kit.pdf")) trackEvent("speaker_kit_download");
    };
    const input = (event: Event) => {
      if (!(event.target instanceof Element) || !analyticsAllowed()) return;
      if (event.target.closest('.inquiry-trap, [name="kind"]')) return;
      const form = event.target.closest<HTMLFormElement>(
        "form[data-cto-inquiry]",
      );
      if (!form || started.has(form)) return;
      started.add(form);
      trackEvent("cto_form_start");
    };
    document.addEventListener("click", click);
    document.addEventListener("input", input);
    return () => {
      document.removeEventListener("click", click);
      document.removeEventListener("input", input);
    };
  }, [settings]);

  const showAds = settings || ctoPage(path);
  if (
    !settings &&
    (!choice?.enabled ||
      (choice.analyticsChosen && (!showAds || choice.adsChosen)) ||
      path.startsWith("/admin") ||
      path.startsWith("/measurement"))
  )
    return null;
  return (
    <aside
      data-google-analytics={googleId || undefined}
      className={settings ? "measurement-settings" : "measurement-notice"}
      aria-label="Analytics preferences"
    >
      <p>
        Analytics cookies and site counts are on by default.{" "}
        {showAds &&
          "Optional Google Ads cookies link ad clicks to CTO inquiries. "}
        {!settings && <a href="/measurement/">Privacy preferences</a>}
      </p>
      <div
        className={
          settings
            ? ""
            : "justify-center max-sm:w-full max-sm:gap-1! max-sm:items-stretch! max-sm:[&>button]:px-1! max-sm:[&>button]:flex-auto"
        }
      >
        <button type="button" onClick={() => setAnalyticsPreference("no")}>
          Opt out
        </button>
        <button
          type="button"
          disabled={choice?.privacySignal}
          onClick={() =>
            setAnalyticsPreference("yes", showAds ? "no" : undefined)
          }
        >
          {showAds ? "Analytics only" : "Keep analytics on"}
        </button>
        {showAds && (
          <button
            type="button"
            disabled={choice?.privacySignal}
            onClick={() => setAnalyticsPreference("yes", "yes")}
          >
            Allow ad measurement
          </button>
        )}
      </div>
      {settings && (
        <p role="status">
          {!choice
            ? "Loading your preference…"
            : choice.privacySignal
              ? "This browser blocks measurement. Global Privacy Control, Do Not Track and browser storage settings take priority."
              : !choice.enabled
                ? "Analytics and ad measurement are off."
                : choice.adMeasurement
                  ? "Analytics and ad measurement are on. Ad personalization stays off."
                  : "Analytics is on. Ad measurement is off."}
        </p>
      )}
    </aside>
  );
}
