import fs from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {parse} from 'acorn';
import {caseStudies} from '../src/case-studies.mjs';
import {categories} from '../src/configurator.mjs';
import {catalog,normalize} from '../public/assets/metiers.js';
import {business,languages,sampleJob} from '../src/business.mjs';

const read=file=>fs.readFile('dist/'+file);
const html=async slug=>(await read(slug+'/index.html')).toString();
const home=await html('');
const demo=await html('showroom');
const plan=await html('configurateur');
const web=await html('web');
for(const [name,max] of Object.entries({
  'index.html':45,'assets/roseval-home.css':22,'home-entry.js':9,
  'assets/portfolio.js':8,'showroom/index.html':13,'showroom/run.js':8,
  'assets/preview.js':8,'assets/preview.css':7,'assets/metiers.js':15,
  'showroom/style.css':7,'showroom/config.js':5
})){
  const bytes=gzipSync(await read(name)).length;
  assert(bytes<=max*1024,name+' dépasse le budget compressé de '+max+' Kio');
}
for(const f of ['showroom/run.js','showroom/config.js','assets/portfolio.js','home-entry.js']){
  parse((await read(f)).toString(),{ecmaVersion:'latest',sourceType:'module'});
}
for(const key of ['architect','designer','studio','lanevo','jeux','web']){
  assert(home.includes('href="/showroom#'+key+'"'),key);
  assert(demo.includes('data-room="'+key+'"')&&demo.includes('id="'+key+'"'));
}
assert(!/\bsrc="\/showroom\//.test(home),'Une démo charge des médias pendant l’ouverture');
assert(!/\bsrc="[^"]+\.mp4"/.test(demo));
assert(demo.includes('width="1536" height="1024"'));
const photo=await read('showroom/cuisine.webp');
assert.equal(photo.toString('ascii',8,12),'WEBP');
assert(photo.length<300*1024);
for(const file of ['showroom/pulsar.mp4',...caseStudies.map(c=>'showroom/films/'+c.slug+'.mp4'),'showroom/films/lanevo.mp4']){
  const video=await read(file);
  assert.equal(video.toString('ascii',4,8),'ftyp',file);
  assert(video.indexOf('moov')>0&&video.indexOf('moov')<video.indexOf('mdat'),file);
  assert(video.length<(file.endsWith('pulsar.mp4')?680:420)*1024,file);
}
for(const c of caseStudies){
  const detail=await html('realisations/'+c.slug);
  assert(/<h2>Le résultat<\/h2><p>(?!undefined).{30,}<\/p>/.test(detail),c.slug);
  assert(home.includes('data-movie="/showroom/films/'+c.slug+'.mp4"'));
}
for(const [name] of categories){
  assert(web.includes('<option value="'+name+'">'+name+'</option>'),name);
  assert(plan.includes('name="kind" value="'+name+'"'));
}
for(const [fr,en] of Object.entries(languages)){
  for(const url of [fr,en]){
    const page=await html(url.slice(1));
    for(const [lang,target] of [['fr',fr],['en',en]]){
      assert(page.includes('hreflang="'+lang+'" href="https://rosevaldesign.com'+target+'"'));
    }
  }
}
for(const [,,url] of business)assert((await html('services')).includes('href="'+url+'"'));
console.log('PASS : médias, démos, formulaire, versions linguistiques et budgets de chargement.');

// Commercial pages, offer metadata, and the editable enquiry should stay price-free.
assert(home.includes('data-preview') && home.includes('id="apercu"'));
assert(home.includes('class="text-link discover"') && home.includes('id="corolla"'));
assert.equal((home.match(/id="contact-form"/g)||[]).length,1);
assert(home.includes('name="message"') && home.includes('name="email"'));
parse((await read('assets/preview.js')).toString(),{ecmaVersion:'latest',sourceType:'module'});
for(const file of ['index.html','web/index.html','services/index.html','contact/index.html',
 'configurateur/index.html','en/services/index.html','creer-site-web/index.html',
 'identite-visuelle-toulouse/index.html','creation-site-web-toulouse/index.html',
 'devis-site-internet-artisan/index.html','en/web-design-for-trades/index.html',
 'blog/prix-creation-site-vitrine/index.html','blog/creation-site-internet-pas-cher-toulouse/index.html',
 'blog/refonte-site-internet-artisan-occitanie/index.html','llms.txt','showroom/config.js','assets/main.js','assets/preview.js','assets/metiers.js']){
 const body=(await read(file)).toString();
 assert(!/€|&euro;|\bpriceCurrency\b|\bpriceRange\b|\d+\s*(?:HT|euros?)\b/i.test(body),file);
}
console.log('PASS : aperçu, message et pages commerciales sans prix.');

// Job selection stays usable without preloading the photos or exposing personal data.
const names=new Set(catalog.map(job=>job.key));
assert(names.size===catalog.length && names.size>=301);
assert(new Set(catalog.map(job=>job.group)).size>=25);
assert.equal(new Set(catalog.map(job=>job.flow)).size,15);
assert.equal(normalize('Québec · Genève · Liège'),'quebec geneve liege');
for(const key of Object.values(sampleJob))assert(names.has(key),key);
const groups=(await import('../dist/showroom/jobs.js')).default;
const jobs=new Map(groups.flatMap(([,items])=>items.map(([id,text,ref])=>[id,[text,ref]])));
assert.equal(jobs.size,catalog.length-1);
assert(plan.includes('id="industry"') && (await read('showroom/config.js')).toString().includes('./jobs.js'));
assert(gzipSync(await read('showroom/jobs.js')).length < 6000);
for(const {key,title,items,ref,label} of catalog){
 assert(key && title && items.length===3 && items.every(Boolean),key);
 if(key!=='autre-activite')assert.deepEqual(jobs.get('job-'+key),[label,ref],key);
}
assert(!home.includes('src="/metiers/'));
for(const image of new Set(catalog.map(job=>job.image))){
 const bytes=await read(image.slice(1));
 assert.equal(bytes.toString('ascii',8,12),'WEBP',image);
 assert(bytes.length<300*1024,image);
}
for(const place of ['France','Belgique','Suisse','Québec','Maroc']){
 for(const page of [home,await html('contact'),web])assert(page.replace(/<script[^>]*>[\s\S]*?<\/script>/g,'').includes(place),place);
}
console.log('PASS : catalogue des métiers, illustrations à la demande et couverture internationale.');
