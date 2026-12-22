import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import test from "node:test";
import { createHash, randomBytes } from "node:crypto";
const scriptKey = randomBytes(32).toString("hex");

import { Miniflare } from "miniflare";
import { fileURLToPath } from "node:url";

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
const app = new Miniflare({
  logRequests: false,
  workers: [
    {
      config: {
        name: "site",
        compatibilityDate: config.compatibility_date,
        compatibilityFlags: [...new Set(config.compatibility_flags)],
        manifest: { modulesRoot: server, mainModule: config.main, modules },
        env: {
          DB: { type: "d1", id: "local-test" },
          INQUIRY_KEY_SHA256: {
            type: "text",
            value: createHash("sha256").update(scriptKey).digest("hex"),
          },
        },
      },
    },
  ],
});
test.after(() => app.dispose());

function render(path) {
  return app.dispatchFetch(new URL(path, "https://jedidiahweller.com").href, {
    headers: { accept: "text/html" },
    redirect: "manual",
  });
}

const pages = [
  ["/", "Jedidiah Weller | Fractional CTO &amp; AI Consultant | Philadelphia"],
  [
    "/speaking/",
    "AI, Product &amp; Entrepreneurship Speaker | Jedidiah Weller",
  ],
  ["/about/", "About Jedidiah Weller"],
  ["/ventures/", "Ventures — OpenForge, Startup Wars, and Summon Worlds"],
  ["/ventures/summon-worlds/", "Summon Worlds Case Study | Jedidiah Weller"],
  ["/contact/", "Contact Jedidiah Weller | Fractional CTO"],
  ["/blog/", "Insights — AI, Product &amp; Engineering | Jedidiah Weller"],
  [
    "/blog/ai-llm-cost-comparison/",
    "LLM Cost Calculator: API vs Local AI &amp; GPU Hosting | Jedi Weller",
  ],
  ["/measurement/", "Measurement &amp; Privacy Preferences | Jedidiah Weller"],
  ["/privacy/", "Privacy — Jedidiah Weller"],
];

test("the homepage highlights client results and keeps learner counts in the case study", async () => {
  const home = await (await render("/")).text();
  const impact = home.match(/<section class="impact"[\s\S]*?<\/section>/)?.[0];
  assert.match(impact, /Weekly bookings at Schedulicity<\/dt><dd>2<span>×/);
  assert.match(home, /Course setup, billing and publishing in one workflow/);
  assert.doesNotMatch(home, /12,000\+? learners|Learners on Startup Wars/i);
  const study = await (await render("/ventures/startup-wars/")).text();
  assert.match(study, /12,000\+ learners/);
});

test("canonical pages render one H1 with canonical metadata", async () => {
  for (const [path, title] of pages) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.equal(
      [...html.matchAll(/<h1\b/gi)].length,
      1,
      `${path} needs one H1`,
    );
    assert.match(
      html,
      new RegExp(
        `<title>${title.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&")}<\\/title>`,
        "i",
      ),
    );
    assert.match(
      html,
      new RegExp(
        `rel="canonical" href="https://jedidiahweller\\.com${path}"`,
        "i",
      ),
    );
    assert.match(html, /application\/ld\+json/i);
  }
});

test("the profile, byline and sharing cards use the local headshot", async () => {
  const article = "/blog/ai-llm-cost-comparison/";
  for (const path of ["/", "/about/", "/fractional-cto/", article]) {
    const html = await (await render(path)).text();
    const portrait = path === article ? "jedi-avatar" : "jedi-headshot";
    assert.match(
      html,
      new RegExp('<img[^>]+src="/media/' + portrait + '\\.webp"'),
    );
    assert.match(
      html,
      /"image":"https:\/\/jedidiahweller\.com\/media\/jedi-headshot\.webp"/,
    );
    for (const tag of ["og:image", "twitter:image"]) {
      assert.ok(
        html.includes(
          `"${tag}" content="https://jedidiahweller.com/media/og-weller-headshot.webp"`,
        ),
        path,
      );
    }
    assert.doesNotMatch(html, /jedi-hero\.webp|media\.licdn\.com/);
  }
});

