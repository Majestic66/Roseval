import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
// Consent must gate both script loading and events, with no backlog or personal fields.
const code=fs.readFileSync('public/measurement.js','utf8');
function analytics(host='rosevaldesign.com'){
 const values=new Map(),scripts=[],document={readyState:'loading',addEventListener:()=>{},title:'Test',cookie:'',head:{append:s=>scripts.push(s)},createElement:()=>({}),getElementById:()=>null};
 const context={URL,URLSearchParams,document,localStorage:{getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)},location:{hostname:host,origin:'https://'+host,pathname:'/kits/atelier'},Date};context.window=context;vm.runInNewContext(code,context);return {context,values,scripts};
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
