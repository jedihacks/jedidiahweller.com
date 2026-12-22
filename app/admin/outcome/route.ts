import { fractionalCtoInquiryKind, sameOrigin } from "@/lib/inquiries";
import { ownerAccess } from "@/lib/lead-owner";
import { parseOutcome } from "@/lib/lead-outcomes";
import { database } from "@/lib/site-data";

const headers = { "Cache-Control": "private, no-store" };
function reject(status: number) {
  return new Response(
    "Couldn’t save changes. Reload your inbox and try again.",
    { status, headers },
  );
}

export async function POST(request: Request) {
  if (!sameOrigin(request) || (await ownerAccess()) !== "owner")
    return reject(403);
  if (
    request.headers.get("content-type")?.split(";")[0] !==
    "application/x-www-form-urlencoded"
  )
    return reject(415);
  try {
    const reader = request.body?.getReader();
    if (!reader) return reject(400);
    const decoder = new TextDecoder();
    let body = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (body.length + value.length > 1024) {
        await reader.cancel();
        return reject(413);
      }
      body += decoder.decode(value);
    }
    const action = parseOutcome(new URLSearchParams(body));
    if (!action) return reject(400);
    const db = await database();
    const next = new URL("/admin/", request.url);
    next.searchParams.set("month", action.month);
    if (action.action === "costs") {
      await db
        .prepare(
          `INSERT INTO cto_campaign_costs (month, spend_cents, other_cents)
        VALUES (?, ?, ?) ON CONFLICT(month) DO UPDATE SET
        spend_cents = excluded.spend_cents, other_cents = excluded.other_cents`,
        )
        .bind(action.month, action.spend, action.other)
        .run();
      next.hash = "acquisition";
    } else {
      const updated = await db
        .prepare(
          "UPDATE inquiries SET lead_stage = ? WHERE id = ? AND kind = ? AND lead_stage = ? RETURNING id",
        )
        .bind(
          action.stage,
          action.id,
          fractionalCtoInquiryKind,
          action.previous,
        )
        .first();
      if (!updated) return reject(409);
      next.searchParams.set("page", action.page);
      next.hash = "inquiry-" + action.id;
    }
    return new Response(null, {
      status: 303,
      headers: { ...headers, Location: next.toString() },
    });
  } catch {
    return reject(503);
  }
}
