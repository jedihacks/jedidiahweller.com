import { Container } from "@/components/site";
import { getChatGPTUser, chatGPTSignInPath } from "@/app/chatgpt-auth";
import { readStoredInquiryAttribution } from "@/lib/inquiries";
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

export default async function AdminPage() {
  const user = await getChatGPTUser();
  if (!user)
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
  const owner = process.env.SITE_OWNER_EMAIL;
  if (!owner || user.email.toLowerCase() !== owner.toLowerCase())
    return (
      <main id="main-content">
        <Container className="py-20">
          <h1 className="text-3xl font-black">Owner access required</h1>
          <p className="mt-5">This account cannot view the inbox.</p>
        </Container>
      </main>
    );
  try {
    const db = await database();
    const inquiries = await db
      .prepare(
        `SELECT id,created_at,name,email,organization,kind,event_date,audience,message,
           monthly_budget_cents,weekly_hours,attribution,notification_status
         FROM inquiries ORDER BY created_at DESC LIMIT 100`,
      )
      .all<{
        id: string;
        created_at: string;
        name: string;
        email: string;
        organization: string;
        kind: string;
        event_date: string;
        audience: string;
        message: string;
        monthly_budget_cents: number | null;
        weekly_hours: number | null;
        attribution: string | null;
        notification_status: string;
      }>();
    const counts = await db
      .prepare(
        "SELECT day,path,event,count FROM daily_metrics WHERE day >= date('now','-28 days') ORDER BY day DESC,path,event LIMIT 1000",
      )
      .all<{ day: string; path: string; event: string; count: number }>();
    return (
      <main id="main-content">
        <Container className="py-14">
          <p className="blog-kicker">OWNER WORKSPACE</p>
          <h1 className="mt-3 text-4xl font-black">
            Inquiries & site measurement
          </h1>
          <p className="mt-4 leading-7">
            Latest 100 inquiries. Reply from your email application. Aggregate
            usage covers the last 28 days and excludes visitors who opt out or
            send browser privacy signals; counters may include repeated or
            automated interactions.
          </p>
          <h2 className="mt-12 text-2xl font-bold">Inquiry inbox</h2>
          {inquiries.results.length === 0 && (
            <p className="mt-5">No inquiries yet.</p>
          )}
          <div className="mt-6 grid gap-5">
            {inquiries.results.map((i) => (
              <article
                key={i.id}
                id={`inquiry-${i.id}`}
                className="rounded-lg border border-ink/20 p-6 target:border-orange target:ring-2 target:ring-orange"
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
                {i.monthly_budget_cents !== null && (
                  <p className="mt-2">
                    Monthly budget {budgetFormat.format(i.monthly_budget_cents / 100)}
                  </p>
                )}
                {i.weekly_hours !== null && (
                  <p className="mt-2">
                    Estimated hours per week {i.weekly_hours}
                  </p>
                )}
                <p className="mt-4 whitespace-pre-wrap leading-7">
                  {i.message}
                </p>
                <InquiryCampaignDetails stored={i.attribution} />
              </article>
            ))}
          </div>
          <h2 className="mt-12 text-2xl font-bold">
            Anonymous daily interaction counts
          </h2>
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
  } catch {
    return (
      <main id="main-content">
        <Container className="py-20">
          <h1 className="text-3xl font-black">Inbox temporarily unavailable</h1>
          <p className="mt-5">Please try again shortly.</p>
        </Container>
      </main>
    );
  }
}
