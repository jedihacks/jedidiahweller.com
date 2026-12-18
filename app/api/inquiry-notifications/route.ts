import { authorizedNotifier } from "@/lib/notification-auth";
import { database } from "@/lib/site-data";

export async function POST(request: Request) {
  const headers = { "Cache-Control": "private, no-store" };
  const { env } = await import("cloudflare:workers");
  const { INQUIRY_KEY_SHA256 } = env as Env & { INQUIRY_KEY_SHA256?: string };
  if (
    !(await authorizedNotifier(
      request.headers.get("x-inquiry-key"),
      INQUIRY_KEY_SHA256,
    ))
  )
    return new Response(null, { status: 403, headers });

  const ack = request.headers.get("x-inquiry-ack");
  if (
    ack !== null &&
    !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(ack)
  )
    return new Response(null, { status: 400, headers });
  try {
    const db = await database();
    if (ack) {
      // Repeating this after a lost response is safe.
      await db
        .prepare(
          "UPDATE inquiries SET notification_status='sent' WHERE id=? AND notification_status='queued'",
        )
        .bind(ack)
        .run();
      return new Response(null, { status: 204, headers });
    }
    // Only the authenticated mailer may read pending submissions.
    const { results } = await db
      .prepare(
        `SELECT id, created_at, kind, name, email, organization, event_date, audience, message
         FROM inquiries WHERE notification_status='queued'
         ORDER BY created_at, id LIMIT 10`,
      )
      .all();
    return Response.json(results, { headers });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
