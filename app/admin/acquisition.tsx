import {
  acquisitionCosts,
  campaignTagged,
  effectiveStage,
  stages,
  summarizeLeads,
  type Stage,
  type Costs,
} from "@/lib/lead-outcomes";
import { readStoredInquiryAttribution } from "@/lib/inquiries";

export type Lead = {
  id: string;
  created_at: string;
  attribution: string | null;
  lead_stage: Stage;
};

export async function classify(lead: Lead) {
  const tags = readStoredInquiryAttribution(lead.attribution);
  return {
    stage: await effectiveStage(
      lead.id,
      lead.lead_stage,
      tags,
      lead.created_at,
    ),
    tagged: campaignTagged(tags),
  };
}

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});
const submitStyle =
  "rounded-md bg-ink px-4 py-3 text-sm font-bold text-white hover:bg-teal cursor-pointer";
const titleStyle = "text-xs font-bold uppercase tracking-wider text-ink/75";

export function Acquisition({
  month,
  rows,
  costs,
}: {
  month: string;
  rows: Awaited<ReturnType<typeof classify>>[];
  costs: Costs | null;
}) {
  const { all, paid, excluded } = summarizeLeads(rows);
  const totals = acquisitionCosts(paid, costs);
  const cards = [
    ["Per inquiry", totals.lead],
    ["Per qualified lead", totals.qualified],
    ["Ad cost per customer", totals.signed],
    ["Full acquisition cost per customer", totals.full],
  ] as const;
  return (
    <section
      id="acquisition"
      className="mt-8 scroll-mt-24 rounded-xl border border-ink/15 bg-cream p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold">Fractional CTO pipeline</h2>
        <form
          action="/admin/#acquisition"
          method="get"
          className="flex flex-wrap items-end gap-3"
        >
          <label className="field-label">
            Inquiry month
            <input
              type="month"
              name="month"
              defaultValue={month}
              required
              pattern="20[0-9]{2}-(0[1-9]|1[0-2])"
              placeholder="YYYY-MM"
            />
          </label>
          <button className={submitStyle} type="submit">
            View month
          </button>
        </form>
      </div>
      <p className="mt-4 text-sm leading-6">
        Inquiries received in {month} using Eastern time. Qualified and proposal
        counts include later wins and losses. {excluded} excluded as tests,
        duplicates or invalid inquiries.
      </p>
      <div className="table-scroll mt-4">
        <table>
          <thead>
            <tr>
              <th scope="col">Source</th>
              <th scope="col">Inquiries</th>
              <th scope="col">Qualified</th>
              <th scope="col">Proposals</th>
              <th scope="col">Won</th>
              <th scope="col">Lost</th>
            </tr>
          </thead>
          <tbody>
            {[all, paid].map((row, i) => (
              <tr key={i}>
                <th scope="row">
                  {i === 0 ? "All CTO inquiries" : "Google Ads campaign tags"}
                </th>
                <td>{row.leads}</td>
                <td>{row.qualified}</td>
                <td>{row.proposals}</td>
                <td>{row.won}</td>
                <td>{row.lost}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h3 className="mt-6 text-lg font-bold">Google Ads acquisition costs</h3>
      <p className="mt-2 text-sm leading-6">
        Enter the monthly totals for this CTO campaign only. These estimates use
        tagged inquiries. Consent choices can limit attribution. Verify paid
        conversions in Google Ads.
      </p>
      <form
        method="post"
        action="/admin/outcome/"
        className="mt-4 flex flex-wrap items-end gap-4"
      >
        <input type="hidden" name="action" value="costs" />
        <input type="hidden" name="month" value={month} />
        <label className="field-label">
          Ad spend (USD)
          <input
            name="spend"
            type="number"
            step="0.01"
            min="0"
            max="999999999.99"
            required
            defaultValue={costs ? (costs.spend_cents / 100).toFixed(2) : ""}
          />
        </label>
        <label className="field-label">
          Other costs (USD, optional)
          <input
            name="other"
            type="number"
            step="0.01"
            min="0"
            max="999999999.99"
            defaultValue={
              costs?.other_cents == null
                ? ""
                : (costs.other_cents / 100).toFixed(2)
            }
          />
        </label>
        <button className={submitStyle} type="submit">
          Save costs
        </button>
      </form>
      <dl className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(([name, value]) => (
          <div className="rounded-md bg-white p-4" key={name}>
            <dt className={titleStyle}>{name}</dt>
            <dd className="mt-2 text-xl font-bold tabular-nums">
              {value === null ? "—" : usd.format(value)}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm leading-6">
        A dash means costs or outcomes are missing. Include sales time and fees
        under other costs for full acquisition cost. Enter zero if none.
      </p>
    </section>
  );
}

export function OutcomeForm({
  lead,
  stage,
  tagged,
  month,
  page,
}: {
  lead: Lead;
  stage: Stage;
  tagged: boolean;
  month: string;
  page: number;
}) {
  return (
    <form
      method="post"
      action="/admin/outcome/"
      className="mt-5 flex flex-wrap items-end gap-3 border-t border-ink/15 pt-4"
    >
      <input type="hidden" name="action" value="stage" />
      <input type="hidden" name="month" value={month} />
      <input type="hidden" name="page" value={page} />
      <input type="hidden" name="id" value={lead.id} />
      <input type="hidden" name="previous" value={lead.lead_stage} />
      <label className="grid gap-2 text-sm font-bold">
        Lead stage
        <select
          name="stage"
          defaultValue={stage}
          className="rounded-md border border-ink/30 bg-white px-3 py-3 font-normal"
        >
          {Object.entries(stages).map(([value, label]) => (
            <option value={value} key={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <button type="submit" className={submitStyle}>
        Save stage
      </button>
      {tagged && (
        <span className="self-center text-sm font-semibold">
          CTO campaign tags present
        </span>
      )}
    </form>
  );
}
