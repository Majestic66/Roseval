import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
const sitemap=await fs.readFile('dist/sitemap.xml','utf8');
const urls=[...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
assert.equal(new Set(urls).size,urls.length,'Sitemap sans doublons');
const {caseStudies}=await import('../src/case-studies.mjs');
for(const route of ['/logiciel-metier-sur-mesure','/devis-site-internet-artisan','/en/web-design-for-trades','/creer-site-web'])assert(urls.includes(route),route);
assert(urls.includes('/concept'));
assert(urls.includes('/applications'));
assert.equal(urls.length,44+caseStudies.length+(await fs.readdir('src/journal')).filter(f=>f.endsWith('.json')).length);
const titles=new Set(),descriptions=new Set(), journalLinks=new Set();
for(const url of urls){
 const file=path.join('dist',url,'index.html');
 const html=await fs.readFile(file,'utf8');
 assert(!/Roseval\s*(Kits|\+)|\/(kits|roseval-plus)\b|\/outils\/(generateur-|kit-lancement)/i.test(html),url);
 assert(html.includes('name="twitter:image:alt"'),url);
 if(!url.startsWith('/blog'))for(const m of html.matchAll(/href="\/blog\/([^"#?]+)"/g))journalLinks.add(m[1]);
 assert(!/roseval[ -]assistant|assistant-dialog|data-open-assistant|href="\/?#assistant"/i.test(html),'Ancien assistant '+url);
 const title=html.match(/<title>(.*?)<\/title>/s)?.[1];
 const description=html.match(/<meta name="description" content="([^"]*)"/)?.[1];
 assert(title&&!titles.has(title),'Titre unique : '+url);titles.add(title);
 assert(description&&!descriptions.has(description),'Description unique : '+url);descriptions.add(description);
 assert.equal((html.match(/rel="canonical"/g)||[]).length,1,url);
 assert(html.includes('rel="canonical" href="https://rosevaldesign.com'+url+'"'),url);
 assert(!/name="robots" content="[^"]*noindex/.test(html),url);
 for(const key of ['og:title','og:description','og:url','og:image'])assert(html.includes('property="'+key+'"'),key+' '+url);
 const graphs=[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(m=>JSON.parse(m[1])['@graph']||[]);
 assert(graphs.some(n=>n['@type']==='WebPage'&&n.url==='https://rosevaldesign.com'+url),'WebPage '+url);
 if(url.startsWith('/outils/'))assert(graphs.some(n=>['SoftwareApplication','WebApplication'].includes(n['@type'])),'Application '+url);
}
for(const slug of ['creer-affiche-ia-identite-visuelle','definition-importance-seo','eviter-doubles-reservations-planning','pourquoi-avoir-site-web-2026'])assert(journalLinks.has(slug),slug);
assert((await fs.readFile('dist/intro.html','utf8')).includes('noindex, follow'));
assert((await fs.readFile('dist/404.html','utf8')).includes('noindex, follow'));
for(const old of ['kits','roseval-plus','outils/roseval-assistant','suite/assistant.svg','suite/assistant-ui.webp'])await assert.rejects(fs.access('dist/'+old));
for(const key of ['roseval-studio','roseval-designer','roseval-architect','lanevo'])assert(urls.includes('/outils/'+key));
console.log('PASS : '+urls.length+' URL canoniques, titres et descriptions uniques, données structurées, aperçus sociaux et sitemap.');

// Project pages and revised articles must remain reachable with truthful dates and semantic content.
for(const slug of ['fl-renovation','dpc-immobilier','ap-design']){
 const page=await fs.readFile('dist/realisations/'+slug+'/index.html','utf8');
 assert(page.includes('<h2>Le besoin</h2>')&&page.includes('<h2>Le travail réalisé</h2>'));
 assert(sitemap.includes('/realisations/'+slug));
 assert((await fs.readFile('dist/web/index.html','utf8')).includes('href="/realisations/'+slug+'"'));
}
for(const slug of ['beat-hunter','immo-inspect-express','ljdc']){
 const html=await fs.readFile('dist/realisations/'+slug+'/index.html','utf8');
 const c=caseStudies.find(c=>c.slug===slug);
 const project=JSON.parse(await fs.readFile('src/content.json','utf8')).projects.find(p=>p.title===c.project);
 assert(html.includes('src="'+project.image+'"'),slug);
 assert(html.includes('href="'+project.link+'"'),slug);
 assert(html.includes('property="og:image" content="https://rosevaldesign.com'+project.image+'"'),slug);
 assert(html.includes('Architecture et compétences'),slug);
 assert(!html.includes('<h2>Le retour du client</h2>'),slug);
 assert(sitemap.includes('/realisations/'+slug+'</loc>'),slug);
}
for(const slug of ['seo-local-toulouse-2026','prix-creation-site-vitrine','creation-site-internet-pas-cher-toulouse','refonte-site-internet-artisan-occitanie']){
 const html=await fs.readFile('dist/blog/'+slug+'/index.html','utf8');
 assert(html.includes('aria-label="Sommaire de l’article"'));
 const modified=slug==='seo-local-toulouse-2026'?'2026-09-29':'2026-12-31';
 assert(html.includes('Mis à jour le '+modified.split('-').reverse().join('/')));
 assert(html.includes('"dateModified":"'+modified+'"'));
 assert(sitemap.includes('/blog/'+slug+'</loc><lastmod>'+modified+'</lastmod>'));
}
const servicePage=await fs.readFile('dist/web/index.html','utf8');
assert(servicePage.includes('<title>Freelance web | Création de sites et SEO'));
for(const place of ['France','Belgique','Suisse','Québec','Maroc'])assert(servicePage.includes(place));
assert((await fs.readFile('src/main.js','utf8')).includes("location.href='/web#contact'"));
console.log('PASS : réalisations liées, dates de mise à jour cohérentes, articles structurés et parcours devis direct.');
