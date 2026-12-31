import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {measurementSource} from '../../scripts/measurement.mjs';
const name=process.env.BROWSER||'chromium';
const engine=createRequire(import.meta.url)('playwright')[name];
const js=await measurementSource();
const browser=await engine.launch({executablePath:process.env[name.toUpperCase()]||undefined});
try{
 const mobile=process.env.MOBILE==='1';
 const ctx=await browser.newContext({serviceWorkers:'block',viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile&&name!=='firefox',hasTouch:mobile});
 console.log(name,browser.version(),mobile?'mobile':'ordinateur');
 const url='https://rosevaldesign.com/';
 let loads=0,release;
 const pending=new Promise(resolve=>{release=resolve});
 await ctx.route('**/*',async r=>{
  const u=r.request().url();
  if(u===url+'blank')return r.fulfill({contentType:'text/html',body:'<title>Test</title>'});
  if(u===url)return r.fulfill({contentType:'text/html',body:'<script defer src="/measurement.js"></script><form id="contact-form"></form>'});
  if(u===url+'measurement.js')return r.fulfill({contentType:'text/javascript',body:js});
  if(u==='https://bzrcdn.openai.com/sdk/oaiq.min.js'){
   loads++;
   await pending;
   return r.fulfill({contentType:'text/javascript',body:'window.received=oaiq.q.map(a=>Array.from(a))'});
  }
  return r.abort();
 });
 const p=await ctx.newPage(),other=await ctx.newPage();
 await p.goto(url);
 await other.goto(url+'blank');
 // Use a same-origin second document without running the site on it.
 await other.evaluate(()=>localStorage.removeItem('roseval-consent'));
 await p.evaluate(()=>{
  RosevalAnalytics.choose('denied','granted');
  RosevalAnalytics.track('quote_success');
 });
 await p.waitForFunction(()=>window.oaiq?.q.length===4);
 for(const ads of ['denied','granted','denied']){
  await other.evaluate(ads=>localStorage.setItem('roseval-consent',JSON.stringify({value:'denied',ads,time:Date.now()})),ads);
  await p.waitForFunction(ads=>oaiq.q.filter(a=>a[0]==='consent').at(-1)?.[1]===(ads==='granted'),ads);
 }
 release();
 await p.waitForFunction(()=>window.received);
 const calls=await p.evaluate(()=>window.received);
 assert.equal(loads,1);
 assert.equal(calls.filter(a=>a[0]==='init').length,1);
 assert.equal(calls.filter(a=>a[0]==='measure').length,0);
 assert.equal(calls.some(a=>a[0]==='consent'&&a[1]===true),false,'Accord obsolète en attente');
 assert.deepEqual(calls[0],['consent',false]);
 await p.evaluate(()=>RosevalAnalytics.choose('denied','granted'));
 const resumed=await p.evaluate(()=>oaiq.q.filter(a=>a[0]==='measure').map(a=>a[1]));
 assert.deepEqual(resumed,['page_viewed']);
 assert.equal(loads,1);
 console.log('PASS · retrait dans un autre onglet et purge de la file du pixel avant son chargement');
}finally{await browser.close()}
