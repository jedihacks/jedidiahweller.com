import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { parseInquiry, sameOrigin } from '../lib/inquiries.ts';
import { validMetric } from '../lib/measurement.ts';
const valid = { name:'Test visitor',email:'visitor@example.com',message:'A product-team workshop',kind:'Workshop' };
test('inquiries validate required fields and bound content', () => {
 const result = parseInquiry(valid); assert.equal(result.email,valid.email); assert.equal(result.organization,'');
 for (const bad of [null, [], {}, {...valid,email:'bad'}, {...valid,email:'a@example.com\nBcc:x@example.com'}, {...valid,message:'x'.repeat(6001)}, {...valid,kind:'bulk mail'}]) assert.throws(()=>parseInquiry(bad));
 assert.equal(parseInquiry({...valid,website:'bot.example'}).website,'bot.example');
});

const ctoInquiry = {
  ...valid,
  kind: "Fractional CTO",
  organization: " Example Company ",
  monthlyBudget: "2750.15",
  weeklyHours: 10.5,
};

test("fractional CTO inquiries require a company and valid monthly USD budget", () => {
  const result = parseInquiry(ctoInquiry);
  assert.equal(result.organization, "Example Company");
  assert.equal(result.monthlyBudgetCents, 275015);
  assert.equal(parseInquiry({ ...ctoInquiry, monthlyBudget: ".50" }).monthlyBudgetCents, 50);
  assert.equal(parseInquiry({ ...ctoInquiry, monthlyBudget: "0.01" }).monthlyBudgetCents, 1);
  assert.equal(parseInquiry({ ...ctoInquiry, monthlyBudget: "10000000" }).monthlyBudgetCents, 1000000000);
  assert.throws(() => parseInquiry({ ...ctoInquiry, organization: " " }), /company name/);
  for (const monthlyBudget of [undefined, null, "", " ", 0, "0", "0.00", "-1", "1.001", "10000000.01", "1e3", "1,000", true]) {
    assert.throws(() => parseInquiry({ ...ctoInquiry, monthlyBudget }), /monthly budget/);
  }
});

test("only fractional CTO inquiries require weekly hours in half-hour increments", () => {
  assert.equal(parseInquiry(ctoInquiry).weeklyHours, 10.5);
  assert.equal(parseInquiry({ ...ctoInquiry, weeklyHours: ".5" }).weeklyHours, 0.5);
  assert.equal(parseInquiry({ ...ctoInquiry, weeklyHours: "12.50" }).weeklyHours, 12.5);
  assert.equal(parseInquiry({ ...ctoInquiry, weeklyHours: 168 }).weeklyHours, 168);
  for (const weeklyHours of [undefined, null, "", " ", 0, -1, 1.25, 168.5, true, Infinity, "0x10"]) {
    assert.throws(() => parseInquiry({ ...ctoInquiry, weeklyHours }), /hours per week/);
  }
  assert.equal(parseInquiry({ ...valid, weeklyHours: "unrelated" }).weeklyHours, null);
});

test("CTO estimates can be marked unsure independently without defaulting to zero", () => {
  const budgetUnknown = parseInquiry({ ...ctoInquiry, monthlyBudget: "unsure" });
  assert.equal(budgetUnknown.monthlyBudgetCents, null);
  assert.equal(budgetUnknown.weeklyHours, 10.5);
  const hoursUnknown = parseInquiry({ ...ctoInquiry, weeklyHours: "unsure" });
  assert.equal(hoursUnknown.monthlyBudgetCents, 275015);
  assert.equal(hoursUnknown.weeklyHours, null);
  assert.throws(() => parseInquiry({ ...ctoInquiry, monthlyBudget: "unsure", weeklyHours: "" }), /hours per week/);
  assert.throws(() => parseInquiry({ ...ctoInquiry, monthlyBudget: "", weeklyHours: "unsure" }), /monthly budget/);
});

