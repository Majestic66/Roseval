import fs from 'node:fs/promises';import path from 'node:path';import assert from 'node:assert/strict';import {parse} from 'acorn';
const root=path.resolve('dist');let count=0;const errors=[];
import {catalog} from '../public/assets/metiers.js';
function validTarget(html,pathname,hash) {
  if(pathname==='/' && hash.startsWith('#apercu/'))
    return html.includes('id="apercu"') && catalog.some(job=>hash==='#apercu/'+job.key);
  if(pathname==='/configurateur' && hash.startsWith('#metier=')){
    const params=new URLSearchParams(hash.slice(1).replaceAll('&amp;','&'));
    return html.includes('<option value="'+params.get('metier')+'">') &&
      html.includes('name="kind" value="'+params.get('projet')+'"');
  }
  if(pathname==='/contact' && hash.startsWith('#besoin=')){
    const params=new URLSearchParams(hash.slice(1).replaceAll('&amp;','&'));
    const target=params.get('besoin');
    return target && html.includes('<option value="'+target+'">'+target+'</option>') &&
      (!params.has('metier') || ['restaurant','immobilier'].includes(params.get('metier')));
  }
  return html.includes('id="'+decodeURIComponent(hash.slice(1))+'"');
}
async function walk(dir){for(const e of await fs.readdir(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())await walk(p);else if(e.name.endsWith('.html')&&e.name!=='intro.html')await check(p)}}
async function check(file){count++;const html=await fs.readFile(file,'utf8');const fail=m=>errors.push(path.relative(root,file)+': '+m);if(path.relative(root,file).split(path.sep)[0]!=='observatoire'){
  const tags=html.match(/<script\b[^>]*\bsrc="\/measurement\.js(?:\?[^"]*)?"[^>]*>/g)||[];
  if(tags.length!==1||!html.split('</head>')[0].includes(tags[0]))fail('Balise de mesure absente ou en double dans l’en-tête');
  if(!html.includes('data-cookie-settings'))fail('Préférences de cookies absentes');
  if(html.includes('bzrcdn.openai.com/sdk/oaiq.min.js'))fail('Le pixel doit être chargé par measurement.js après accord');
}
if((html.match(/<h1\b/g)||[]).length!==1)fail('H1 manquant ou multiple');if(!html.includes('<html lang="'+(path.relative(root,file).split(path.sep)[0]==='en'?'en':'fr')+'"'))fail('Langue absente');if(!/<link rel="canonical"/.test(html))fail('Canonical absent');if(!/<meta name="description" content="[^"]+"/.test(html))fail('Description absente');for(const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)){try{JSON.parse(m[1])}catch{fail('JSON-LD invalide')}}for(const m of html.matchAll(/(?:href|src)="(\/[^"#]*)(#[^"]*)?"/g)){const pathname=m[1].split('?')[0],hash=m[2];let target=path.join(root,pathname);if(!path.extname(target)){try{await fs.access(target+'.html');target+='.html'}catch{target=path.join(target,'index.html')}}try{await fs.access(target);if(hash&&path.extname(target)==='.html'){const linked=await fs.readFile(target,'utf8');if(!validTarget(linked,pathname,hash))fail('Ancre absente '+m[0])}}catch{fail('Ressource absente '+pathname)}}}
await walk(root);for(const f of ['src/main.js','public/measurement.js','public/suite/suite.js','public/assets/portfolio.js','src/discovery.mjs'])parse(await fs.readFile(f,'utf8'),{ecmaVersion:'latest',sourceType:'module'});const d=JSON.parse(await fs.readFile('src/content.json','utf8'));assert.equal(d.posts.length,11);assert.equal(d.projects.length,13);assert.equal(d.testimonials.length,4);assert.equal(d.faq.length,8);const portal=await fs.readFile('dist/index.html','utf8');for(const tool of ['/kits','/roseval-plus']) assert.ok(!portal.includes('href="'+tool+'"'));
for(const target of ['/contact','/services','/applications','/concept','/realisations/ap-design','/realisations/fl-renovation','/realisations/dpc-immobilier'])assert.ok(portal.includes('href="'+target+'"'));assert.ok(portal.includes('id="opening-title"'));assert.ok(portal.includes('/assets/roseval-home.css'));const home=await fs.readFile('dist/web/index.html','utf8');assert.ok(!home.includes('id="roseval-intro"'));for(const p of d.projects)assert.ok(home.includes(p.link),p.title);for(const f of d.faq)assert.ok(home.includes(f.question.replaceAll('&','&amp;').replaceAll('"','&quot;')),f.question);assert.ok(!home.includes('49€/mois'));assert.ok(!home.includes('tel:+33700000000'));assert.ok(!/<script[^>]*src="https:\/\/www.googletagmanager.com/.test(home));const daily=(await fs.readdir('src/journal')).filter(name=>name.endsWith('.json'));
const {caseStudies}=await import('../src/case-studies.mjs');
assert.equal(count,46+caseStudies.length+daily.length);
for (const name of daily) {
 const post=JSON.parse(await fs.readFile('src/journal/'+name,'utf8'));
 const page=await fs.readFile('dist/blog/'+post.slug+'/index.html','utf8');
 assert(page.includes('class="rv-quiz"') && page.includes('class="rv-brief"'));
 assert(page.includes('datetime="'+post.date+'"'));
 assert((await fs.readFile('dist/sitemap.xml','utf8')).includes('/blog/'+post.slug+'</loc><lastmod>'+post.date+'</lastmod>'));
}
assert.ok((await fs.readFile('dist/sitemap.xml','utf8')).includes('/blog/prix-creation-site-vitrine'));if(errors.length){console.error(errors.join('\n'));process.exit(1)}console.log('PASS : '+count+' pages (dont 404), liens et ancres internes, ressources locales, JSON-LD, syntaxe JS, inventaire des contenus et consentement par défaut.');

assert.ok(!home.includes('class="kits-promo"'));assert.ok(home.includes('class="studio-project"'));assert.ok(!home.includes('id="art-canvas"'));assert.ok(!home.includes('href="/kits"'));

await import('./check-kits.mjs');

await import("./check-search.mjs");
await import('./check-indexing.mjs');

await import('./check-studio.mjs');

await import('./check-quote.mjs');
await import('./check-showroom.mjs');
await import('./check-seo.mjs');
