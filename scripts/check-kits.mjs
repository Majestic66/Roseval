import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
// Consent must gate both script loading and events, with no backlog or personal fields.
const code=fs.readFileSync('public/measurement.js','utf8');
function analytics(host='rosevaldesign.com',prior){
 const values=new Map(),scripts=[];
 if(prior)values.set('roseval-consent',JSON.stringify(prior));
 const head={append:s=>scripts.push(s),insertBefore:s=>scripts.push(s)};
 const document={
  readyState:'loading',documentElement:{lang:'fr'},addEventListener:()=>{},
  title:'Test',cookie:'',head,createElement:()=>({}),getElementById:()=>null,
  getElementsByTagName:()=>[{parentNode:head}],
  querySelector:selector=>selector==='link[rel="canonical"]'?{href:'https://rosevaldesign.com/contact'}:null
 };
 const context={
  URL,URLSearchParams,document,addEventListener:()=>{},
  localStorage:{getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)},
  location:{hostname:host,origin:'https://'+host,pathname:'/contact',search:'?email=private'},Date
 };
 context.window=context.self=context.top=context;
 vm.runInNewContext(code,context);
 return {context,values,scripts};
}
const a=analytics();a.context.RosevalAnalytics.track('kit_open',{pack:'menuisiers'});assert.equal(a.scripts.length,0);assert.equal(a.context.dataLayer,undefined);
a.context.RosevalAnalytics.choose('granted');assert.equal(a.scripts.length,1);a.context.RosevalAnalytics.track('kit_export',{pack:'menuisiers',format:'story',email:'private@example.test',title:'private text'});const event=Array.from(a.context.dataLayer.at(-1));assert.equal(event[1],'kit_export');assert.deepEqual(JSON.parse(JSON.stringify(event[2])),{pack:'menuisiers',format:'story'});
a.context.RosevalAnalytics.track('contact_click',{method:'phone',email:'private@example.test'});assert.deepEqual(JSON.parse(JSON.stringify(Array.from(a.context.dataLayer.at(-1)).slice(1))),['contact_click',{method:'phone'}]);
const n=a.context.dataLayer.length;a.context.RosevalAnalytics.track('unknown_event',{});assert.equal(a.context.dataLayer.length,n);a.context.RosevalAnalytics.choose('denied');const m=a.context.dataLayer.length;a.context.RosevalAnalytics.track('kit_open',{});assert.equal(a.context.dataLayer.length,m);assert.equal(a.context['ga-disable-G-QDJWCJT2G6'],true);
a.values.set('roseval-consent',JSON.stringify({value:'granted',time:Date.now()-181*864e5}));a.context.RosevalAnalytics.track('kit_open',{});assert.equal(a.context.dataLayer.length,m);
const local=analytics('127.0.0.1');local.context.RosevalAnalytics.choose('granted');local.context.RosevalAnalytics.track('kit_open',{});assert.equal(local.scripts.length,0);
for(const [referrer,search,expected] of [
 ['https://www.perplexity.ai/search/private','','perplexity.ai'],
 ['','?utm_source=chatgpt.com&mail=private','chatgpt.com'],
 ['https://notchatgpt.com/','?utm_source=private',undefined]
]){
 const {context}=analytics();
 context.location.search=search;context.document.referrer=referrer;
 context.RosevalAnalytics.choose('granted');
 const config=context.dataLayer.find(e=>e[0]==='config');
 assert.equal(config[1],'G-QDJWCJT2G6');
 assert.equal(config[2].campaign_source,expected);
 assert(!JSON.stringify(context.dataLayer).includes('private'));
}

// ChatGPT Ads must be independent from GA, including for previously stored consent.
const prior={value:'granted',time:Date.now()};
for(const saved of [prior,{...prior,ads:'denied'},{...prior,ads:'granted',time:Date.now()-181*864e5}]){
 const {context}=analytics('rosevaldesign.com',saved);
 context.RosevalAnalytics.track('quote_success');
 assert.equal(context.oaiq,undefined);
}
const ads=analytics();
const api=ads.context.RosevalAnalytics;
api.track('quote_success');
api.choose('denied','granted');
api.choose('denied','granted');
assert.equal(ads.context.dataLayer,undefined);
assert.equal(ads.scripts.length,1);
assert.equal(ads.scripts[0].src,'https://bzrcdn.openai.com/sdk/oaiq.min.js');
const calls=Array.from(ads.context.oaiq.q,args=>Array.from(args));
ads.context.oaiq=(...args)=>calls.push(args);
assert.equal(calls.filter(args=>args[0]==='init').length,1);
assert.equal(calls.filter(args=>args[1]==='page_viewed').length,1);
assert.equal(calls.filter(args=>args[1]==='lead_created').length,0);
api.track('quote_start');
api.track('contact_click',{method:'phone'});
api.track('quote_success',{email:'private@example.test',message:'private text'});
api.choose('denied','denied');
api.track('quote_success');
assert.deepEqual(calls.at(-1),['consent',false]);
assert.deepEqual(calls.filter(args=>args[0]==='measure').map(args=>args[1]),['page_viewed','lead_created']);
assert(!JSON.stringify(calls).includes('private'));
local.context.RosevalAnalytics.choose('granted','granted');
assert.equal(local.scripts.length,0);
// A slow SDK may still be loading when the user changes their mind twice.
const delayed=analytics();
const delayedApi=delayed.context.RosevalAnalytics;
delayedApi.choose('denied','granted');
delayedApi.track('quote_success');
for(const choice of ['denied','granted','denied'])delayedApi.choose('denied',choice);
const remaining=delayed.context.oaiq.q;
assert.equal(remaining.filter(a=>a[0]==='init').length,1);
assert.equal(remaining.filter(a=>a[0]==='measure').length,0);
assert(!remaining.some(a=>a[0]==='consent'&&a[1]===true));
assert.deepEqual(Array.from(remaining[0]),['consent',false]);
console.log('PASS : Google Analytics et ChatGPT Ads indépendants, choix, retrait et événements limités.');
