import { database } from "@/lib/site-data";
import { parseInquiry, sameOrigin } from "@/lib/inquiries";
export async function POST(request: Request) {
  const reply = (body: unknown, status: number) =>
    Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
  if (!sameOrigin(request))
    return reply({ error: "Please submit the form from this website." }, 403);
  if (!request.headers.get("content-type")?.includes("application/json"))
    return reply({ error: "Unsupported request format." }, 415);
  // Bound the body before parsing; never log inquiry content.
  const reader = request.body?.getReader();
  if (!reader) return reply({ error: "Please complete the form." }, 400);
  let size = 0;
  const chunks: Uint8Array[] = [];
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 24000) {
      await reader.cancel();
      return reply({ error: "Your message is too long." }, 413);
    }
    chunks.push(value);
  }
  let inquiry;
  try {
    const body = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
      body.set(chunk, offset);
      offset += chunk.length;
    }
    const allowAttribution =
      request.headers.get("Sec-GPC") !== "1" &&
      request.headers.get("DNT") !== "1";
    inquiry = parseInquiry(
      JSON.parse(new TextDecoder().decode(body)),
      allowAttribution,
    );
  } catch (error) {
    return reply(
      {
        error:
          error instanceof Error && !(error instanceof SyntaxError)
            ? error.message
            : "Please check the form.",
      },
      400,
    );
  }
  if (inquiry.website)
    return reply(
      {
        error:
          "Unable to accept this inquiry. Please try again later.",
      },
      400,
    );
  try {
    const db = await database();
    const ip = request.headers.get("cf-connecting-ip");
    if (!ip)
      return reply(
        {
          error:
            "Unable to verify this request. Please try again later.",
        },
        503,
      );
    const hour = Math.floor(Date.now() / 3600000);
    const digest = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(`${hour}:${ip}`),
    );
    const key = Array.from(new Uint8Array(digest), (v) =>
      v.toString(16).padStart(2, "0"),
    ).join("");
    const now = Math.floor(Date.now() / 1000);
    const rate = await db
      .prepare(
        "INSERT INTO request_limits (key,count,expires) VALUES (?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1 RETURNING count",
      )
      .bind(key, now + 7200)
      .first<{ count: number }>();
    if (!rate || rate.count > 5)
      return reply(
        {
          error:
            "Too many inquiries. Please try later.",
        },
        429,
      );
    const id = crypto.randomUUID();
    await db.batch([
      db
        .prepare(
          `INSERT INTO inquiries (
            id,created_at,name,email,organization,kind,event_date,audience,message,
            monthly_budget_cents,weekly_hours,attribution,notification_status
          ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,'queued')`,
        )
        .bind(
          id,
          new Date().toISOString(),
          inquiry.name,
          inquiry.email,
          inquiry.organization,
          inquiry.kind,
          inquiry.eventDate,
          inquiry.audience,
          inquiry.message,
          inquiry.monthlyBudgetCents,
          inquiry.weeklyHours,
          inquiry.attribution ? JSON.stringify(inquiry.attribution) : null,
        ),
      db.prepare("DELETE FROM request_limits WHERE expires < ?").bind(now),
    ]);
    // The saved row is also the queue entry. A mail outage never loses the message.
    return reply(
      {
        id,
        message:
          "Your inquiry has been received. Keep this reference for your records.",
      },
      201,
    );
  } catch {
    return reply(
      {
        error:
          "We could not save your inquiry. Your message has not been sent. Please try again.",
      },
      503,
    );
  }
}