test("client logos use the short heading on both pages", async () => {
  for (const path of ["/", "/fractional-cto/"]) {
    const html = await (await render(path)).text();
    assert.match(html, /<h2>Companies I’ve worked with<\/h2>/);
    assert.equal([...html.matchAll(/<img[^>]+src="\/media\/logo-/g)].length, 6);
  }
});

test("www preserves campaign query parameters when redirecting to the apex", async () => {
  const path = "/fractional-cto/?utm_source=google&utm_medium=cpc&utm_campaign=fractional_cto&utm_id=24667229506&gclid=test_%2D_id";
  const response = await render("https://www.jedidiahweller.com" + path);
  assert.equal(response.status, 308);
  assert.equal(response.headers.get("location"), "https://jedidiahweller.com" + path);
});

test("CSP permits the Google Ads request and image fallback without opening all origins", async () => {
  const response = await render("/fractional-cto/");
  const policy = response.headers.get("content-security-policy") || "";
  for (const directive of ["connect-src", "img-src"]) {
    const rule = policy.split(";").map(v => v.trim()).find(v => v.startsWith(directive + " "));
    for (const required of [
      "https://pagead2.googlesyndication.com",
      "https://www.google.com",
      "https://*.google-analytics.com",
      "https://analytics.google.com",
      "https://*.analytics.google.com",
    ]) assert.ok(rule?.split(" ").includes(required), required);
    assert.doesNotMatch(rule, / (?:https:|\*)(?: |$)/);
  }
  assert.match(policy, /frame-ancestors 'self'/);
});

test("unknown pages are a real noindex 404 and legacy profile redirects", async () => {
  const missing = await render("/not-a-real-page/");
  assert.equal(missing.status, 404);
  assert.match(await missing.text(), /This page is not available/i);
  const redirected = await render("/profile/jedi/");
  assert.ok([301, 308].includes(redirected.status));
  assert.match(redirected.headers.get("location") || "", /\/about\/$/);
});

test("public pages do not eagerly embed YouTube or publish incomplete VideoObject schema", async () => {
  const html = await (await render("/")).text();
  assert.doesNotMatch(html, /youtube(?:-nocookie)?\.com\/embed/i);
  assert.doesNotMatch(html, /"@type":"VideoObject"/i);
  assert.match(html, /Play talk/i);
  assert.match(html, /Fractional CTO/i);
  assert.match(html, /Explore My Work/);
  assert.doesNotMatch(html, /broken bones/i);
});

test("robots, sitemap, and optimized local media are production ready", async () => {
  const robots = await render("/robots.txt");
  assert.equal(robots.status, 200);
  assert.match(
    await robots.text(),
    /Sitemap: https:\/\/jedidiahweller\.com\/sitemap\.xml/i,
  );

  const sitemap = await render("/sitemap.xml");
  assert.equal(sitemap.status, 200);
  const sitemapXml = await sitemap.text();
  for (const [path] of pages) {
    assert.match(sitemapXml, new RegExp(`https://jedidiahweller\\.com${path}`));
  }

  const media = await readdir(new URL("../public/media/", import.meta.url));
  const rasterMedia = media.filter((file) =>
    /\.(?:avif|gif|jpe?g|png|webp)$/i.test(file),
  );
  assert.ok(rasterMedia.length > 0);
  assert.deepEqual(
    rasterMedia.filter((file) => !file.endsWith(".webp")),
    [],
  );
});

test("AI essay renders indexable content, formulas, canonical sharing, and author schema", async () => {
  const html = await (
    await render("/blog/ai-llm-cost-comparison/?costs=invalid")
  ).text();
  assert.match(html, /id="calculator"/);
  assert.match(html, /id="methodology"/);
  assert.match(html, /BlogPosting/);
  assert.match(html, /BreadcrumbList/);
  assert.match(html, /204,000/);
  assert.match(html, /360,000/);
  assert.match(
    html,
    /rel="canonical" href="https:\/\/jedidiahweller\.com\/blog\/ai-llm-cost-comparison\/"/,
  );
  assert.match(html, /lambda.ai\/pricing/);
  assert.match(html, /Copy scenario link/);
});

test("inquiry and owner inbox expose honest receipt and protected access", async () => {
  const contact = await (await render("/contact/")).text();
  assert.match(contact, /Send CTO inquiry/);
  assert.doesNotMatch(contact, /Prepare inquiry email/);
  const admin = await (await render("/admin/")).text();
  assert.match(admin, /Sign in with ChatGPT/);
  assert.match(admin, /noindex/);
  assert.doesNotMatch(admin, /Latest 100 inquiries/);
});
test("follow-up field notes render unique canonical pages and honest methodology", async () => {
  for (const slug of [
    "reduce-llm-inference-costs",
    "cost-per-successful-ai-task",
    "local-llm-benchmark-method",
  ]) {
    const path = `/blog/${slug}/`;
    const response = await render(path);
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.match(
      html,
      new RegExp(`href="https://jedidiahweller\\.com${path}"`),
    );
    assert.match(html, /BlogPosting/);
    assert.equal([...html.matchAll(/<h1\b/gi)].length, 1);
  }
  const benchmark = await (
    await render("/blog/local-llm-benchmark-method/")
  ).text();
  assert.match(benchmark, /not a report of measured hardware results/);
});

test("public routes, downloads and client code keep owner addresses private", async () => {
  const sitemap = await (await render("/sitemap.xml")).text();
  const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (m) => new URL(m[1]).pathname,
  );
  const unique = new Set(locations);
  assert.equal(locations.length, unique.size);
  assert.ok(locations.length >= 32);
  assert.ok(!unique.has("/admin/"));
  const links = [];
  const pages = new Map();
  const forbidden =
    /mailto:|[\w.+-]+@(?:openforge\.io|jedidiahweller\.com)|software guru/i;
  for (const path of locations) {
    const res = await render(path);
    assert.equal(res.status, 200, path);
    const html = await res.text();
    pages.set(path, html);
    assert.equal([...html.matchAll(/<h1\b/g)].length, 1, path);
    assert.ok(
      html.includes(
        'rel="canonical" href="https://jedidiahweller.com' + path + '"',
      ),
      path,
    );
    assert.ok(!forbidden.test(html), path);
    assert.doesNotMatch(html, /Jedidiah “Jedi” Weller/);
    assert.ok(!html.includes(scriptKey));
    if (path === "/") {
      assert.match(html, /class="eyebrow">Jedidiah Weller</);
      assert.match(html, /Hey, I’m Jedi/);
    }
    assert.ok(
      html.includes("https://www.linkedin.com/in/jedidiahweller/"),
      path,
    );
    assert.equal(
      /href="https:\/\/calendar\.app\.google\//.test(html),
      !["/", "/fractional-cto/", "/contact/"].includes(path),
      path,
    );
    for (const entry of html.matchAll(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
    ))
      JSON.parse(entry[1]);
    for (const link of html.matchAll(/<a\b[^>]*href="([^"]+)"/g)) {
      const dest = new URL(link[1], "https://jedidiahweller.com" + path);
      if (dest.hostname === "jedidiahweller.com") links.push([path, dest]);
    }
  }
  for (const [path, { pathname, hash }] of links) {
    if (pathname.startsWith("/downloads/")) continue;
    assert.ok(pages.has(pathname), path + " links to " + pathname);
    if (hash)
      assert.ok(
        pages.get(pathname).includes('id="' + hash.slice(1) + '"'),
        path + " links to " + pathname + hash,
      );
  }
  for (const file of await readdir(
    new URL("../dist/client/", import.meta.url),
    { recursive: true },
  )) {
    if (!/\.(js|mjs|html|pdf|txt|md|json)$/i.test(file)) continue;
    const data = await readFile(
      new URL("../dist/client/" + file, import.meta.url),
      "utf8",
    );
    assert.ok(!forbidden.test(data), file);
  }
  for (const file of ["speaker-kit", "resume"]) {
    const pdf = await readFile(
      new URL(
        "../public/downloads/jedidiah-weller-" + file + ".pdf",
        import.meta.url,
      ),
      "latin1",
    );
    assert.match(pdf, /linkedin\.com\/in\/jedidiahweller/);
    assert.doesNotMatch(pdf, /mailto:|@openforge\.io/i);
  }
});

test("homepage calls to action go straight to the CTO form on contact", async () => {
  const home = await (await render("/")).text();
  const buttons = [...home.matchAll(/<a\b[^>]*>Work With Me<\/a>/g)];
  assert.equal(buttons.length, 3);
  for (const [link] of buttons) assert.match(link, /href="\/contact\/"/);
  const contact = await (await render("/contact/")).text();
  const form = contact.match(/<form\b[\s\S]*?<\/form>/)?.[0];
  assert.ok(form);
  assert.match(form, /data-cto-inquiry="true"/);
  assert.match(form, /<input\b(?=[^>]*checked)(?=[^>]*value="Fractional CTO")/);
  assert.match(form, /What would you like to accomplish\?/);
  assert.equal([...form.matchAll(/Not sure yet/g)].length, 2);
  for (const field of ["name", "email", "organization", "message", "monthlyBudget", "weeklyHours"]) {
    assert.match(form, new RegExp(`<(?:input|textarea)\\b(?=[^>]*name="${field}")(?=[^>]*required)`));
  }
  for (const topic of ["general", "hire", "speaking"]) {
    const other = await (await render("/contact/?topic=" + topic)).text();
    assert.match(other, /Send inquiry/);
    assert.doesNotMatch(other, /data-cto-inquiry=|name="(?:monthlyBudget|weeklyHours)"/);
  }
});

test("contact paths, service schemas, and inquiry errors", async () => {
  const hire = await (await render("/contact/")).text();
  for (const label of [
    "Fractional CTO",
    "Consulting",
    "Speaking",
    "Other",
    "Download my résumé",
    "Go Fractional",
  ])
    assert.ok(hire.includes(label), label);
  assert.ok(!hire.includes('name="eventDate"'));
  assert.ok(
    (await (await render("/contact/?topic=speaking")).text()).includes(
      'name="eventDate"',
    ),
  );
  for (const path of [
    "/fractional-cto/",
    "/ai-automation/",
    "/technical-due-diligence/",
    "/product-strategy/",
  ])
    assert.ok(
      (await (await render(path)).text()).includes('"@type":"Service"'),
      path,
    );

  const response = await app.dispatchFetch(
    "https://jedidiahweller.com/api/inquiry/",
    {
      method: "POST",
      headers: {
        origin: "https://jedidiahweller.com",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: "Guest",
        email: "test@example.com",
        message: "Hello",
        kind: "Consulting",
        website: "honeypot",
      }),
    },
  );
  assert.equal(response.status, 400);
  assert.doesNotMatch(await response.text(), /@|mailto/i);
});

