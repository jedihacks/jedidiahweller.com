// Only the owner can set these values. Recording where a loss occurred keeps
// qualified and proposal counts intact when a prospect declines.
export const stages = {
  new: "New",
  qualified: "Qualified",
  proposal: "Proposal sent",
  won: "Won · signed customer",
  lost: "Lost before qualification",
  lost_qualified: "Lost after qualification",
  lost_proposal: "Lost after proposal",
  test: "Exclude · test",
  duplicate: "Exclude · duplicate",
  invalid: "Exclude · invalid or spam",
} as const;
export type Stage = keyof typeof stages;
export const isStage = (stage: unknown): stage is Stage =>
  typeof stage === "string" && Object.hasOwn(stages, stage);

const qaReceipts = new Set([
  "1c841336cae2203d59d67d19f1ac7248a9b60f120c3833cf6ec09c349c240aff",
  "f7a643c0b90f12e964259163962b7f296a1f0604937a16cb4ebb54915228c09f",
]);

type Attribution = Partial<
  Record<"utm_id" | "utm_campaign" | "utm_source" | "utm_medium", string>
>;

// Tags identify the site's campaign cohort. Only Ads can confirm a paid click.
export function campaignTagged(tags: Attribution | null) {
  return (
    tags?.utm_id === "24667229506" &&
    tags.utm_campaign === "fractional_cto" &&
    tags.utm_source === "google" &&
    tags.utm_medium === "cpc"
  );
}

export async function effectiveStage(
  id: string,
  saved: Stage,
  tags: Attribution | null,
  createdAt: string,
): Promise<Stage> {
  if (saved !== "new") return saved;
  if (tags?.utm_campaign === "cto_release_qa") return "test";
  // Two QA receipts predate the stage column. Leave both original rows intact.
  if (createdAt.startsWith("2026-12-22")) {
    const bytes = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(id),
    );
    const digest = Array.from(new Uint8Array(bytes), (byte) =>
      byte.toString(16).padStart(2, "0"),
    ).join("");
    if (qaReceipts.has(digest)) return "test";
  }
  return saved;
}

function counts() {
  return { leads: 0, qualified: 0, proposals: 0, won: 0, lost: 0 };
}

export function summarizeLeads(rows: { stage: Stage; tagged: boolean }[]) {
  const all = counts(),
    paid = counts();
  let excluded = 0;
  for (const { stage, tagged } of rows) {
    if (stage === "test" || stage === "duplicate" || stage === "invalid") {
      excluded++;
      continue;
    }
    for (const group of tagged ? [all, paid] : [all]) {
      group.leads++;
      if (stage !== "new" && stage !== "lost") group.qualified++;
      if (stage === "proposal" || stage === "won" || stage === "lost_proposal")
        group.proposals++;
      if (stage === "won") group.won++;
      if (stage.startsWith("lost")) group.lost++;
    }
  }
  return { all, paid, excluded };
}

export type Costs = { spend_cents: number; other_cents: number | null };

export function acquisitionCosts(
  paid: ReturnType<typeof counts>,
  costs: Costs | null,
) {
  const ad = costs?.spend_cents;
  const other = costs?.other_cents;
  const divide = (cents: number | undefined, n: number) =>
    cents === undefined || n === 0 ? null : cents / (100 * n);
  return {
    lead: divide(ad, paid.leads),
    qualified: divide(ad, paid.qualified),
    signed: divide(ad, paid.won),
    full:
      ad === undefined || other == null ? null : divide(ad + other, paid.won),
  };
}

const eastern = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  hourCycle: "h23",
  hour: "2-digit",
  month: "2-digit",
  year: "numeric",
});
function easternPart(date: Date, part: string) {
  return eastern.formatToParts(date).find((p) => p.type === part)!.value;
}
export function currentMonth(today = new Date()) {
  return easternPart(today, "year") + "-" + easternPart(today, "month");
}
export function validMonth(value: unknown): value is string {
  return typeof value === "string" && /^20\d\d-(?:0[1-9]|1[0-2])$/.test(value);
}

// Match the Ads account's Eastern reporting month, including DST boundaries.
export function monthBounds(month: string) {
  if (!validMonth(month)) throw new Error("Invalid month");
  const [year, number] = month.split("-").map(Number);
  const boundary = (index: number) => {
    // 05:00 UTC is midnight or 1 am in New York, before any DST change
    // that morning. A noon reference can be an hour late on November 1.
    const early = new Date(Date.UTC(year, index, 1, 5));
    return new Date(
      +early - Number(easternPart(early, "hour")) * 3600000,
    ).toISOString();
  };
  return [boundary(number - 1), boundary(number)] as const;
}

function parseCents(raw: string | null) {
  if (!raw || !/^\d{1,9}(?:\.\d{1,2})?$/.test(raw)) return null;
  const [dollars, cents = ""] = raw.split(".");
  return Number(dollars) * 100 + Number(cents.padEnd(2, "0"));
}

export function parseOutcome(form: URLSearchParams) {
  if (new Set(form.keys()).size !== form.size) return null;
  const month = form.get("month");
  if (!validMonth(month)) return null;
  if (form.get("action") === "costs") {
    const spend = parseCents(form.get("spend"));
    const other = parseCents(form.get("other"));
    if (spend === null || (form.get("other") && other === null)) return null;
    return { action: "costs", month, spend, other } as const;
  }
  const id = form.get("id");
  const stage = form.get("stage"),
    previous = form.get("previous");
  const page = form.get("page") || "1";
  if (
    form.get("action") !== "stage" ||
    !isStage(stage) ||
    !isStage(previous) ||
    !id ||
    !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(id) ||
    !/^[1-9]\d{0,5}$/.test(page)
  )
    return null;
  return { action: "stage", month, id, stage, previous, page } as const;
}
