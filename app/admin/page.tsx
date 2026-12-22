import { Container } from "@/components/site";
import { chatGPTSignInPath } from "@/app/chatgpt-auth";
import { ownerAccess } from "@/lib/lead-owner";
import {
  currentMonth,
  validMonth,
  monthBounds,
  type Costs,
} from "@/lib/lead-outcomes";
import { Acquisition, OutcomeForm, classify, type Lead } from "./acquisition";
import {
  fractionalCtoInquiryKind,
  readStoredInquiryAttribution,
} from "@/lib/inquiries";
import { database } from "@/lib/site-data";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Private Site Inbox",
  robots: { index: false, follow: false },
};

const budgetFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

function InquiryCampaignDetails({ stored }: { stored: string | null }) {
  const attribution = readStoredInquiryAttribution(stored);
  if (!attribution) return null;
  return (
    <details className="mt-3 text-sm">
      <summary className="cursor-pointer font-semibold">
        Campaign attribution
      </summary>
      <dl className="mt-2 grid gap-2">
        {Object.entries(attribution).map(([key, value]) => (
          <div key={key}>
            <dt className="font-semibold">{key}</dt>
            <dd className="break-all">{value}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string; page?: string }>;
}) {
  const access = await ownerAccess();
  if (access === "anonymous")
    return (
      <main id="main-content">
        <Container className="py-20">
          <h1 className="text-3xl font-black">Private site inbox</h1>
          <p className="mt-5">
            Sign in with the site owner’s ChatGPT account to view inquiries and
            aggregate usage.
          </p>
          <a
            className="button mt-6"
            href={chatGPTSignInPath("/admin/")}
            target="_top"
          >
            Sign in with ChatGPT
          </a>
        </Container>
      </main>
    );
  if (access !== "owner")
    return (
      <main id="main-content">
        <Container className="py-20">
          <h1 className="text-3xl font-black">Owner access required</h1>
          <p className="mt-5">This account cannot view the inbox.</p>
        </Container>
      </main>
    );
  const data = await loadInbox(await searchParams).catch(() => null);
  if (!data) {
    return (
      <main id="main-content">
        <Container className="py-20">
          <h1 className="text-3xl font-black">Inbox temporarily unavailable</h1>
          <p className="mt-5">Please try again shortly.</p>
        </Container>
      </main>
    );
  }
  const { month, page, rows, costs, inbox, hasMore, counts } = data;
  return (
    <main id="main-content">
      <Container className="py-14">
        <p className="blog-kicker">OWNER WORKSPACE</p>
        <h1 className="mt-3 text-4xl font-black">
          Inquiries & site measurement
        </h1>
        <Acquisition month={month} rows={rows} costs={costs} />
        <h2 id="inbox" className="mt-12 text-2xl font-bold">
          Inquiry inbox
        </h2>
        <p className="mt-3 leading-7">
          All months, newest first. Mark one receipt per buyer as the lead and
          exclude duplicate inquiries. Qualify when the scope, hours, timing and
          budget fit. Mark won when the customer signs.
        </p>
        {inbox.length === 0 && <p className="mt-5">No inquiries yet.</p>}
        <div className="mt-6 grid gap-5">
          {inbox.map((i) => (
            <article
              key={i.id}
              id={`inquiry-${i.id}`}
              className="scroll-mt-24 rounded-lg border border-ink/20 p-6 wrap-anywhere target:border-orange target:ring-2 target:ring-orange"
            >
              <h3 className="text-xl font-bold">
                {i.name} · {i.kind || "Inquiry"}
              </h3>
              <p className="mt-2 text-sm">
                {i.created_at} · Reference {i.id}
              </p>
              <p className="mt-3">
                <a className="underline" href={`mailto:${i.email}`}>
                  {i.email}
                </a>{" "}
                · {i.organization}
              </p>
              <p className="mt-2 text-sm">
                Email notification: {i.notification_status}
              </p>
              {(i.event_date || i.audience) && (
                <p className="mt-2">
                  {[i.event_date, i.audience].filter(Boolean).join(" · ")}
                </p>
              )}
              {i.outcome && (
                <dl className="mt-4 flex flex-wrap gap-6">
                  <div>
                    <dt className="text-sm">Monthly budget</dt>
                    <dd className="font-semibold">
                      {i.monthly_budget_cents === null
                        ? "Unspecified"
                        : budgetFormat.format(i.monthly_budget_cents / 100)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm">Estimated hours per week</dt>
                    <dd className="font-semibold">
                      {i.weekly_hours ?? "Unspecified"}
                    </dd>
                  </div>
                </dl>
              )}
              <p className="mt-4 whitespace-pre-wrap leading-7">{i.message}</p>
              <InquiryCampaignDetails stored={i.attribution} />
              {i.outcome && (
                <OutcomeForm
                  lead={i}
                  {...i.outcome}
                  month={month}
                  page={page}
                />
              )}
            </article>
          ))}
        </div>
        {(page > 1 || hasMore) && (
          <nav aria-label="Inbox pages" className="mt-5 flex gap-6">
            {page > 1 && (
              <a
                className="underline"
                href={`/admin/?month=${month}&page=${page - 1}#inbox`}
              >
                Newer inquiries
              </a>
            )}
            {hasMore && (
              <a
                className="underline"
                href={`/admin/?month=${month}&page=${page + 1}#inbox`}
              >
                Older inquiries
              </a>
            )}
          </nav>
        )}
        <h2 className="mt-12 text-2xl font-bold">
          Anonymous daily interaction counts
        </h2>
        <p className="mt-3 leading-7">
          Counts cover the last 28 days and exclude visitors who opt out or send
          privacy signals. They may include repeated or automated activity.
        </p>
        <div className="table-scroll mt-5">
          <table>
            <thead>
              <tr>
                <th>UTC day</th>
                <th>Page</th>
                <th>Action</th>
                <th>Count</th>
              </tr>
            </thead>
            <tbody>
              {counts.results.map((r) => (
                <tr key={`${r.day}-${r.path}-${r.event}`}>
                  <td>{r.day}</td>
                  <td>{r.path}</td>
                  <td>{r.event}</td>
                  <td>{r.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-sm">
          Search Console impressions, query positions, and qualified-lead
          classification are separate from these counts.
        </p>
      </Container>
    </main>
  );
}

async function loadInbox(params: { month?: string; page?: string }) {
  const month = validMonth(params.month) ? params.month : currentMonth();
  const page =
    typeof params.page === "string" && /^[1-9]\d{0,5}$/.test(params.page)
      ? Number(params.page)
      : 1;
  const db = await database();
  const monthly = await db
    .prepare(
      "SELECT id, created_at, attribution, lead_stage FROM inquiries WHERE kind = ? AND created_at >= ? AND created_at < ?",
    )
    .bind(fractionalCtoInquiryKind, ...monthBounds(month))
    .all<Lead>();
  const rows = await Promise.all(monthly.results.map(classify));
  const costs = await db
    .prepare(
      "SELECT spend_cents, other_cents FROM cto_campaign_costs WHERE month = ?",
    )
    .bind(month)
    .first<Costs>();
  const inquiries = await db
    .prepare(
      `SELECT id,created_at,name,email,organization,kind,event_date,audience,message,
           monthly_budget_cents,weekly_hours,attribution,notification_status,lead_stage
         FROM inquiries ORDER BY created_at DESC, id DESC LIMIT 101 OFFSET ?`,
    )
    .bind((page - 1) * 100)
    .all<
      Lead & {
        name: string;
        email: string;
        organization: string;
        kind: string;
        event_date: string;
        audience: string;
        message: string;
        monthly_budget_cents: number | null;
        weekly_hours: number | null;
        notification_status: string;
      }
    >();
  const inbox = await Promise.all(
    inquiries.results.slice(0, 100).map(async (inquiry) => ({
      ...inquiry,
      outcome:
        inquiry.kind === fractionalCtoInquiryKind
          ? await classify(inquiry)
          : null,
    })),
  );
  const counts = await db
    .prepare(
      "SELECT day,path,event,count FROM daily_metrics WHERE day >= date('now','-28 days') ORDER BY day DESC,path,event LIMIT 1000",
    )
    .all<{ day: string; path: string; event: string; count: number }>();
  return {
    month,
    page,
    rows,
    costs,
    inbox,
    hasMore: inquiries.results.length > 100,
    counts,
  };
}
