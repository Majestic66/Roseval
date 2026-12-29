import fs from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {parse} from 'acorn';
import {caseStudies} from '../src/case-studies.mjs';
import {categories} from '../src/configurator.mjs';
import {business,languages} from '../src/business.mjs';

const read=file=>fs.readFile('dist/'+file);
const html=async slug=>(await read(slug+'/index.html')).toString();
const home=await html('');
const demo=await html('showroom');
const plan=await html('configurateur');
const web=await html('web');
for(const [name,max] of Object.entries({
  'index.html':45,'assets/roseval-home.css':22,'home-entry.js':9,
  'assets/portfolio.js':8,'showroom/index.html':13,'showroom/run.js':8,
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
for(const [name,price] of categories){
  assert(web.includes('<option value="'+price+'">'+name+'</option>'),name);
  assert(plan.includes('name="kind" value="'+price+'"'));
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
console.log('PASS : médias, démos, tarifs, versions linguistiques et budgets de chargement.');
