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
  assert.equal(parseInquiry({ ...ctoInquiry, monthlyBudget: "0" }).monthlyBudgetCents, 0);
  assert.equal(parseInquiry({ ...ctoInquiry, monthlyBudget: "10000000" }).monthlyBudgetCents, 1000000000);
  assert.throws(() => parseInquiry({ ...ctoInquiry, organization: " " }), /company name/);
  for (const monthlyBudget of [undefined, "", "-1", "1.001", "10000000.01", "1e3", "1,000", true]) {
    assert.throws(() => parseInquiry({ ...ctoInquiry, monthlyBudget }), /monthly budget/);
  }
});

test("only fractional CTO inquiries require weekly hours in half-hour increments", () => {
  assert.equal(parseInquiry(ctoInquiry).weeklyHours, 10.5);
  assert.equal(parseInquiry({ ...ctoInquiry, weeklyHours: ".5" }).weeklyHours, 0.5);
  assert.equal(parseInquiry({ ...ctoInquiry, weeklyHours: "12.50" }).weeklyHours, 12.5);
  assert.equal(parseInquiry({ ...ctoInquiry, weeklyHours: 168 }).weeklyHours, 168);
  for (const weeklyHours of [undefined, "", 0, -1, 1.25, 168.5, true, Infinity, "0x10"]) {
    assert.throws(() => parseInquiry({ ...ctoInquiry, weeklyHours }), /hours per week/);
  }
  assert.equal(parseInquiry({ ...valid, weeklyHours: "unrelated" }).weeklyHours, null);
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

test('analytics respects opt-outs and separates campaign details from private inquiry attribution', async () => {
 const {analyticsAllowed,setAnalyticsPreference,startAnalytics,sendAnalyticsEvent,stopAnalytics,readCampaignAttribution}=await import('../lib/google-analytics.ts');
 const names=['window','navigator','localStorage','location','document'];
 const original=new Map(names.map(name=>[name,Object.getOwnPropertyDescriptor(globalThis,name)]));
 let preference=null,unavailable=false;const scripts=[],commands=[],cookies=[];
 const win={dispatchEvent(){},dataLayer:[],gtag:(...args)=>commands.push(args)};
 const nav={doNotTrack:'0',globalPrivacyControl:false};
 const storage={getItem(){if(unavailable)throw Error('blocked');return preference;},setItem(key,value){if(unavailable)throw Error('blocked');preference=value;}};
 const doc={referrer:'https://example.com/search?private=value',get cookie(){return '_ga=test; _ga_TEST=session; other=value';},set cookie(value){cookies.push(value);},createElement(){return {};},head:{appendChild(s){scripts.push(s);}}};
 const values={window:win,navigator:nav,localStorage:storage,location:{origin:'https://jedidiahweller.com',pathname:'/speaking/'},document:doc};
 win.location=values.location;
 for(const name of names)Object.defineProperty(globalThis,name,{configurable:true,writable:true,value:values[name]});
 try {
  assert.equal(analyticsAllowed(),true,'new visitors are measured by default');
  preference='no';assert.equal(analyticsAllowed(),false,'legacy opt-outs stay off');
  preference='yes';nav.doNotTrack='1';assert.equal(analyticsAllowed(),false);
  nav.doNotTrack='0';nav.globalPrivacyControl=true;assert.equal(analyticsAllowed(),false);
  nav.globalPrivacyControl=false;setAnalyticsPreference('no');
  startAnalytics('G-TEST');sendAnalyticsEvent('page_view');assert.equal(commands.length,0);
  win.jediGaId='G-TEST';stopAnalytics();assert.equal(win['ga-disable-G-TEST'],true);
  assert.equal(commands.at(-1)[2].analytics_storage,'denied');assert.ok(cookies.some(value=>value.startsWith('_ga=;Max-Age=0')));assert.ok(cookies.every(value=>!value.startsWith('other=')));
  setAnalyticsPreference('yes');startAnalytics('G-TEST');assert.equal(win['ga-disable-G-TEST'],false);assert.equal(commands.at(-1)[2].analytics_storage,'granted');
  assert.equal(commands.at(-1)[2].ad_storage, 'denied');
  assert.equal(commands.at(-1)[2].ad_user_data, 'denied');
  assert.equal(commands.at(-1)[2].ad_personalization, 'denied');
  assert.equal(commands.some(command => command[1] === 'AW-803972020'), false);
  sendAnalyticsEvent('page_view');assert.equal(commands.at(-1)[2].page_referrer,'https://example.com/');assert.equal(commands.at(-1)[2].page_location,'https://jedidiahweller.com/speaking/');
  win.location.pathname = '/fractional-cto/';
  win.location.search = '?utm_source=google&utm_medium=cpc&utm_campaign=fractional_cto&utm_id=123456&utm_term=hire+fractional+cto&gclid=private-click-id&gbraid=first&gbraid=duplicate&email=lead@example.test&budget=5000';
  nav.globalPrivacyControl = true;
  startAnalytics('G-TEST');
  assert.equal(commands.some(command => command[1] === 'AW-803972020'), false);
  nav.globalPrivacyControl = false;
  startAnalytics('G-TEST');
  startAnalytics('G-TEST');
  assert.deepEqual(commands.filter(command => command[1] === 'AW-803972020'), [
   ['config', 'AW-803972020', {
    groups: 'ads',
    send_page_view: false,
    page_location: 'https://jedidiahweller.com/fractional-cto/',
    page_referrer: 'https://example.com/',
    allow_ad_personalization_signals: false,
    restricted_data_processing: true,
   }],
  ]);
  assert.equal(scripts.length, 0, 'loading Ads uses the existing Google tag');
  assert.deepEqual(readCampaignAttribution(), {
   gclid: 'private-click-id',
   utm_source: 'google',
   utm_medium: 'cpc',
   utm_campaign: 'fractional_cto',
   utm_term: 'hire fractional cto',
   utm_id: '123456',
  });
  sendAnalyticsEvent('fractional_cto_lead');
  assert.deepEqual(commands.at(-1), ['event', 'fractional_cto_lead', {
   send_to: 'G-TEST',
   page_location: 'https://jedidiahweller.com/fractional-cto/',
   page_path: '/fractional-cto/',
   page_referrer: 'https://example.com/',
   campaign_source: 'google',
   campaign_medium: 'cpc',
   campaign_name: 'fractional_cto',
  }]);
  win.location.search = '?utm_source=google&utm_medium=cpc&utm_campaign=untrusted&utm_term=person@example.test';
  assert.deepEqual(readCampaignAttribution(), {
   utm_source: 'google',
   utm_medium: 'cpc',
   utm_campaign: 'untrusted',
  });
  sendAnalyticsEvent('page_view');
  assert.equal(commands.at(-1)[2].campaign_name, undefined);
  assert.equal(commands.at(-1)[2].utm_term, undefined);
  win.location.search = '';
  nav.globalPrivacyControl = true;
  assert.equal(readCampaignAttribution(), undefined);
  nav.globalPrivacyControl = false;
  assert.equal(readCampaignAttribution(), undefined, 'the prior campaign cannot survive a privacy signal');
  win.gtag = undefined;
  win.jediAdsConfigured = undefined;
  startAnalytics('G-TEST');
  const queued = win.dataLayer.map(command => Array.from(command));
  assert.deepEqual(queued[0], ['consent', 'default', {
   analytics_storage: 'granted', ad_storage: 'denied',
   ad_user_data: 'denied', ad_personalization: 'denied',
  }]);
  assert.deepEqual(queued[1], ['set', 'ads_data_redaction', true]);
  assert.deepEqual(
   queued.filter(command => command[0] === 'config').map(command => command[1]),
   ['G-TEST', 'AW-803972020'],
  );
  assert.deepEqual(
   scripts.map(script => script.src),
   ['https://www.googletagmanager.com/gtag/js?id=G-TEST'],
  );
  unavailable=true;setAnalyticsPreference('no');assert.equal(analyticsAllowed(),false,'opt-out holds even when storage fails');
 } finally { for(const name of names){const descriptor=original.get(name);if(descriptor)Object.defineProperty(globalThis,name,descriptor);else delete globalThis[name];} }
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