test("the fractional CTO hero pairs a short introduction with the homepage portrait and inquiry link", async () => {
  const html = await (await render("/fractional-cto/")).text();
  const hero = html.match(/<section class="hero dark">([\s\S]*?)<\/section>/)?.[1];
  assert.ok(hero);
  assert.match(hero, /<h1>Fractional <span>CTO\.<\/span><\/h1>/);
  assert.match(hero, /<img[^>]+src="\/media\/jedi-headshot\.webp"/);
  assert.match(hero, /href="#cto-inquiry">Request a CTO Call<\/a>/);
  const intro = hero.match(/<p class="hero-deck">([^<]+)<\/p>/)?.[1];
  assert.ok(intro && intro.trim().split(/\s+/).length <= 18);
  assert.match(html, /Chris Betz/);
  assert.match(html, /\$5,000 a month/);
  assert.equal([...html.matchAll(/id="cto-inquiry"/g)].length, 1);
  assert.match(html, /href="(?:\/fractional-cto\/)?#cto-inquiry"/);
  const form = html.match(/<form\b[\s\S]*?<\/form>/)?.[0];
  assert.ok(form);
  for (const name of ["name", "email", "organization", "message", "monthlyBudget", "weeklyHours"]) {
    const field = form.match(new RegExp(`<(?:input|textarea)\\b[^>]*name="${name}"[^>]*>`));
    assert.match(field?.[0] ?? "", /\brequired\b/, name);
  }
  assert.match(form, /Estimated hours per week/);
  const budgetField = form.match(/<input\b[^>]*\bname="monthlyBudget"[^>]*>/);
  assert.match(budgetField?.[0] ?? "", /\bmin="0\.01"/);
  const hoursField = form.match(/<input\b[^>]*\bname="weeklyHours"[^>]*>/);
  assert.match(hoursField?.[0] ?? "", /\bstep="0\.5"/);
  for (const name of ["weeklyHours", "monthlyBudget"]) {
    const option = form.match(new RegExp(`<input\\b(?=[^>]*type="checkbox")[^>]*name="${name}"[^>]*>`));
    assert.match(option?.[0] ?? "", /\bvalue="unsure"/);
  }
  assert.equal([...form.matchAll(/Not sure yet/g)].length, 2);
  assert.doesNotMatch(form, /type="radio"/);
});