test("only fractional CTO inquiries store allowed campaign values when permitted", () => {
  const attribution = {
    gclid: "Example_123-456",
    gbraid: "not a click identifier",
    utm_source: " google ",
    utm_medium: "cpc",
    utm_campaign: "fractional_cto",
    utm_term: "a".repeat(129),
    utm_content: "invalid\nline break",
    arbitrary: "discard this",
  };
  assert.deepEqual(parseInquiry({ ...ctoInquiry, attribution }).attribution, {
    gclid: "Example_123-456",
    utm_source: "google",
    utm_medium: "cpc",
    utm_campaign: "fractional_cto",
  });
  assert.equal(parseInquiry({ ...ctoInquiry, attribution }, false).attribution, null);
  assert.equal(parseInquiry({ ...valid, attribution }).attribution, null);
  assert.equal(parseInquiry({ ...valid, monthlyBudget: "nonnumeric" }).monthlyBudgetCents, null);
});

test('write endpoints require an exact same-origin browser request',()=>{
 const req=origin=>new Request('https://jedidiahweller.com/api/inquiry/',{headers:origin?{origin}:{}});
 assert.equal(sameOrigin(req('https://jedidiahweller.com')),true);
 assert.equal(sameOrigin(req('https://evil.example')),false);assert.equal(sameOrigin(req()),false);
});
test('measurement accepts only fixed events and paths, never extra financial or identity fields',()=>{
 assert.equal(validMetric({event:'page_view',path:'/'}),true);
 assert.equal(validMetric({event:'fractional_cto_lead',path:'/fractional-cto/'}),true);
 assert.equal(validMetric({event:'fractional_cto_lead',path:'/fractional-cto/',gclid:'private-click-id'}),false);
 for(const v of [{event:'unknown',path:'/'},{event:'page_view',path:'/admin/'},{event:'page_view',path:'/?costs=1000'},{event:'page_view',path:'/',budget:1000},{event:'page_view',path:'/',email:'x@example.com'}]) assert.equal(validMetric(v),false);
});

test('only the private script key matches a configured notification fingerprint',async()=>{
 const {authorizedNotifier}=await import('../lib/notification-auth.ts');
 const {createHash}=await import('node:crypto');
 const key="a".repeat(64);
 const digest=createHash("sha256").update(key).digest("hex");
 assert.equal(await authorizedNotifier(key,digest),true);
 assert.equal(await authorizedNotifier("b".repeat(64),digest),false);
 assert.equal(await authorizedNotifier(digest,digest),false);
 assert.equal(await authorizedNotifier(null,digest),false);
 assert.equal(await authorizedNotifier(key,undefined),false);
});

async function analyticsBrowser(t) {
  const tracking = await import("../lib/google-analytics.ts");
  const saved = new Map();
  const cookies = [];
  const scripts = [];
  const win = Object.assign(new EventTarget(), { dataLayer: [] });
  const location = {
    origin: "https://jedidiahweller.com",
    hostname: "jedidiahweller.com",
    pathname: "/fractional-cto/",
    search: "",
  };
  win.location = location;
  const nav = { doNotTrack: "0", globalPrivacyControl: false };
  const storage = {
    getItem(key) { return saved.get(key) ?? null; },
    setItem(key, value) { saved.set(key, value); },
    removeItem(key) { saved.delete(key); },
  };
  const doc = {
    referrer: "https://example.com/search?private=value",
    get cookie() { return "_ga=test; _ga_TEST=session; _gcl_aw=sample; other=value"; },
    set cookie(value) { cookies.push(value); },
    createElement() { return {}; },
    head: { appendChild(s) { scripts.push(s); } },
  };
  const browser = { window: win, navigator: nav, localStorage: storage, location, document: doc };
  const original = Object.getOwnPropertyDescriptors(globalThis);
  for (const [name, value] of Object.entries(browser)) {
    Object.defineProperty(globalThis, name, { configurable: true, writable: true, value });
  }
  t.after(() => {
    tracking.stopAnalytics();
    for (const name of Object.keys(browser)) {
      if (original[name]) Object.defineProperty(globalThis, name, original[name]);
      else delete globalThis[name];
    }
  });
  const commands = () => win.dataLayer.map((args) => Array.from(args));
  return { ...tracking, commands, location, win, nav, storage, saved, cookies, scripts };
}

