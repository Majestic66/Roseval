import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {studioPage,studioRoutes} from '../../src/studio.mjs';
import {catalog} from '../../public/assets/metiers.js';
import {measurementSource} from '../../scripts/measurement.mjs';
const engines=createRequire(import.meta.url)('playwright');
const browserName=process.env.BROWSER||'chromium';
const engine=engines[browserName];
const mobile=process.env.MOBILE==='1';
const viewport=mobile?{width:390,height:844}:{width:1440,height:900};
const profile={viewport,hasTouch:mobile,isMobile:mobile&&browserName!=='firefox',serviceWorkers:'block',reducedMotion:'reduce'};
const js=await measurementSource();
const files={'/measurement.js':js};
for(const name of ['home-entry.js','assets/main.js','assets/preview.js','assets/metiers.js','showroom/config.js']){
 files['/'+name]=readFileSync(name==='assets/main.js'?'src/main.js':'public/'+name,'utf8');
}
for(const [file,kb] of [['assets/preview.js',8],['showroom/config.js',5]])assert(gzipSync(files['/'+file]).length<=kb*1024);
assert.equal(new Set(catalog.map(d=>d.key)).size,301);
const assets=new Map();
for(const name of ['assets/roseval-home.css','assets/preview.css','assets/portfolio.css','suite/suite.css','lanevo/section.css','terrain.css','showroom/style.css','showroom/config.css','metiers/dish.webp','metiers/Studio.webp',...[300,400,500,600,700].map(n=>'assets/outfit-'+n+'.woff2')]){
 const ext=name.split('.').pop();
 assets.set('/'+name,{contentType:{css:'text/css',woff2:'font/woff2',webp:'image/webp'}[ext],body:readFileSync('public/'+name)});
}
const browser=await engine.launch({executablePath:process.env[browserName.toUpperCase()]||undefined});
console.log(browserName,browser.version(),viewport,mobile?'tactile':'souris');
const errors=[];
try{
 async function visit(path='/',ga='granted',ads='granted',host='rosevaldesign.com'){
  const p=await browser.newPage(profile);
  p.setDefaultTimeout(45000);
  console.log('Test',path,ga,ads,host);
  p.on('pageerror',err=>errors.push(err.message));
  let response={ok:true},posts=0;
  await p.addInitScript(({ga,ads})=>{
   if(ga==='blocked')Object.defineProperty(window,'localStorage',{get(){throw Error('disabled')}});
   else if(ga)localStorage.setItem('roseval-consent',JSON.stringify({value:ga,ads,time:Date.now()}));
  },{ga,ads});
  const scripts=[];
  await p.context().route('**/*',route=>{
   const req=route.request(),u=new URL(req.url()),file=u.pathname;
   if(req.method()==='POST'&&u.hostname==='formspree.io'){
    posts++;
    return route.fulfill({json:response,headers:{'Access-Control-Allow-Origin':'*'}});
   }
   if(req.method()==='OPTIONS')return route.fulfill({status:204,headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'POST','Access-Control-Allow-Headers':'*'}});
   if(u.hostname===host&&req.resourceType()==='document'){
    let html=studioPage({url:file,...studioRoutes.get(file)});
    // Keep the real entry point, overlay and footer. Omit unrelated portfolio sections.
    if(file==='/')html=html.replace(/(<div id="audience-notice"[^>]*><\/div>)[\s\S]*?<\/main>/,'$1</main>');
    // Limit GPU work on headless runners without changing sizes or pointer hit areas.
    html=html.replace('</head>','<style>.art,.opening{visibility:hidden!important}#apercu::backdrop{backdrop-filter:none}</style></head>');
    return route.fulfill({contentType:'text/html',body:html});
   }
   if(u.hostname===host&&assets.has(file))return route.fulfill(assets.get(file));
   if(req.resourceType()==='script'&&u.hostname!==host)scripts.push(u.hostname);
   if(req.resourceType()==='script')return route.fulfill({contentType:'text/javascript',body:u.hostname===host?files[file]||'':''});
   return route.abort();
  });
  await p.goto('https://'+host+path,{waitUntil:'domcontentloaded'});
  await p.evaluate(()=>document.fonts.ready.then(()=>true));
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'Défilement horizontal '+path);
  const exec=fn=>p.evaluate(fn);
  const click=async s=>{
   if(process.env.TRACE_STEPS)console.log(s);
   const loc=p.locator(s).first();
   if(!mobile)return loc.click();
   // Check the tap target after scrolling both the window and the dialog.
   await loc.waitFor({state:'visible'});
   const point=await loc.evaluate(node=>{
    node.scrollIntoView({block:'center',behavior:'instant'});
    const r=node.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
    const hit=document.elementFromPoint(x,y);
    if(!node.contains(hit))throw Error('Cible masquée par '+hit?.outerHTML.slice(0,120));
    return {x,y};
   });
   await p.touchscreen.tap(point.x,point.y);
  };
  const open=async()=>{await click('.pitch [data-preview]');await p.waitForFunction(()=>document.querySelector('#ap-sector span').textContent)};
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
  return {p,exec,open,click,events,pixel,send,scripts};
 }
 // Exercise actual controls, including mutation and revocation without navigation.
 {
  const {p,click,events,pixel,exec,scripts,open,send}=await visit('/',null,null);
  assert.deepEqual(scripts,[]);
  await click('#rv-choice [data-cookie-settings]');
  assert.equal(await p.locator('#kit-consent :checked').count(),0);
  await click('#kit-consent [name=ads]');
  await click('#kit-consent [data-save]');
  await p.waitForFunction(()=>window.oaiq?.q?.length>=3);
  assert.equal((await events()).length,0);
  assert.deepEqual((await pixel()).map(a=>a[1]),['page_viewed']);
  await click('footer [data-cookie-settings]');
  await click('#kit-consent [name=analytics]');
  await click('#kit-consent [data-save]');
  await open();await click('[data-prepare]');
  await p.fill('#contact-form [name=email]','private@example.test');
  await click('#contact-form [type=submit]');
  await p.waitForSelector('.form-status.success',{state:'attached'});
  assert.equal((await events()).filter(a=>a[1]==='quote_success').length,1);
  assert.deepEqual((await pixel()).map(a=>a[1]),['page_viewed','lead_created']);
  await click('.ap-close');
  await exec(()=>{for(const k of ['__oppref','__obref','_ga','_ga_TEST'])document.cookie=k+'=dummy; path=/'});
  await click('footer [data-cookie-settings]');
  await click('#kit-consent [data-answer="denied"]');
  assert.deepEqual(await exec(()=>[window['ga-disable-G-QDJWCJT2G6'],document.cookie,Array.from(oaiq.q.at(-1))]),[true,'',['consent',false]]);
  const n=(await events()).length;
  await open();await click('[data-prepare]');await p.fill('#contact-form [name=email]','private@example.test');await send();
  assert.equal((await events()).length,n);
  assert.equal((await pixel()).length,2);
  assert.equal(await exec(()=>oaiq.q.filter(a=>a[0]==='init').length),1);
  assert.deepEqual(scripts.sort(),['bzrcdn.openai.com','www.googletagmanager.com']);
  await p.close();
  console.log('PASS · personnalisation, activation séparée, envoi, retrait, cookies et absence de doublons');
 }
 for(const [ga,ads,host] of [[null,null],['denied','denied'],['blocked','granted'],['granted','granted','localhost'],['denied','granted'],['granted','denied']]){
  const {p,exec,click,events,pixel,send,scripts}=await visit('/',ga,ads,host);
  if(ga==='blocked')await click('#rv-choice [data-answer="granted"]');
  await exec(()=>document.querySelector('[data-preview]').click());
  await p.waitForFunction(()=>document.querySelector('#ap-sector span').textContent);
  await exec(()=>document.querySelector('[data-prepare]').click());
  await p.fill('#contact-form [name=email]','private@example.test');await send();
  const tracked=ga==='granted'&&!host;
  assert.equal(scripts.filter(h=>h==='www.googletagmanager.com').length,Number(tracked));
  assert.equal(scripts.filter(h=>h==='bzrcdn.openai.com').length,Number(ads==='granted'&&!host&&ga!=='blocked'));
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
  assert(await exec(()=>document.querySelector('#apercu').scrollWidth<=document.querySelector('#apercu').clientWidth+1));
  await click('#ap-sector');await p.fill('#ap-search','private');await click('[data-custom]');
  for(const id of ['brand','city','line'])await p.locator('#ap-'+id).evaluate(n=>{n.value='private';n.dispatchEvent(new Event('input'))});
  await click('.ap-styles button:nth-child(2)');await click('.ap-styles button:nth-child(2)');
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
  assert.deepEqual(list.at(-1)[2],{rv_path:'preview',rv_job:'autre-activite',rv_style:'pure'});
  assert(!JSON.stringify([list,await pixel()]).includes('private'));
  assert.deepEqual((await pixel()).map(a=>a[1]),['page_viewed','lead_created']);
  assert.deepEqual((await pixel()).at(-1).slice(2),[{type:'customer_action'},{opt_out:true}]);
  await click('.ap-close');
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
  await click('[data-next]');await click('[data-next]');await click('.plan-style label');await click('[data-next]');
  await p.fill('#contact-form [name=name]','private');
  await p.fill('#contact-form [name=email]','private@example.test');await send();
  const list=await events();
  assert.deepEqual(list.at(-1)[2],{rv_path:'plan',rv_job:'fleuriste',rv_style:'pure'});
  for(const n of ['rv_job','rv_options','rv_styles','rv_style','rv_prepare','rv_submit','quote_success'])assert(list.some(a=>a[1]===n),n);
  await p.close();
 }
 {
  const {p,exec,events}=await visit('/');
  // Click each generated catalog button, with one render per job and no history flood.
  await exec(()=>document.querySelector('[data-preview]').click());
  await p.waitForFunction(()=>document.querySelector('#ap-sector span').textContent);
  await exec(async()=>{
   const {catalog}=await import('/assets/metiers.js?v=1');
   document.querySelector('#ap-sector').click();
   const buttons=[...document.querySelectorAll('.ap-jobs button')];
   if(buttons.length!==catalog.length)throw Error('Catalogue incomplet');
   for(const [index,d] of catalog.entries()){
    buttons[index].click();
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
