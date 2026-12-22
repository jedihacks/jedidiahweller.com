"use client";
import { useRef, useState, type FormEvent } from "react";
import { readCampaignAttribution } from "@/lib/google-analytics";
import {
  fractionalCtoInquiryKind,
  monthlyBudgetRange,
  unsureEstimate,
  weeklyHoursRange,
} from "@/lib/inquiries";
import { linkedIn } from "@/lib/site-content";
import { trackEvent } from "./measurement";

const topics = {
  cto: {
    label: "Fractional CTO",
    kind: fractionalCtoInquiryKind,
    prompt: "What would you like to accomplish?",
    examples: undefined,
  },
  hire: {
    label: "Consulting",
    kind: "Consulting",
    prompt: "What are you building, and where do you need help?",
    examples: "Tell me about your team, timing and the decision you’re facing.",
  },
  speaking: {
    label: "Speaking",
    kind: "Speaking engagement",
    prompt: "What would you like your audience to take away?",
    examples: "Tell me about the event, session format and goals.",
  },
  general: {
    label: "Other",
    kind: "Collaboration",
    prompt: "How can I help?",
    examples: "Share an idea, an introduction or a question.",
  },
};
type Topic = keyof typeof topics;
export function FractionalCtoInquiryForm() {
  return <InquiryForm initialTopic="cto" />;
}

function EstimateField({
  name,
  label,
  range,
}: {
  name: "monthlyBudget" | "weeklyHours";
  label: string;
  range: { min: number; max: number; step: number };
}) {
  const [unsure, setUnsure] = useState(false);
  return (
    <div className="min-w-0">
      <label className="field-label">
        {label}
        <input
          type="number"
          name={name}
          inputMode="decimal"
          {...range}
          disabled={unsure}
          required={!unsure}
          className="disabled:opacity-40"
        />
      </label>
      {/* FormData omits the disabled amount or the unchecked alternative. */}
      <label className="mt-1 flex min-h-10 w-fit cursor-pointer items-center gap-2 text-sm">
        <input
          type="checkbox"
          name={name}
          value={unsureEstimate}
          checked={unsure}
          onChange={(event) => setUnsure(event.target.checked)}
          className="size-4 accent-ink"
        />
        <span>
          Not sure yet
          <span className="sr-only"> about {label.toLowerCase()}</span>
        </span>
      </label>
    </div>
  );
}

export function InquiryForm({
  initialTopic,
  showTopics = false,
}: {
  initialTopic: Topic;
  showTopics?: boolean;
}) {
  const [topic, setTopic] = useState<Topic>(initialTopic);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState("");
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  const current = topics[topic];
  const fractionalCto = topic === "cto";
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting.current) return;
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const payload = fractionalCto
      ? {
          ...data,
          kind: fractionalCtoInquiryKind,
          attribution: readCampaignAttribution(),
        }
      : data;
    submitting.current = true;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/inquiry/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as { id?: string; error?: string };
      if (!response.ok || !result.id) {
        setError(
          result.error || "We couldn’t save your message. Please try again.",
        );
        return;
      }
      setReceipt(result.id);
      trackEvent(fractionalCto ? "fractional_cto_lead" : "inquiry_received");
    } catch {
      setError(
        "I couldn’t confirm your submission. Check your connection or reach me on LinkedIn.",
      );
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }
  return (
    <div className="contact-panel">
      <div role="status">
        {receipt && (
          <>
            <h2>Thanks for getting in touch.</h2>
            <p>
              Your message is in my private inbox. Keep this reference for your
              records.
            </p>
            <p className="receipt">{receipt}</p>
            <button
              type="button"
              className="text-link"
              onClick={() => setReceipt("")}
            >
              Send another message
            </button>
          </>
        )}
      </div>
      {!receipt && (
        <form
          data-cto-inquiry={fractionalCto || undefined}
          onSubmit={submit}
          method="post"
          action="/api/inquiry/"
          aria-busy={busy}
        >
          <fieldset disabled={busy}>
            <legend className="sr-only">
              {showTopics
                ? "What would you like to do?"
                : "Fractional CTO inquiry"}
            </legend>
            {showTopics && (
              <div className="topics">
                {(Object.keys(topics) as Topic[]).map((key) => (
                  <label key={key}>
                    <input
                      type="radio"
                      name="kind"
                      value={topics[key].kind}
                      checked={topic === key}
                      onChange={() => {
                        setTopic(key);
                        setError("");
                      }}
                    />
                    <span>{topics[key].label}</span>
                  </label>
                ))}
              </div>
            )}
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="field-label">
                Name
                <input
                  name="name"
                  autoComplete="name"
                  required
                  maxLength={120}
                />
              </label>
              <label className="field-label">
                Your email
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                />
              </label>
              <label className="field-label sm:col-span-2">
                {fractionalCto ? "Company" : "Organization (optional)"}
                <input
                  autoComplete="organization"
                  name="organization"
                  required={fractionalCto}
                  maxLength={200}
                />
              </label>
              {fractionalCto && (
                <>
                  <EstimateField
                    label="Monthly budget (USD)"
                    name="monthlyBudget"
                    range={monthlyBudgetRange}
                  />
                  <EstimateField
                    label="Estimated hours per week"
                    name="weeklyHours"
                    range={weeklyHoursRange}
                  />
                </>
              )}
              {topic === "speaking" && (
                <>
                  <label className="field-label">
                    Event date (optional)
                    <input type="date" name="eventDate" />
                  </label>
                  <label className="field-label">
                    Audience and location (optional)
                    <input name="audience" maxLength={300} />
                  </label>
                </>
              )}
            </div>
            <div className="inquiry-trap" aria-hidden="true">
              <label>
                Website
                <input name="website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>
            <label className="field-label">
              {current.prompt}
              <textarea
                name="message"
                placeholder={current.examples}
                required
                maxLength={6000}
                rows={showTopics ? 4 : 5}
              />
            </label>
            <p className="text-sm">
              I receive a private copy of your submission by email.{" "}
              <a className="underline" href="/privacy/">
                How I use your information
              </a>
            </p>
            {error && (
              <p role="alert">
                {error}{" "}
                <a className="underline" href={linkedIn}>
                  Connect on LinkedIn
                </a>
              </p>
            )}
            <button type="submit" className="button" disabled={busy}>
              {busy
                ? "Sending…"
                : fractionalCto
                  ? "Send CTO inquiry"
                  : "Send inquiry"}
            </button>
            <noscript>
              Enable JavaScript to submit this form or{" "}
              <a href={linkedIn}>contact me on LinkedIn</a>.
            </noscript>
          </fieldset>
        </form>
      )}
    </div>
  );
}
