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
test('write endpoints require an exact same-origin browser request',()=>{
 const req=origin=>new Request('https://jedidiahweller.com/api/inquiry/',{headers:origin?{origin}:{}});
 assert.equal(sameOrigin(req('https://jedidiahweller.com')),true);
 assert.equal(sameOrigin(req('https://evil.example')),false);assert.equal(sameOrigin(req()),false);
});
test('measurement accepts only fixed events and paths, never extra financial or identity fields',()=>{
 assert.equal(validMetric({event:'page_view',path:'/'}),true);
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

test('analytics defaults on, preserves opt-outs, and stops/resumes collection with browser signals', async () => {
 const {analyticsAllowed,setAnalyticsPreference,startAnalytics,sendAnalyticsEvent,stopAnalytics}=await import('../lib/google-analytics.ts');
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
  sendAnalyticsEvent('page_view');assert.equal(commands.at(-1)[2].page_referrer,'https://example.com/');assert.equal(commands.at(-1)[2].page_location,'https://jedidiahweller.com/speaking/');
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