let initializedDb;
async function testDatabase() {
  if (initializedDb) return initializedDb;
  const db = await app.getD1Database("DB");
  const migrations = new URL("../drizzle/", import.meta.url);
  for (const file of (await readdir(migrations))
    .filter((f) => f.endsWith(".sql"))
    .sort()) {
    const sql = await readFile(new URL(file, migrations), "utf8");
    for (const statement of sql.split("--> statement-breakpoint")) {
      if (statement.trim()) await db.prepare(statement.trim()).run();
    }
  }
  initializedDb = db;
  return db;
}

test("privacy headers suppress metric writes even if browser scripts send an event", async () => {
  const db = await testDatabase();
  const post = (headers) =>
    app.dispatchFetch("https://jedidiahweller.com/api/metrics/", {
      method: "POST",
      headers: { origin: "https://jedidiahweller.com", "Content-Type": "application/json", ...headers },
      body: JSON.stringify({ event: "cto_form_start", path: "/fractional-cto/" }),
    });
  const total = async () => (await db
    .prepare("SELECT COALESCE(SUM(count), 0) AS n FROM daily_metrics WHERE event='cto_form_start'")
    .first()).n;
  for (const headers of [{ "Sec-GPC": "1" }, { DNT: "1" }]) {
    const response = await post(headers);
    assert.equal(response.status, 204);
    assert.match(response.headers.get("cache-control"), /no-store/);
  }
  assert.equal(await total(), 0);
  assert.equal((await post({})).status, 204);
  assert.equal(await total(), 1);
});

