export const fractionalCtoInquiryKind = "Fractional CTO";
export const unsureEstimate = "unsure";
export const monthlyBudgetRange = { min: 0.01, max: 10_000_000, step: 0.01 } as const;
export const weeklyHoursRange = { min: 0.5, max: 168, step: 0.5 } as const;

export const engagementTypes = [
  "Consulting",
  "Speaking engagement",
  "Workshop",
  "Collaboration",
  "Other",
  fractionalCtoInquiryKind,
] as const;

const inquiryAttributionKeys = [
  "gclid",
  "gbraid",
  "wbraid",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "utm_id",
] as const;
type InquiryAttribution = Partial<
  Record<(typeof inquiryAttributionKeys)[number], string>
>;

function parseAttribution(raw: unknown): InquiryAttribution | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const data = raw as Record<string, unknown>;
  const values: InquiryAttribution = {};
  for (const key of inquiryAttributionKeys) {
    const value = typeof data[key] === "string" ? data[key].trim() : "";
    const pattern = key.startsWith("utm_")
      ? /^[\w .~-]{1,128}$/
      : /^[\w.~-]{1,256}$/;
    if (pattern.test(value)) values[key] = value;
  }
  return Object.keys(values).length ? values : null;
}

export function readStoredInquiryAttribution(value: string | null) {
  if (value === null) return null;
  try {
    return parseAttribution(JSON.parse(value));
  } catch {
    return null;
  }
}

function parseMonthlyBudget(raw: unknown) {
  if (raw === unsureEstimate) return null;
  const value =
    typeof raw === "string" || typeof raw === "number"
      ? String(raw).trim()
      : "";
  const amount = /^(\d{0,8})(?:\.(\d{1,2}))?$/.exec(value);
  const cents = amount
    ? Number(amount[1]) * 100 + Number((amount[2] ?? "").padEnd(2, "0"))
    : NaN;
  if (!Number.isFinite(cents) || cents < 1 || cents > monthlyBudgetRange.max * 100)
    throw new Error(
      "Enter a monthly budget from $0.01 to $10,000,000 or select “Not sure yet”.",
    );
  return cents;
}

function parseWeeklyHours(raw: unknown) {
  if (raw === unsureEstimate) return null;
  const value = typeof raw === "string" ? raw.trim() : raw;
  const hours =
    typeof value === "string" && /^(?:\d{1,3}(?:\.[05]0*)?|\.[05]0*)$/.test(value)
      ? Number(value)
      : value;
  const { min, max, step } = weeklyHoursRange;
  if (
    typeof hours !== "number" ||
    hours < min ||
    hours > max ||
    !Number.isInteger(hours / step)
  )
    throw new Error(
      `Enter hours per week from ${min} to ${max} in half-hour increments or select “Not sure yet”.`,
    );
  return hours;
}

// Reply-To must be a single bare mailbox. Accept plus aliases, never address lists.
const mailbox =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

export function parseInquiry(raw: unknown, allowAttribution = true) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw))
    throw new Error("Please check the form and try again.");
  const data = raw as Record<string, unknown>;
  const field = (key: string, max: number, required = false) => {
    const value = typeof data[key] === "string" ? data[key].trim() : "";
    if (value.length > max || (required && !value))
      throw new Error(`Please check ${key}.`);
    return value;
  };
  const name = field("name", 120, true),
    email = field("email", 254, true),
    message = field("message", 6000, true);
  const local = email.split("@", 1)[0];
  if (
    !mailbox.test(email) ||
    local.length > 64 ||
    local.startsWith(".") ||
    local.endsWith(".") ||
    local.includes("..")
  )
    throw new Error("Please enter a valid email address.");
  const kind = field("kind", 80);
  if (kind && !engagementTypes.some((value) => value === kind))
    throw new Error("Please select an engagement type.");
  const isFractionalCto = kind === fractionalCtoInquiryKind;
  const organization = field("organization", 200);
  if (isFractionalCto && !organization)
    throw new Error("Please enter your company name.");
  const eventDate = field("eventDate", 10);
  if (eventDate && !/^\d{4}-\d{2}-\d{2}$/.test(eventDate))
    throw new Error("Please check the event date.");
  return {
    name,
    email,
    message,
    kind,
    organization,
    eventDate,
    audience: field("audience", 300),
    website: field("website", 200),
    monthlyBudgetCents: isFractionalCto
      ? parseMonthlyBudget(data.monthlyBudget)
      : null,
    weeklyHours: isFractionalCto ? parseWeeklyHours(data.weeklyHours) : null,
    attribution:
      isFractionalCto && allowAttribution
        ? parseAttribution(data.attribution)
        : null,
  };
}
export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return origin !== null && origin === new URL(request.url).origin;
}
