import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {mesh, renderer} from '../dist/assets/rose.js';

const page = path => readFile('dist/'+path+'index.html','utf8');
const [home, contact, portfolio, services, blog] = await Promise.all(
  ['', 'contact/', 'realisations/', 'services/', 'blog/'].map(page)
);

for (const html of [home, contact, portfolio, services, blog]) {
  assert.match(html,/aria-controls="primary"/);
  assert.match(html,/<nav id="primary"/);
  assert.equal((html.match(/aria-current="page"/g) || []).length,1);
  assert.doesNotMatch(html,/\{\{\w+\}\}/);
}
assert(home.includes('href="#realisations"') && home.includes('id="realisations"'));
assert(home.includes('id="studio"') && home.includes('href="/#studio"'));
assert(home.indexOf('href="/realisations/ap-design"') < home.indexOf('href="/realisations/fl-renovation"'));
assert(portfolio.includes('id="autres-projets"'));
const {caseStudies} = await import('../src/case-studies.mjs');
const {projects} = JSON.parse(await readFile('src/content.json','utf8'));
for (const html of [home,portfolio]) {
  const links = [...html.matchAll(/<a class="rv-slide" draggable="false" href="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(links.length,projects.length+1);
  assert.equal(new Set(links).size,links.length);
  assert(links.includes('/#logiciel'));
  for(const c of caseStudies) assert(links.includes('/realisations/'+c.slug),c.slug);
  assert.equal(links.filter(href=>href.startsWith('/realisations/')).length,caseStudies.length);
  assert.equal(links.filter(href=>href.startsWith('https://')).length,projects.length-caseStudies.length);
  for (const project of projects) assert(html.includes('src="'+project.image+'"'),project.title);
  assert(html.includes('data-mode="grid"') && html.includes('data-mode="wheel"'));
}
const needs = html => Array.from(html.matchAll(/<option(?: [^>]*)?>([^<]+)<\/option>/g), m=>m[1]).sort();
assert.deepEqual(needs(contact),needs(home));
assert.equal(needs(home).length,5);
for (const match of services.matchAll(/href="\/contact\?besoin=([^"]+)"/g)) {
  assert(needs(contact).includes(decodeURIComponent(match[1])));
}
assert.equal((home.match(/data-tone=/g)||[]).length,3);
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