test("each contact path reaches a private inbox and repeated submissions are rate limited", async () => {
  const db = await testDatabase();
  const send = (kind) =>
    app.dispatchFetch("https://jedidiahweller.com/api/inquiry/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        origin: "https://jedidiahweller.com",
        "cf-connecting-ip": "192.0.2.20",
      },
      body: JSON.stringify({
        name: "Local visitor",
        email: "guest+site@example.com",
        organization: "Event group",
        message: "A test message\nwith a second line",
        kind,
        ...(kind === "Speaking engagement"
          ? { eventDate: "2027-02-05", audience: "Developers" }
          : {}),
      }),
    });
  for (const kind of ["Consulting", "Speaking engagement", "Collaboration"]) {
    const response = await send(kind);
    const result = await response.json();
    assert.equal(response.status, 201, JSON.stringify(result));
    assert.deepEqual(Object.keys(result).sort(), ["id", "message"]);
    const row = await db
      .prepare(
        "SELECT kind,event_date,notification_status FROM inquiries WHERE id=?",
      )
      .bind(result.id)
      .first();
    assert.equal(row.kind, kind);
    assert.equal(
      row.event_date,
      kind === "Speaking engagement" ? "2027-02-05" : "",
    );
    assert.equal(row.notification_status, "queued");
  }
  for (const status of [201, 201, 429])
    assert.equal((await send("Consulting")).status, status);
  assert.equal(
    (await db.prepare("SELECT count(*) AS n FROM inquiries").first()).n,
    5,
  );

  const queue = (key, ack) =>
    app.dispatchFetch("https://jedidiahweller.com/api/inquiry-notifications/", {
      method: "POST",
      headers: {
        ...(key && { "x-inquiry-key": key }),
        ...(ack && { "x-inquiry-ack": ack }),
      },
    });
  for (const key of [undefined, "0".repeat(64)]) {
    const rejected = await queue(key);
    assert.equal(rejected.status, 403);
    assert.equal(await rejected.text(), "");
    assert.match(rejected.headers.get("cache-control"), /no-store/);
  }
  const result = await queue(scriptKey);
  assert.equal(result.status, 200);
  assert.match(result.headers.get("cache-control"), /no-store/);
  const alerts = await result.json();
  assert.equal(alerts.length, 5);
  for (const alert of alerts) {
    assert.deepEqual(Object.keys(alert).sort(), [
      "audience",
      "created_at",
      "email",
      "event_date",
      "id",
      "kind",
      "message",
      "name",
      "organization",
    ]);
    assert.equal(alert.email, "guest+site@example.com");
    assert.equal(alert.name, "Local visitor");
    assert.equal(alert.message, "A test message\nwith a second line");
    assert.equal(alert.organization, "Event group");
    assert.equal(
      alert.event_date,
      alert.kind === "Speaking engagement" ? "2027-02-05" : "",
    );
    assert.equal(
      alert.audience,
      alert.kind === "Speaking engagement" ? "Developers" : "",
    );
  }
  const plan = await db
    .prepare(
      "EXPLAIN QUERY PLAN SELECT id,created_at,kind,name,email,organization,event_date,audience,message FROM inquiries WHERE notification_status='queued' ORDER BY created_at,id LIMIT 10",
    )
    .all();
  assert.match(JSON.stringify(plan.results), /inquiries_notification_queue/);
  assert.equal((await queue(scriptKey, "invalid")).status, 400);
  assert.equal((await queue(null, alerts[0].id)).status, 403);
  assert.deepEqual(await (await queue(scriptKey)).json(), alerts);
  for (let i = 0; i < 2; i++)
    assert.equal((await queue(scriptKey, alerts[0].id)).status, 204);
  assert.deepEqual(await (await queue(scriptKey)).json(), alerts.slice(1));

  const ctoAttribution = { utm_campaign: "fractional_cto", gclid: "test-click" };
  for (const [privacyEnabled, unsure] of [[false, false], [true, false], [false, true]]) {
    const response = await app.dispatchFetch(
      "https://jedidiahweller.com/api/inquiry/",
      {
        method: "POST",
        headers: {
          origin: "https://jedidiahweller.com",
          "Content-Type": "application/json",
          "cf-connecting-ip": "192.0.2.21",
          ...(privacyEnabled && { "Sec-GPC": "1" }),
        },
        body: JSON.stringify({
          kind: "Fractional CTO",
          name: "Test visitor",
          email: "guest@example.com",
          organization: "Example Company",
          monthlyBudget: unsure ? "unsure" : "5500.25",
          weeklyHours: unsure ? "unsure" : "12.5",
          message: "Plan the next product release.",
          attribution: ctoAttribution,
        }),
      },
    );
    const result = await response.json();
    assert.equal(response.status, 201, JSON.stringify(result));
    assert.deepEqual(Object.keys(result).sort(), ["id", "message"]);
    const row = await db
      .prepare("SELECT monthly_budget_cents,weekly_hours,attribution,message FROM inquiries WHERE id=?")
      .bind(result.id)
      .first();
    assert.equal(row.monthly_budget_cents, unsure ? null : 550025);
    assert.equal(row.weekly_hours, unsure ? null : 12.5);
    assert.equal(row.message, "Plan the next product release.");
    assert.deepEqual(
      JSON.parse(row.attribution),
      privacyEnabled ? null : ctoAttribution,
    );
    const alert = (await (await queue(scriptKey)).json()).find(
      (inquiry) => inquiry.id === result.id,
    );
    assert.ok(alert);
    assert.equal(alert.kind, "Fractional CTO");
    assert.equal(
      alert.message,
      `Monthly budget (USD) — ${unsure ? "Not sure yet" : "$5,500.25"}\nEstimated hours per week — ${unsure ? "Not sure yet" : "12.5"}\n\n${row.message}`,
    );
    assert.doesNotMatch(JSON.stringify(alert), /test-click|gclid|utm_campaign/);
    assert.ok(!Object.hasOwn(alert, "attribution"));
  }
});

test("each CTO ad link has a distinct page, the right form and no booking bypass", async () => {
  const titles = new Set();
  const sitemap = await (await render("/sitemap.xml")).text();
  for (const slug of ["engagements", "first-month", "experience", "inquiry"]) {
    const path = "/fractional-cto/" + slug + "/";
    const page = await render(path);
    assert.equal(page.status, 200, path);
    const html = await page.text();
    const title = html.match(/<h1[^>]*>([^<]+)<\/h1>/)?.[1];
    assert.ok(title, path);
    titles.add(title);
    assert.match(html, /noindex/);
    assert.ok(!sitemap.includes(path));
    assert.match(html, /id="cto-inquiry"/);
    assert.match(html, /href="#cto-inquiry"/);
    assert.match(html, /name="weeklyHours"/);
    assert.match(html, /name="monthlyBudget"/);
    assert.doesNotMatch(html, /href="(?:https:\/\/calendar\.app\.google|\/contact\/)/);
  }
  assert.equal(titles.size, 4);
});