const campaign = "?utm_source=google&utm_medium=cpc&utm_campaign=fractional_cto&utm_id=24667229506";

test("analytics defaults keep ad measurement off and respect opt-outs across browser states", async (t) => {
  const b = await analyticsBrowser(t);
  assert.equal(b.analyticsAllowed(), true);
  assert.equal(b.preferences().adMeasurement, false);
  b.saved.set(b.analyticsKey, "no");
  assert.equal(b.analyticsAllowed(), false, "legacy opt-outs stay off");
  b.startAnalytics("G-TEST");
  b.sendAnalyticsEvent("page_view");
  assert.equal(b.commands().length, 0);
  b.setAnalyticsPreference("yes");
  b.startAnalytics("G-TEST");
  assert.deepEqual(b.commands()[0], ["consent", "default", {
    analytics_storage: "granted", ad_storage: "denied",
    ad_user_data: "denied", ad_personalization: "denied",
  }]);
  assert.deepEqual(b.commands()[1], ["set", "ads_data_redaction", true]);
  assert.equal(b.commands().some((c) => c[1] === "AW-803972020"), false);
  b.setAnalyticsPreference("yes", "yes");
  b.nav.doNotTrack = "1";
  assert.equal(b.analyticsAllowed(), false);
  b.nav.doNotTrack = "0";
  b.nav.globalPrivacyControl = true;
  b.startAnalytics("G-TEST");
  assert.equal(b.analyticsAllowed(), false);
  assert.equal(b.commands().some((c) => c[1] === "AW-803972020"), false);
  b.nav.globalPrivacyControl = false;
  b.setAnalyticsPreference("no");
  b.stopAnalytics();
  assert.equal(b.win["ga-disable-G-TEST"], true);
  assert.equal(b.win["ga-disable-AW-803972020"], true);
  assert.equal(b.commands().at(-1)[2].analytics_storage, "denied");
  assert.ok(b.cookies.some((cookie) => cookie.startsWith("_ga=;Max-Age=0")));
  assert.ok(b.cookies.some((cookie) => cookie.startsWith("_gcl_aw=;Max-Age=0")));
  assert.ok(b.cookies.every((cookie) => !cookie.startsWith("other=")));
  b.storage.setItem = b.storage.getItem = () => { throw Error("blocked"); };
  b.setAnalyticsPreference("no");
  assert.equal(b.analyticsAllowed(), false, "opt-out holds when storage fails");
});

test("restored pages honor opt-outs from other tabs even if storage events were missed", async (t) => {
  const b = await analyticsBrowser(t);
  b.location.search = campaign + "&gclid=Example_123-456";
  b.setAnalyticsPreference("yes", "yes");
  b.startAnalytics("G-TEST");
  b.sendAnalyticsEvent("page_view");
  assert.equal(b.readCampaignAttribution().gclid, "Example_123-456");

  const updates = [];
  const unsubscribe = b.watchPreferences(() => {
    const { enabled, adMeasurement } = b.preferences();
    updates.push([enabled, adMeasurement]);
    if (enabled) b.startAnalytics("G-TEST");
    else b.stopAnalytics();
  });
  const show = (persisted) =>
    b.win.dispatchEvent(Object.assign(new Event("pageshow"), { persisted }));
  show(false);
  assert.deepEqual(updates, []);
  b.saved.set(b.adsKey, "no");
  assert.equal(b.readCampaignAttribution().gclid, undefined);
  show(true);
  assert.equal(b.win["ga-disable-AW-803972020"], true);
  assert.equal(b.saved.has("jedi-cto-campaign"), false);
  b.saved.set(b.analyticsKey, "no");
  assert.equal(b.readCampaignAttribution(), undefined);
  show(true);
  assert.equal(b.win["ga-disable-G-TEST"], true);
  assert.equal(b.commands().filter((c) => c[1] === "page_view").length, 1);
  unsubscribe();
  show(true);
  assert.deepEqual(updates, [[true, false], [false, false]]);
});

