import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {studioPage,studioRoutes} from '../../src/studio.mjs';
import {catalog} from '../../public/assets/metiers.js';
import {measurementSource} from '../../scripts/measurement.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const js=await measurementSource();
const files={'/measurement.js':js};
for(const name of ['assets/main.js','assets/preview.js','assets/metiers.js','showroom/config.js']){
 files['/'+name]=readFileSync(name==='assets/main.js'?'src/main.js':'public/'+name,'utf8');
}
for(const [file,kb] of [['assets/preview.js',8],['showroom/config.js',5]])assert(gzipSync(files['/'+file]).length<=kb*1024);
assert.equal(new Set(catalog.map(d=>d.key)).size,301);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM || undefined});
const errors=[];
try{
 async function visit(path='/',ga='granted',ads='granted',host='rosevaldesign.com'){
  const p=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
  p.setDefaultTimeout(3500);
  p.on('pageerror',err=>errors.push(err.message));
  let response={ok:true},posts=0;
  await p.addInitScript(({ga,ads})=>{
   if(ga==='blocked')Object.defineProperty(window,'localStorage',{get(){throw Error('disabled')}});
   else if(ga)localStorage.setItem('roseval-consent',JSON.stringify({value:ga,ads,time:Date.now()}));
  },{ga,ads});
  await p.route('**/*',route=>{
   const req=route.request(),u=new URL(req.url()),file=u.pathname;
   if(req.method()==='POST'&&u.hostname==='formspree.io'){
    posts++;
    return route.fulfill({json:response,headers:{'Access-Control-Allow-Origin':'*'}});
   }
   if(req.method()==='OPTIONS')return route.fulfill({status:204,headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'POST','Access-Control-Allow-Headers':'*'}});
   if(u.hostname===host&&req.resourceType()==='document'){
    const html=studioPage({url:file,...studioRoutes.get(file)});
    return route.fulfill({contentType:'text/html',body:html});
   }
   if(req.resourceType()==='script')return route.fulfill({contentType:'text/javascript',body:u.hostname===host?files[file]||'':''});
   return route.abort();
  });
  await p.goto('https://'+host+path);
  const exec=fn=>p.evaluate(fn);
  const click=s=>p.locator(s).first().evaluate(n=>n.click());
  const open=async()=>{await click('[data-preview]');await p.waitForFunction(()=>document.querySelector('#ap-sector span').textContent)};
  const events=()=>exec(()=>Array.from(window.dataLayer||[],a=>Array.from(a)).filter(a=>a[0]==='event'));
  const pixel=()=>exec(()=>Array.from(window.oaiq?.q||[],a=>Array.from(a)).filter(a=>a[0]==='measure'));
  const send=async (ok=true)=>{
   response={ok};
   const before=posts;
   await exec(()=>{const form=document.querySelector('#contact-form');form.requestSubmit();form.requestSubmit()});
   await p.waitForFunction(()=>!document.querySelector('#contact-form [type=submit]').disabled);
   assert.equal(posts,before+1);
   assert(await p.locator('.form-status.'+(ok?'success':'error')).count());
  };
  return {p,exec,open,click,events,pixel,send};
 }
 for(const [ga,ads,host] of [[null,null],['denied','denied'],['blocked','granted'],['granted','granted','localhost'],['denied','granted'],['granted','denied']]){
  const {p,open,click,events,pixel,send}=await visit('/',ga,ads,host);
  await open();await click('[data-prepare]');await p.fill('#contact-form [name=email]','private@example.test');await send();
  const tracked=ga==='granted'&&!host;
  assert.equal((await events()).some(a=>a[1]==='rv_prepare'),tracked);
  assert.equal((await events()).some(a=>a[1]==='quote_success'),tracked);
  assert.deepEqual((await pixel()).map(a=>a[1]),ads==='granted'&&!host&&ga!=='blocked'?['page_viewed','lead_created']:[]);
  await p.close();
 }
 console.log('Consentements séparés, refus, absence, stockage bloqué, hors production et double envoi vérifiés.');
 {
  const {p,open,click,events,pixel,send,exec}=await visit('/?metier=private');
  await open();
  assert.equal((await events()).at(-1)[2].rv_job,'non-precise');
  await click('#ap-sector');await p.fill('#ap-search','private');await click('[data-custom]');
  for(const id of ['brand','city','line'])await p.locator('#ap-'+id).evaluate(n=>{n.value='private';n.dispatchEvent(new Event('input'))});
  await click('.ap-styles button:nth-child(4)');await click('.ap-styles button:nth-child(4)');
  await click('.ap-hero .ap-try');await click('.ap-demo .ap-try');
  await click('[data-prepare]');await click('[data-edit]');await click('[data-prepare]');
  await p.fill('#contact-form [name=email]','private@example.test');
  await send(false);
  assert.equal((await pixel()).length,1);
  assert(!(await events()).some(a=>a[1]==='quote_success'));
  await send();
  const list=await events(),names=list.map(a=>a[1]);
  for(const name of ['rv_open','rv_picker','rv_job','rv_style','rv_demo','rv_recap','rv_prepare','rv_edit','rv_form','quote_start','rv_error','quote_success'])assert.equal(names.filter(n=>n===name).length,1,name);
  assert.equal(names.filter(n=>n==='rv_submit').length,2);
  assert.deepEqual(list.at(-1)[2],{rv_path:'preview',rv_job:'autre-activite',rv_style:'pulse'});
  assert(!JSON.stringify([list,await pixel()]).includes('private'));
  assert.deepEqual((await pixel()).map(a=>a[1]),['page_viewed','lead_created']);
  assert.deepEqual((await pixel()).at(-1).slice(2),[{type:'customer_action'},{opt_out:true}]);
  await exec(()=>document.querySelector('#apercu').close());
  await p.waitForFunction(()=>!document.querySelector('.ap-compose').classList.contains('sent'));
  assert.equal((await events()).filter(a=>a[1]==='rv_job').length,1);
  await p.close();
 }
 console.log('Métier libre, confidentialité, simulation, retour, rejet et nouvelle tentative vérifiés.');
 {
  const {p,events,exec,click,pixel}=await visit('/#apercu/fleuriste');
  await p.waitForFunction(()=>document.querySelector('#ap-sector span').textContent);
  assert.equal((await events()).at(-1)[2].rv_job,'fleuriste');
  await click('[data-prepare]');
  await exec(()=>{
   const api=RosevalAnalytics,form=document.querySelector('#contact-form');
   const token=api.beginQuote(form);
   api.choose('denied','denied');api.choose('granted','denied');
   api.track('quote_success',token);
   api.journey(form,'preview','demo','private','pure');
   api.journey(form,'preview','demo','fleuriste','private');
   api.journey(form,'preview','private','fleuriste','pure');
  });
  assert.deepEqual((await events()).at(-1).slice(1),['quote_success',{}]);
  assert.equal((await pixel()).length,1);
  const n=(await events()).length;
  await exec(()=>{
   localStorage.setItem('roseval-consent',JSON.stringify({time:Date.now()-181*864e5,value:'granted',ads:'granted'}));
   RosevalAnalytics.journey(document.querySelector('form'),'preview','demo','fleuriste','pure');
  });
  assert.equal((await events()).length,n);
  await p.close();
 }
 {
  const {p,events,click,send}=await visit('/configurateur');
  await p.selectOption('#industry','job-fleuriste');
  await click('[data-next]');await click('[data-next]');await click('[name=style]');await click('[data-next]');
  await p.fill('#contact-form [name=name]','private');
  await p.fill('#contact-form [name=email]','private@example.test');await send();
  const list=await events();
  assert.deepEqual(list.at(-1)[2],{rv_path:'plan',rv_job:'fleuriste',rv_style:'pure'});
  for(const n of ['rv_job','rv_options','rv_styles','rv_style','rv_prepare','rv_submit','quote_success'])assert(list.some(a=>a[1]===n),n);
  await p.close();
 }
 {
  const {p,exec,events}=await visit('/');
  await exec(async()=>{
   const {catalog}=await import('/assets/metiers.js?v=1');
   const wait=()=>new Promise(r=>setTimeout(r,0));
   for(const d of catalog){
    location.hash='apercu/'+d.key;
    for(let i=0;i<100&&document.querySelector('#ap-sector span').textContent!==d.label;i++)await wait();
    if(document.querySelector('#ap-sector span').textContent!==d.label)throw Error(d.key);
    document.querySelector('.ap-hero .ap-try').click();
    document.querySelector('.ap-demo .ap-try').click();
   }
  });
  const list=await events();
  for(const n of ['rv_job','rv_demo','rv_recap'])assert.deepEqual(list.filter(a=>a[1]===n).map(a=>a[2].rv_job),catalog.map(d=>d.key),n);
  await p.close();
 }
 assert.deepEqual(errors,[]);
 console.log('Liens directs, retrait, expiration, filtrage, configurateur et 301 entrées du catalogue vérifiés.');
}finally{await browser.close()}
