import assert from "node:assert/strict";
import test from "node:test";
import {
  acquisitionCosts,
  campaignTagged,
  currentMonth,
  effectiveStage,
  monthBounds,
  parseOutcome,
  summarizeLeads,
} from "../lib/lead-outcomes.ts";

const tags = {
  utm_source: "google",
  utm_medium: "cpc",
  utm_campaign: "fractional_cto",
  utm_id: "24667229506",
};

test("only this CTO campaign's complete tags enter its cost report", () => {
  assert.equal(campaignTagged(tags), true);
  assert.equal(campaignTagged(null), false);
  for (const key of Object.keys(tags)) {
    assert.equal(campaignTagged({ ...tags, [key]: "another" }), false);
    assert.equal(campaignTagged({ ...tags, [key]: undefined }), false);
  }
});

test("past and future QA markers exclude only new, matching test receipts", async () => {
  const id = crypto.randomUUID();
  const date = "2026-12-22T14:55:00Z";
  assert.equal(await effectiveStage(id, "new", tags, date), "new");
  const qa = { utm_campaign: "cto_release_qa" };
  assert.equal(await effectiveStage(id, "new", qa, date), "test");
  assert.equal(
    await effectiveStage(
      id,
      "new",
      { utm_campaign: "cto_release_qa_more" },
      date,
    ),
    "new",
  );
  assert.equal(await effectiveStage(id, "qualified", qa, date), "qualified");
});

test("sales outcomes retain milestones and exclude duplicates, invalid and test leads", () => {
  const sales = [
    "new",
    "qualified",
    "proposal",
    "won",
    "lost",
    "lost_qualified",
    "lost_proposal",
    "duplicate",
    "invalid",
    "test",
  ];
  const result = summarizeLeads([
    ...sales.map((stage) => ({ stage, tagged: true })),
    { stage: "won", tagged: false },
  ]);
  assert.equal(result.excluded, 3);
  assert.deepEqual(result.paid, {
    leads: 7,
    qualified: 5,
    proposals: 3,
    won: 1,
    lost: 3,
  });
  assert.deepEqual(result.all, {
    leads: 8,
    qualified: 6,
    proposals: 4,
    won: 2,
    lost: 3,
  });
  assert.deepEqual(
    acquisitionCosts(result.paid, { spend_cents: 70000, other_cents: 5050 }),
    {
      lead: 100,
      qualified: 140,
      signed: 700,
      full: 750.5,
    },
  );
});

test("unknown cost or absent outcome cannot produce a misleading $0 result", () => {
  const empty = summarizeLeads([]).paid;
  const unavailable = { lead: null, qualified: null, signed: null, full: null };
  assert.deepEqual(
    acquisitionCosts(empty, { spend_cents: 1000, other_cents: 0 }),
    unavailable,
  );
  const paid = summarizeLeads([{ stage: "won", tagged: true }]).paid;
  assert.deepEqual(acquisitionCosts(paid, null), unavailable);
  assert.deepEqual(
    acquisitionCosts(paid, { spend_cents: 0, other_cents: null }),
    {
      lead: 0,
      qualified: 0,
      signed: 0,
      full: null,
    },
  );
});

test("cohorts follow the Google Ads account’s Eastern time zone through DST and year-end", () => {
  assert.deepEqual(monthBounds("2026-11"), [
    "2026-11-01T04:00:00.000Z",
    "2026-12-01T05:00:00.000Z",
  ]);
  assert.equal(monthBounds("2026-10")[1], monthBounds("2026-11")[0]);
  assert.deepEqual(monthBounds("2027-03"), [
    "2027-03-01T05:00:00.000Z",
    "2027-04-01T04:00:00.000Z",
  ]);
  assert.deepEqual(monthBounds("2027-11"), [
    "2027-11-01T04:00:00.000Z",
    "2027-12-01T05:00:00.000Z",
  ]);
  assert.deepEqual(monthBounds("2026-12"), [
    "2026-12-01T05:00:00.000Z",
    "2027-01-01T05:00:00.000Z",
  ]);
  assert.equal(currentMonth(new Date("2027-01-01T04:59:59Z")), "2026-12");
  assert.equal(currentMonth(new Date("2027-01-01T05:00:00Z")), "2027-01");
});

test("owner forms preserve pennies, validate stages and reject duplicate fields", () => {
  const base = {
    action: "costs",
    month: "2027-01",
    spend: "100.05",
    other: "0.1",
  };
  const parse = (data) => parseOutcome(new URLSearchParams(data));
  assert.deepEqual(parse(base), { ...base, spend: 10005, other: 10 });
  assert.equal(parse({ ...base, other: "" }).other, null);
  for (const spend of [
    "-1",
    "30.001",
    "1e6",
    "",
    "hello",
    "Infinity",
    "1000000000",
  ]) {
    assert.equal(parse({ ...base, spend }), null);
  }
  for (const month of [
    "2027-13",
    "2027-00",
    "2027-01-02",
    "2027-1",
    "//example.org",
  ]) {
    assert.equal(parse({ ...base, month }), null);
  }
  const update = {
    action: "stage",
    month: "2027-03",
    page: "3",
    id: crypto.randomUUID(),
    previous: "new",
    stage: "qualified",
  };
  assert.deepEqual(parse(update), update);
  for (const invalid of [
    { stage: "toString" },
    { stage: "__proto__" },
    { stage: "approved" },
    { previous: "" },
    { id: "any" },
    { page: "-1" },
  ]) {
    assert.equal(parse({ ...update, ...invalid }), null);
  }
  const duplicate = new URLSearchParams(update);
  duplicate.append("stage", "won");
  assert.equal(parseOutcome(duplicate), null);
});