test("a page-local opt-out survives a failed storage write and restore", async (t) => {
  const b = await analyticsBrowser(t);
  b.setAnalyticsPreference("yes", "yes");
  b.storage.setItem = () => { throw Error("quota exceeded"); };
  b.setAnalyticsPreference("no");
  const unsubscribe = b.watchPreferences(() => {});
  b.win.dispatchEvent(Object.assign(new Event("pageshow"), { persisted: true }));
  assert.equal(b.analyticsAllowed(), false);
  assert.equal(b.preferences().adMeasurement, false);
  unsubscribe();
});

test("CTO ad consent permits only current click identifiers and routes the lead only to GA4", async (t) => {
  const b = await analyticsBrowser(t);
  b.location.search = campaign + "&utm_term=hire+fractional+cto&gclid=Example_123-456&gbraid=a&gbraid=b&wbraid=x@y.com&email=lead@example.test&budget=5000";
  b.startAnalytics("G-TEST");
  b.sendAnalyticsEvent("page_view");
  assert.equal(b.readCampaignAttribution().gclid, undefined);
  assert.equal(b.saved.has("jedi-cto-campaign"), false);
  assert.equal(b.commands().at(-1)[2].page_location, "https://jedidiahweller.com/fractional-cto/");
  assert.equal(b.commands().at(-1)[2].page_referrer, "https://example.com/");
  b.setAnalyticsPreference("yes", "yes");
  b.startAnalytics("G-TEST");
  assert.deepEqual(b.commands().filter((c) => c[0] === "consent").at(-1), ["consent", "update", {
    analytics_storage: "granted", ad_storage: "granted",
    ad_user_data: "granted", ad_personalization: "denied",
  }]);
  assert.equal(b.commands().filter((c) => c[1] === "page_view").length, 1);
  assert.equal(b.commands().filter((c) => c[0] === "config").every((c) => !c[2].send_page_view), true);
  const ads = b.commands().find((c) => c[1] === "AW-803972020");
  assert.equal(ads[2].allow_ad_personalization_signals, false);
  assert.equal(ads[2].restricted_data_processing, true);
  assert.equal(ads[2].page_location, "https://jedidiahweller.com/fractional-cto/?gclid=Example_123-456");
  assert.deepEqual(b.scripts.map((s) => s.src), ["https://www.googletagmanager.com/gtag/js?id=G-TEST"]);
  assert.deepEqual(b.readCampaignAttribution(), {
    gclid: "Example_123-456", utm_source: "google", utm_medium: "cpc",
    utm_campaign: "fractional_cto", utm_term: "hire fractional cto", utm_id: "24667229506",
  });
  b.sendAnalyticsEvent("fractional_cto_lead");
  assert.deepEqual(b.commands().at(-1), ["event", "fractional_cto_lead", {
    send_to: "G-TEST", page_location: ads[2].page_location,
    page_referrer: "https://example.com/", page_path: "/fractional-cto/",
    campaign_source: "google", campaign_medium: "cpc", campaign_name: "fractional_cto",
  }]);
  assert.doesNotMatch(JSON.stringify(b.commands()), /lead@example|x@y|budget|gbraid|wbraid|utm_term|private=value/);
  b.location.pathname = "/speaking/";
  b.startAnalytics("G-TEST");
  assert.equal(b.commands().at(-1)[2].page_location, "https://jedidiahweller.com/speaking/");
  assert.equal(b.win["ga-disable-AW-803972020"], true);
});

