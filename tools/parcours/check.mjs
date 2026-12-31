import {readFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {runInNewContext,Script} from 'node:vm';
import assert from 'node:assert/strict';
import {measurementSource} from '../../scripts/measurement.mjs';
import {catalog,normalize} from '../../public/assets/metiers.js';
import {parseCSV,market,summarize} from './data.mjs';
const read=file=>readFileSync(file,'utf8');
const measurement=await measurementSource();
const preview=read('public/assets/preview.js');
const main=read('src/main.js');
const config=read('public/showroom/config.js');
assert(gzipSync(preview).length<=8192&&gzipSync(config).length<=5120);
assert.equal(new Set(catalog.map(d=>d.key)).size,301);
const copy=obj=>JSON.parse(JSON.stringify(obj));
class Element {
 constructor(){
  this.handlers={};this.style={setProperty(){}};this.dataset={};this.value='';this.children=[];
  this.classList={add(){},remove(){},toggle(){},contains(){return false}};
 }
 setCustomValidity(){} setAttribute(){} removeAttribute(){} focus(){} after(){} scrollIntoView(){}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(...nodes){this.children=nodes}
 addEventListener(key,fn){(this.handlers[key]??=[]).push(fn)}
 dispatchEvent(e){for(const fn of this.handlers[e.type]||[])fn(e)}
 querySelectorAll(){return []}
 reportValidity(){return true}
 add(){} showModal(){this.open=true}
}
function setup({host='rosevaldesign.com',ga='granted',ads='granted',blocked=false,frame=false,age=0}={}){
 const nodes=new Map();
 function get(key){if(!nodes.has(key))nodes.set(key,new Element());return nodes.get(key)}
 const form=get('#contact-form'),box=get('#apercu'),submit=get('[type=submit]');
 form.closest=()=>box;form.querySelector=box.querySelector=get;
 const values={message:get('message'),email:get('email'),projectType:get('project'),_gotcha:get('trap')};
 Object.defineProperty(values,'namedItem',{value:key=>values[key]});
 form.elements=values;form.reset=()=>form.dispatchEvent({type:'reset'});
 values.email.value='private@example.test';values.message.minLength=10;
 const saved={value:ga,ads,time:Date.now()-age};
 const doc=Object.assign(new Element(),{
  readyState:'loading',documentElement:{lang:'fr'},cookie:'',title:'Test',
  querySelector:k=>['#apercu','#contact-form'].includes(k)?get(k):null,
  getElementById:k=>k==='contact-form'?form:null,
  getElementsByTagName:()=>[{parentNode:{insertBefore(){}}}],head:new Element(),
  createElement:()=>new Element(),createDocumentFragment:()=>new Element()
 });
 const state={posts:0,ok:true};
 const env={
  document:doc,console,URL,URLSearchParams,AbortController,setTimeout,clearTimeout,Event,
  CustomEvent,Image:Element,Option:Element,addEventListener(){},matchMedia:()=>({matches:true}),
  location:{hostname:host,pathname:'/',hash:'',origin:'https://'+host,search:'?email=private'},
  localStorage:{getItem(){if(blocked)throw Error();return JSON.stringify(saved)},setItem(k,v){Object.assign(saved,JSON.parse(v))}},
  FormData:class extends Map{constructor(){super(Object.entries(values).map(([k,v])=>[k,v.value]))}},
  fetch:async()=>{state.posts++;await Promise.resolve();return {ok:true,headers:new Headers({'content-type':'application/json'}),json:async()=>({ok:state.ok})}}
 };
 env.self=env.window=env;env.top=frame?{}:env;
 runInNewContext(measurement,env);
 runInNewContext(main,env);
 const api=env.RosevalAnalytics;
 const events=name=>copy((env.dataLayer||[]).filter(a=>a[0]==='event'&&(!name||name===a[1])).map(a=>[a[1],a[2]]));
 const pixel=()=>copy((env.oaiq?.q||[]).filter(a=>a[0]==='measure').map(a=>Array.from(a).slice(1)));
 const send=()=>form.handlers.submit[0]({preventDefault(){}});
 return {env,get,state,form,values,doc,api,events,pixel,send,submit};
}
for(const ga of ['granted','denied'])for(const ads of ['granted','denied']){
 const {form,values,api,send,events,pixel,state}=setup({ga,ads});
 api.journey(form,'preview','prepare','fleuriste','pure');
 values.message.value='private long draft';
 values._gotcha.value='bot';await send();assert.equal(state.posts,0);values._gotcha.value='';
 state.ok=false;await send();
 assert.equal(events('quote_success').length,0);
 assert.equal(pixel().filter(a=>a[0]==='lead_created').length,0);
 state.ok=true;await Promise.all([send(),send()]);
 assert.equal(state.posts,2);
 assert.equal(events('quote_success').length,Number(ga==='granted'));
 assert.equal(events('rv_error').length,Number(ga==='granted'));
 assert.equal(events('rv_prepare').length,Number(ga==='granted'));
 assert.deepEqual(pixel().map(a=>a[0]),ads==='granted'?['page_viewed','lead_created']:[]);
 assert(!JSON.stringify([events(),pixel()]).includes('private'));
}
for(const opts of [{age:181*864e5},{blocked:true},{ga:null,ads:null},{host:'localhost'},{frame:true}]){
 const {api,form,events,pixel}=setup(opts);
 api.journey(form,'plan','prepare','restaurant','pure');
 assert.equal(events('rv_prepare').length,0);assert.equal(pixel().length,0);
}
{
 const {api,form,events,pixel}=setup();
 api.journey(form,'preview','prepare','restaurant','pure');
 const token=api.beginQuote(form);
 api.choose('denied','denied');api.choose('granted','denied');
 api.track('quote_success',token);
 assert.deepEqual(events('quote_success'),[['quote_success',{}]]);
 assert.equal(pixel().filter(a=>a[0]==='lead_created').length,0);
 const n=events().length;
 for(const args of [['demo','private','pure'],['demo','restaurant','private'],['private','restaurant','pure']])api.journey(form,'preview',...args);
 assert.equal(events().length,n);
}
console.log('PASS · consentements, stockage, expiration, retrait, pixel, double clic, refus du serveur et nouvelle tentative');
{
 const {env,get,doc,form,events,pixel,values,send}=setup();
 env.data={catalog,normalize};
 runInNewContext('(()=>{'+preview+';setup(data);window.test={choose,simulate,recap,prepare};})()',env);
 get('#apercu').open=true;
 env.test.choose(catalog[0],'default');assert.equal(events('rv_job').length,0);
 for(const d of catalog){
  env.test.choose(d);env.test.simulate();env.test.recap();env.test.recap();
 }
 for(const name of ['rv_engage','rv_job','rv_demo','rv_recap'])assert.deepEqual(events(name).map(a=>a[1].rv_job),catalog.map(d=>d.key),name);
 get('#ap-search').value='private';get('[data-custom]').onclick();
 get('#ap-brand').value=get('#ap-city').value=get('#ap-line').value='private';
 get('.ap-styles').children[3].onclick();
 env.test.prepare();get('[data-edit]').onclick();env.test.prepare();
 const target={name:'email',closest:()=>form};
 for(let i=0;i<5;i++)doc.dispatchEvent({type:'input',target});
 const sent=send();values.message.value+=' private';await sent;
 for(const name of ['rv_form','rv_prepare','quote_start','quote_success'])assert.equal(events(name).length,1,name);
 assert.deepEqual(events('quote_success')[0][1],{rv_path:'preview',rv_job:'autre-activite',rv_style:'pulse'});
 assert(!JSON.stringify([events(),pixel()]).includes('private'));
 assert.deepEqual(pixel().at(-1),['lead_created',{type:'customer_action'},{opt_out:true}]);
}
console.log('PASS · 300 métiers, autre activité, 15 simulations, dédoublonnage, retouches et confidentialité');
{
 const {env,get,form,doc,events,send,values}=setup();
 const plan=get('plan'),industry=get('#industry');
 const list=n=>Array.from({length:n},()=>new Element());
 const kinds=list(5),styles=list(5),stages=list(4),tabs=list(4);
 kinds[0].checked=true;styles[4].checked=true;
 for(const el of [...kinds,...styles,...stages]){el.closest=()=>el;el.querySelector=()=>el;el.textContent='Exemple'}
 values.message.closest=()=>new Element();form.contains=()=>false;
 industry.value='artisan';industry.options=industry.selectedOptions=[new Element()];
 const all={'[name=style]':styles,'[name=kind]':kinds,'[data-stage]':stages,'[data-step]':tabs};
 plan.querySelectorAll=k=>all[k]||[];
 plan.querySelector=k=>k==='[name=kind]:checked'?kinds.find(x=>x.checked):k==='[name=style]:checked'?styles.find(x=>x.checked):get(k);
 doc.querySelector=k=>k==='[data-plan]'?plan:null;
 runInNewContext('(()=>{'+config+'})()',env);
 assert.equal(events('rv_open')[0][1].rv_job,'non-precise');
 industry.value='job-fleuriste';plan.dispatchEvent({type:'change',target:industry});
 const next=get('[data-next]').onclick;next();next();
 styles[4].checked=false;styles[0].checked=true;styles[0].name='style';
 plan.dispatchEvent({type:'change',target:styles[0]});next();
 get('[data-back]').onclick();next();await send();
 assert.deepEqual(events('quote_success')[0][1],{rv_path:'plan',rv_job:'fleuriste',rv_style:'pure'});
 for(const key of ['job','options','styles','style','prepare','back','submit'])assert.equal(events('rv_'+key).length,1,key);
}
console.log('PASS · configurateur, changement de style et retour au récapitulatif');
{
 // Synthetic unit fixtures, never shipped with the dashboard or used as site metrics.
 const header='Nom de l’événement;rv_path;rv_job;rv_style;Pays;Région;Nombre d’événements\n';
 const jobs={fleuriste:'Fleuriste'};
 const row='rv_engage;preview;fleuriste;pure;Canada;Québec;2';
 const result=parseCSV('# fixture\n'+header+row+'\nquote_success;preview;fleuriste;pure;Canada;Québec;1\nquote_success;(not set);;;France;;1',jobs);
 assert.equal(result.ignored,1);
 for(const k of ['job','style','market','cross','all'])assert.equal(summarize(result.rows,k)[0].rate,0.5);
 assert.equal(market('CA','Quebec'),'Québec');assert.equal(market('Canada',''),'Canada · région inconnue');
 assert.equal(market('','Québec'),'Non renseigné');assert.equal(market('CH',''),'Suisse');
 assert.equal(market('Belgium',''),'Belgique');assert.equal(market('Morocco',''),'Maroc');
 for(const bad of [row+'\n'+row,row.replace(';2',';-2'),row.replace('pure','private'),row.replace('fleuriste','private')])
  assert.throws(()=>parseCSV(header+bad,jobs));
 const one=parseCSV('eventName,rv_path,eventCount\nrv_engage,preview,1',jobs);
 assert.equal(summarize(one.rows,'job')[0].rate,null);
 assert.equal(summarize([{event:'quote_success',count:1}],'all')[0].rate,null);
 const script=read(process.argv[2]||'Roseval-Conversions.html').split('<script>')[1].split('</script>')[0];
 const nodes={},node=id=>nodes[id]??=Object.assign(new Element(),{
  insertRow(){const row=new Element();row.cells=row.children;return row}
 });
 const tabs=['job','style','market','cross'].map(key=>({dataset:{key},setAttribute(){}}));
 new Script(script).runInNewContext({document:{getElementById:node,querySelectorAll:()=>tabs,createElement:()=>new Element()},Option:Element});
 assert.equal(nodes.rate.textContent,'—');
 await nodes.file.onchange({target:{files:[{name:'test.csv',size:200,text:async()=>header+row+'\nquote_success;preview;fleuriste;pure;Canada;Québec;1'}]}});
 assert(nodes.rate.textContent.startsWith('50'));
 tabs[3].onclick();assert(!nodes.save.disabled);
 nodes.market.value='Suisse';nodes.market.onchange();assert(nodes.save.disabled);
 nodes.clear.onclick();assert.equal(nodes.success.textContent,'—');
}
console.log('PASS · tableau autonome, lignes invalides, dimensions manquantes, taux, marchés, filtres et effacement');
