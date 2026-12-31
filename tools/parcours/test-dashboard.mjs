import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const name=process.env.BROWSER||'chromium';
const engine=createRequire(import.meta.url)('playwright')[name];
const browser=await engine.launch({executablePath:process.env[name.toUpperCase()]||undefined});
const url=pathToFileURL(process.argv[2]||'Roseval-Conversions.html').href;
const fixture=[
 'eventName,rv_path,rv_job,rv_style,country,region,eventCount',
 'rv_engage,preview,fleuriste,pure,CA,QC,2',
 'quote_success,preview,fleuriste,pure,CA,QC,1',
 'rv_engage,plan,menuisier,indefini,BE,,3',
 'quote_success,(not set),(not set),(not set),FR,,1'
].join('\n');
try{
 for(const mobile of [false,true]){
  const width=mobile?390:1440;
  const p=await browser.newPage({viewport:{width,height:mobile?844:900},isMobile:mobile&&name!=='firefox',hasTouch:mobile,acceptDownloads:true});
  p.setDefaultTimeout(45000);
  const errors=[],network=[];
  p.on('pageerror',err=>errors.push(err.message));
  await p.context().route(/^https?:/,r=>{network.push(r.request().url());return r.abort()});
  await p.goto(url);
  const press=selector=>p.locator(selector)[mobile?'tap':'click']();
  const upload=async content=>p.locator('#file').setInputFiles({name:'fixture.csv',mimeType:'text/csv',buffer:Buffer.from(content)});
  assert.equal(await p.textContent('#rate'),'—');
  await upload(fixture);
  await p.waitForFunction(()=>!document.querySelector('#save').disabled);
  assert.equal(await p.textContent('#success'),'1');
  await press('[data-key=cross]');
  assert.match(await p.textContent('#body'),/Fleuriste · Épuré · Québec · Maquette/);
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await p.selectOption('#market',{label:'Québec'});
  assert.match(await p.textContent('#rate'),/^50\s*%$/);
  const pending=p.waitForEvent('download');
  await press('#save');
  const csv=await readFile(await (await pending).path(),'utf8');
  assert.match(csv,/Fleuriste/);assert.doesNotMatch(csv,/Menuisier/);
  await p.selectOption('#market',{label:'Belgique'});
  assert.equal(await p.textContent('#rate'),'—');
  await press('#clear');assert.equal(await p.textContent('#success'),'—');
  await upload(fixture+'\n'+fixture.split('\n')[1]);
  await p.waitForFunction(()=>document.querySelector('#status').textContent.includes('double'));
  assert(await p.isDisabled('#save'));
  assert.deepEqual(network,[]);assert.deepEqual(errors,[]);
  console.log('PASS',name,width,'px · import, filtre, taux, export, doublons, effacement et fonctionnement hors ligne');
  await p.close();
 }
}finally{await browser.close()}
