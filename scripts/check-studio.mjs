import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {mesh, renderer} from '../dist/assets/rose.js';

const page = path => readFile('dist/'+path+'index.html','utf8');
const [home, contact, portfolio, services, blog, concept] = await Promise.all(
  ['', 'contact/', 'realisations/', 'services/', 'blog/', 'concept/'].map(page)
);

for (const html of [home, contact, portfolio, services, blog, concept]) {
  assert.match(html,/href="\/concept"[^>]*>Concepts<\/a>/);
  assert.match(html,/aria-controls="primary"/);
  assert.match(html,/<nav id="primary"/);
  assert.equal((html.match(/aria-current="page"/g) || []).length,1);
  assert.doesNotMatch(html,/\{\{\w+\}\}/);
}
const apps = await page('applications/');
assert(apps.includes('href="/applications" aria-current="page">Applications</a>'));
assert.equal(apps.match(/<a class="rv-screen" href="([^"]+)"/)[1],'/realisations/helpy-express');
assert(apps.includes('href="https://helpy-express.vercel.app/"'));
assert(!apps.includes('/realisations/ap-design') && !apps.includes('bowlingdegramont.vercel.app'));
assert(portfolio.includes('href="/applications"') && portfolio.includes('/realisations/helpy-express'));
assert(concept.includes('href="/concept" aria-current="page">Concepts</a>'));
assert(concept.includes('case-gallery.js') && concept.includes('comparison.js'));
assert.equal((concept.match(/class="concept-media"/g)||[]).length,2);
for (const [stem,original,after] of [
  ['amafolia','amafolia.fr','amafolia-concept.vercel.app'],
  ['gramont','bowlingdegramont.fr','bowlingdegramont.vercel.app']
]) {
  const block = concept.split('<article class="wrap concept" id="'+stem+'">')[1].split('</article>')[0];
  assert(block.includes('href="https://'+after+'/" target="_blank" rel="noopener noreferrer"'));
  assert(block.includes('href="https://'+original+'/"'));
  assert(block.includes('class="shot-viewer"') && block.includes('class="comparison"'));
  assert(block.includes('type="range" min="0" max="100" step="1" value="50"'));
  assert(block.includes('aria-describedby="compare-help-'+stem+'"') && block.includes('id="compare-help-'+stem+'"'));
  const captures = [...block.matchAll(new RegExp('<img src="(/concepts/'+stem+'-[^"]+)"','g'))].map(m=>m[1]);
  assert.equal(new Set(captures).size,4);
  for (const url of captures) assert.equal((await readFile('dist'+url)).toString('ascii',8,12),'WEBP');
  for (const device of ['desktop','phone']) {
    const sources = [...block.matchAll(new RegExp('data-'+device+'="(/concepts/'+stem+'-[^"]+)"','g'))].map(m=>m[1]);
    assert.equal(sources.length,2);
    const pictures = await Promise.all(sources.map(src=>readFile('dist'+src)));
    for (const pic of pictures) assert.equal(pic.toString('ascii',8,12),'WEBP');
    assert(!pictures[0].equals(pictures[1]));
  }
  for(const html of [home,portfolio,apps]) {
    assert(!html.includes(after));
    assert(!html.match(/<a class="rv-screen"[^>]*>\s*<img[^>]*src="\/concepts\//));
  }
  for(const html of [portfolio,apps]) assert(!html.includes('/concepts/'+stem+'-'));
}
assert(home.includes('href="#realisations"') && home.includes('id="realisations"'));
assert(home.includes('id="studio"') && home.includes('href="/#studio"'));
assert(home.indexOf('href="/realisations/ap-design"') < home.indexOf('href="/realisations/fl-renovation"'));
assert(portfolio.includes('id="autres-projets"'));
const {caseStudies} = await import('../src/case-studies.mjs');
const {projects} = JSON.parse(await readFile('src/content.json','utf8'));
for (const html of [home,portfolio]) {
  const links = [...html.matchAll(/<a class="rv-screen" href="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(links.length,projects.length+1);
  assert.equal(new Set(links).size,links.length);
  assert(links.includes('/#logiciel'));
  assert.equal(links[0],'/realisations/yvette-est-unique');
  assert.equal(caseStudies.length,projects.length);
  for(const c of caseStudies) assert(links.includes('/realisations/'+c.slug),c.slug);
  for(const project of projects) {
    assert(html.includes('src="'+project.image+'"'),project.title);
    assert(html.includes('<a class="rv-action" href="'+project.link+'" target="_blank" rel="noopener noreferrer"'),project.title);
  }
  assert(html.includes('data-mode="grid"') && html.includes('data-mode="wheel"'));
}
for (const c of caseStudies) {
  const view=await page('realisations/'+c.slug+'/');
  const project=projects.find(p=>p.title===c.project);
  assert(view.includes('class="button visit-project" href="'+project.link+'"'),c.slug);
  assert(view.includes('class="shot-viewer"') && view.includes('case-gallery.js'),c.slug);
  const screens=[...view.matchAll(/<img src="(\/portfolio\/[^"]+)" width="320" height="180" alt="([^"]+)"/g)];
  assert(screens.length>=3,c.slug);
  const buffers=await Promise.all(screens.map(m=>readFile('dist'+m[1])));
  for(const [i,b] of buffers.entries()) {
    assert(b.toString('ascii',8,12)==='WEBP',c.slug);
    assert(!buffers.slice(0,i).some(prev=>b.equals(prev)),c.slug+' duplicate');
  }
}
const needs = html => Array.from(html.matchAll(/<option(?: [^>]*)?>([^<]+)<\/option>/g), m=>m[1]).sort();
assert.deepEqual(needs(contact),[...needs(home),'Refonte'].sort());
assert.equal(needs(home).length,5);
for (const match of services.matchAll(/href="\/contact\?besoin=([^"]+)"/g)) {
  assert(needs(contact).includes(decodeURIComponent(match[1])));
}
assert.equal((home.match(/<button[^>]* data-tone=/g)||[]).length,3);
assert.match(home,/class="motion"[^>]+aria-label=/);
assert.match(home,/src="\/assets\/rose-cristal.webp"/);
assert.equal(renderer({getContext:()=>null}),null);
for (const [cols, rows] of [[52,26],[68,34]]) {
  const [positions, indices] = mesh(cols,rows);
  assert.equal(indices.length,22*cols*rows*6);
  assert(positions.every(Number.isFinite));
  assert(indices.every(i => i < positions.length/9));
  for (let i=0; i<positions.length; i+=9) {
    const length = Math.hypot(positions[i+3],positions[i+4],positions[i+5]);
    assert(Math.abs(length-1) < .001);
    const radius = Math.hypot(1.035*positions[i],1.035*positions[i+1], Math.abs(positions[i+2])+.035);
    assert(radius*.9 < 1, 'Une rotation peut couper un pétale');
  }
}
console.log('PASS : Roseval, navigation, projets, choix du devis, géométrie 3D sur petit et grand écran et repli sans WebGL.');

// Opening is exclusive to the front page. No intro on anchor visits, internal
// navigation, history restores or with reduced motion. Verify both fail-safes.
const {runInNewContext} = await import('node:vm');
const boot = home.match(/<script>([\s\S]*?root\.dataset\.opening[\s\S]*?)<\/script>/)[1];
assert.match(home,/class="opening-skip"/);
assert.match(home,/class="opening-logo"[^>]+><g>\s*<g [^>]+><ellipse/);
for (const html of [contact,portfolio,services,blog]) assert(!html.includes('opening-logo'));
function visit({type='navigate',referrer='',hash='',reduce=false}={}) {
  const timers = [];
  const dataset = {};
  runInNewContext(boot, {
    document:{referrer,documentElement:{dataset}},
    location:{hash,origin:'https://rosevaldesign.com'},
    performance:{getEntriesByType:()=>[{type}]},
    matchMedia:()=>({matches:reduce}), setTimeout:fn=>timers.push(fn)
  });
  return {dataset,timers};
}
for (const options of [{type:'back_forward'},{referrer:'https://rosevaldesign.com/services'},{hash:'#studio'},{reduce:true}]) {
  assert.equal(visit(options).dataset.opening,undefined);
}
const first = visit();
assert.equal(first.dataset.opening,'waiting');
first.timers[0]();
assert.equal(first.dataset.opening,undefined);
const replay = visit({type:'reload'});
assert.equal(replay.dataset.opening,'waiting');
replay.dataset.opening='bloom';
replay.timers[0]();
assert.equal(replay.dataset.opening,'bloom');
replay.timers[1]();
assert.equal(replay.dataset.opening,undefined);
for (let i=0;i<8;i++) {
  const sheet = await readFile('dist/assets/opening/bloom'+i+'.webp');
  assert.equal(sheet.toString('ascii',8,12),'WEBP');
}
console.log('PASS : ouverture, accès direct, retour, réduction des animations et 48 images de secours.');

// Keep the shortcuts, the petal navigation and on-demand previews in sync.
const {suite} = await import('../src/suite.mjs');
const {data} = await import('../src/templates.mjs');
assert.deepEqual(suite.map(a=>a.key).sort(),['architect','designer','studio']);
const ids=[...home.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(ids).size,ids.length);
for(const link of home.matchAll(/<a\b[^>]* href="#([^"]+)"/g)) assert(ids.includes(link[1]),link[1]);
assert.equal((home.match(/class="leaf"/g)||[]).length,5);
const destinations=[...home.matchAll(/class="button enter" href="([^"]+)"/g)].map(m=>m[1]);
assert.deepEqual(destinations,['#univers','#sites','#applications','#jeux','/concept']);
const kinds = [...home.matchAll(/class="rv-slide" data-kind="([^"]+)"/g)].map(m=>m[1]);
assert.deepEqual([...new Set(kinds)].sort(),['applications','jeux','sites']);
assert.equal(kinds.length,projects.length+1);
const summaries = await Promise.all(['llms.txt','llms-full.txt'].map(file=>readFile('dist/'+file,'utf8')));
for(const copy of summaries) assert(!/roseval[ -]assistant/i.test(copy));
for(const app of suite) {
  assert(home.includes('href="/#'+app.id+'"') && home.includes('href="#'+app.id+'"'));
  assert(home.includes('aria-controls="panel-'+app.key+'"') && ids.includes('panel-'+app.key));
  assert(home.includes('rel="noopener noreferrer" href="'+app.url+'"'));
  const preview='/suite/'+app.key+'-ui.webp';
  assert(home.includes('href="'+preview+'"') && !home.includes('src="'+preview+'"'));
  assert.equal((await readFile('dist'+preview)).toString('ascii',8,12),'WEBP');
  for(const copy of summaries) assert(copy.includes(app.url));
}
assert(!home.includes('<iframe'));
for(const post of data.posts.slice(0,3)) assert(home.includes('href="/blog/'+post.slug+'"'));
console.log('PASS : cinq univers, filtres, trois outils, aperçus locaux et derniers articles.');
