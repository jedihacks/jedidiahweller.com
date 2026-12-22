import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { Miniflare } from "miniflare";

// The identity headers below model the hosting dispatch layer in an isolated,
// local Worker. The local D1 instance has no access to the site's inbox.
const server = fileURLToPath(new URL("../dist/server/", import.meta.url));
const config = JSON.parse(await readFile(server + "wrangler.json", "utf8"));
const modules = {};
for (const path of await readdir(server, { recursive: true })) {
  if (path.endsWith(".js"))
    modules[path] = {
      type: "esm",
      contents: await readFile(server + path, "utf8"),
    };
}
const owner = "owner@example.test";
const site = new Miniflare({
  logRequests: false,
  workers: [
    {
      config: {
        name: "site",
        compatibilityDate: config.compatibility_date,
        compatibilityFlags: [...new Set(config.compatibility_flags)],
        manifest: { modulesRoot: server, mainModule: config.main, modules },
        env: {
          DB: { type: "d1", id: "local-cto-admin" },
          SITE_OWNER_EMAIL: { type: "text", value: owner },
        },
      },
    },
  ],
});
test.after(() => site.dispose());
const origin = "https://site.example.test";
const identity = {
  "oai-authenticated-user-id": "test-owner",
  "oai-authenticated-user-email": owner,
};
const month = "2027-01";
const inbox = (headers) =>
  site.dispatchFetch(origin + "/admin/?month=" + month, {
    headers: { accept: "text/html", ...headers },
    redirect: "manual",
  });
const save = (params, headers = {}) =>
  site.dispatchFetch(origin + "/admin/outcome/", {
    method: "POST",
    headers: { origin, ...identity, ...headers },
    redirect: "manual",
    body: new URLSearchParams(params),
  });

test("the private dashboard accepts changes from its owner only and isolates the CTO campaign", async () => {
  const db = await site.getD1Database("DB");
  const migrations = new URL("../drizzle/", import.meta.url);
  const migrate = async (file) => {
    const sql = await readFile(new URL(file, migrations), "utf8");
    for (const statement of sql.split("--> statement-breakpoint")) {
      if (statement.trim()) await db.prepare(statement.trim()).run();
    }
  };
  const files = (await readdir(migrations))
    .filter((f) => f.endsWith(".sql"))
    .sort();
  for (const file of files.filter((f) => f < "0005")) await migrate(file);
  const receipt = crypto.randomUUID();
  const unrelated = crypto.randomUUID();
  const create = (id, kind, tags) =>
    db
      .prepare(
        `INSERT INTO inquiries(id,created_at,name,email,organization,kind,event_date,audience,message,attribution)
     VALUES(?, '2027-01-14T08:00:00Z','Buyer','buyer@example.test','Example',?,'','','Synthetic inquiry',?)`,
      )
      .bind(id, kind, JSON.stringify(tags))
      .run();
  const tags = {
    utm_id: "24667229506",
    utm_campaign: "fractional_cto",
    utm_medium: "cpc",
    utm_source: "google",
  };
  await create(receipt, "Fractional CTO", tags);
  await create(unrelated, "Consulting", tags);
  for (const file of files.filter((f) => f >= "0005")) await migrate(file);
  await create(crypto.randomUUID(), "Fractional CTO", {
    utm_campaign: "cto_release_qa",
  });
  const stage = {
    month,
    action: "stage",
    id: receipt,
    stage: "won",
    previous: "new",
  };
  for (const headers of [
    { "oai-authenticated-user-id": "" },
    { "oai-authenticated-user-email": "other@example.test" },
  ]) {
    const html = await (await inbox(headers)).text();
    assert.doesNotMatch(html, /Synthetic inquiry|Fractional CTO pipeline/);
    assert.equal((await save(stage, headers)).status, 403);
  }
  assert.equal(
    (await save(stage, { origin: "https://other.example.test" })).status,
    403,
  );
  assert.equal((await save({ ...stage, id: unrelated })).status, 409);
  assert.equal((await save({ ...stage, stage: "invented" })).status, 400);
  const first = await inbox(identity);
  assert.match(first.headers.get("cache-control"), /no-store/);
  const html = await first.text();
  assert.match(html, /Fractional CTO pipeline/);
  assert.match(html, /Synthetic inquiry/);
  assert.match(html.replace(/<!-- -->/g, ""), /1 excluded/);
  const updated = await save(stage);
  assert.equal(updated.status, 303);
  assert.ok(updated.headers.get("location").endsWith("#inquiry-" + receipt));
  assert.equal((await save(stage)).status, 409);
  assert.equal(
    (await save({ month, action: "costs", spend: "58.40", other: "3.70" }))
      .status,
    303,
  );
  const result = await (await inbox(identity)).text();
  assert.ok(result.includes("$58.40") && result.includes("$62.10"));
  assert.equal(
    (await save({ month, action: "costs", spend: "25.00", other: "" })).status,
    303,
  );
  const adjusted = await (await inbox(identity)).text();
  assert.ok(adjusted.includes("$25.00") && !adjusted.includes("$62.10"));
});