test("a homepage ad visit carries attribution to contact without replaying the click", async (t) => {
  const b = await analyticsBrowser(t);
  b.location.pathname = "/";
  b.location.search = campaign + "&gclid=Example_123";
  b.startAnalytics("G-TEST");
  assert.equal(b.saved.has("jedi-cto-campaign"), false);
  assert.equal(b.readCampaignAttribution().gclid, undefined);
  b.setAnalyticsPreference("yes", "yes");
  b.startAnalytics("G-TEST");
  assert.equal(b.commands().at(-1)[2].page_location, b.location.origin + "/?gclid=Example_123");
  const stored = b.saved.get("jedi-cto-campaign");
  assert.ok(stored);
  b.location.pathname = "/contact/";
  b.location.search = "";
  b.startAnalytics("G-TEST");
  assert.equal(b.commands().at(-1)[1], "AW-803972020");
  assert.equal(b.saved.get("jedi-cto-campaign"), stored);
  assert.equal(b.readCampaignAttribution().utm_id, "24667229506");
  assert.equal(b.readCampaignAttribution().gclid, "Example_123");
  b.sendAnalyticsEvent("fractional_cto_lead");
  assert.deepEqual(b.commands().at(-1), ["event", "fractional_cto_lead", {
    page_path: "/contact/", page_location: b.location.origin + "/contact/",
    page_referrer: "https://example.com/", send_to: "G-TEST",
  }]);
  b.setAnalyticsPreference("yes", "no");
  assert.equal(b.readCampaignAttribution(), undefined);
});

test("CTO labels survive a clean URL, while legacy duplicates and untrusted fields are rejected", async (t) => {
  const b = await analyticsBrowser(t);
  b.location.search = campaign + "&agency=215-marketing&utm_source=&utm_medium=&utm_campaign=&utm_content=&utm_term=";
  b.startAnalytics("G-TEST");
  assert.deepEqual(b.readCampaignAttribution(), { utm_id: "24667229506" });
  b.location.search = campaign;
  b.startAnalytics("G-TEST");
  assert.deepEqual(b.readCampaignAttribution(), {
    utm_source: "google", utm_medium: "cpc", utm_campaign: "fractional_cto", utm_id: "24667229506",
  });
  b.location.search = "?utm_source=google&utm_medium=cpc&utm_campaign=untrusted&utm_term=person@example.test";
  b.startAnalytics("G-TEST");
  b.sendAnalyticsEvent("page_view");
  assert.equal(b.commands().at(-1)[2].campaign_name, undefined);
  assert.equal(b.readCampaignAttribution().utm_term, undefined);
});

test("return visits retain only opted-in inbox attribution, never replaying a click to Google", async (t) => {
  const b = await analyticsBrowser(t);
  b.setAnalyticsPreference("yes", "yes");
  b.location.search = campaign + "&gclid=Visit_1";
  b.startAnalytics("G-TEST");
  const key = "jedi-cto-campaign";
  const snapshot = b.saved.get(key);
  assert.ok(snapshot);
  b.location.search = "";
  for (const path of ["engagements", "experience", "first-month", "inquiry"]) {
    b.location.pathname = "/fractional-cto/" + path + "/";
    assert.equal(validMetric({ event: "cto_form_start", path: b.location.pathname }), true);
    b.startAnalytics("G-TEST");
    assert.equal(b.commands().at(-1)[1], "AW-803972020");
    assert.equal(b.saved.get(key), snapshot);
    assert.equal(b.readCampaignAttribution().gclid, "Visit_1");
    b.sendAnalyticsEvent("page_view");
    assert.equal(b.commands().at(-1)[2].page_location, b.location.origin + b.location.pathname);
    assert.equal(b.commands().at(-1)[2].campaign_source, undefined);
  }
  b.saved.set(key, JSON.stringify({ ...JSON.parse(snapshot), expires: Date.now() - 1 }));
  assert.equal(b.readCampaignAttribution(), undefined);
  assert.equal(b.saved.has(key), false);
  b.saved.set(key, snapshot);
  b.nav.globalPrivacyControl = true;
  assert.equal(b.readCampaignAttribution(), undefined);
  b.nav.globalPrivacyControl = false;
  assert.equal(b.saved.has(key), false);
  b.saved.set(key, snapshot);
  b.setAnalyticsPreference("yes", "no");
  assert.equal(b.saved.has(key), false);
  assert.equal(b.readCampaignAttribution(), undefined);
});
test("consulting, speaking and partnerships each have their own inquiry category",()=>{
 for(const kind of ["Consulting","Speaking engagement","Collaboration"]){
  assert.equal(parseInquiry({...valid,kind}).kind,kind);
 }
});

test("only single valid visitor mailboxes can be used in replies", () => {
  for (const email of ["a@b.co,c@d.co","a@b.co;other","first,last@example.com","foo<bar@example.com>","name@host.com\r\nBcc:someone@example.com","a@.invalid","a..b@example.com"]) {
    assert.throws(() => parseInquiry({...valid,email}));
  }
  assert.equal(parseInquiry({...valid,email:"hello+site@example.com"}).email,"hello+site@example.com");
});

test("the private timer sends the complete submission to its owner and retries acknowledgments safely",async()=>{
  const source=await readFile(new URL("../scripts/contact-notifications.gs",import.meta.url),"utf8");
  const item={id:"eac542ed-8aeb-4e8a-898c-6d35b6520ef0",name:"Guest Speaker",email:"guest+events@example.com",organization:"Example Association",kind:"Speaking engagement",event_date:"2027-04-20",audience:"175 attendees, Philadelphia",message:"First line\nSecond line",created_at:"2026-12-18T11:00:00.000Z"};
  const triggers=new Set(), props=new Map([["key","test"]]),sent=[];
  let pending=true, failAck=true;
  const ctx={
    ScriptApp:{
      getProjectTriggers:()=>[...triggers],
      deleteTrigger:t=>triggers.delete(t),
      newTrigger:name=>({timeBased:()=>({everyMinutes:minutes=>({create:()=>triggers.add({minutes,getHandlerFunction:()=>name})})})})
    },
    PropertiesService:{getUserProperties:()=>({getProperty:k=>props.get(k),setProperty:(k,v)=>props.set(k,v),deleteProperty:k=>props.delete(k)})},
    Utilities:{DigestAlgorithm:{SHA_256:"sha256"},computeDigest:()=>[]},
    LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock(){}})},
    Session:{getEffectiveUser:()=>({getEmail:()=>"owner@example.test"})},
    MailApp:{sendEmail:m=>sent.push(m),getRemainingDailyQuota:()=>10},
    UrlFetchApp:{fetch:(url,options)=>{
      assert.equal(url,"https://jedidiahweller.com/api/inquiry-notifications/");
      assert.equal(options.followRedirects,false);
      assert.equal(options.headers["X-Inquiry-Key"],"test");
      const ack=options.headers["X-Inquiry-Ack"];
      if(ack){
        assert.equal(ack,item.id);
        if(failAck)throw Error("offline");
        pending=false;
      }
      return {getResponseCode:()=>ack?204:200,getContentText:()=>JSON.stringify(pending?[item]:[])};
    }}
  };
  vm.runInNewContext(source,ctx);
  ctx.setup();ctx.setup();
  assert.equal(triggers.size,1);
  assert.equal([...triggers][0].minutes,10);
  assert.throws(()=>ctx.notifyOwner(),/offline/);
  failAck=false;
  ctx.notifyOwner();
  assert.equal(sent.length,1);
  assert.equal(sent[0].to,"owner@example.test");
  assert.equal(sent[0].replyTo,item.email);
  assert.ok(!sent[0].bcc&&!sent[0].cc&&!sent[0].htmlBody);
  for(const value of Object.values(item))assert.ok(sent[0].body.includes(value));
  assert.equal(pending,false);
});
