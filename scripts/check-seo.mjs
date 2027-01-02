import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {languages} from '../src/business.mjs';

const origin='https://rosevaldesign.com';
const map=await fs.readFile('dist/sitemap.xml','utf8');
const pages=new Set([...map.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]));
const expected=new Map();
for(const [fr,en] of Object.entries(languages)){
  const links={fr:origin+fr,en:origin+en,'x-default':origin+fr};
  for(const path of [fr,en]){
    assert(pages.has(origin+path) && !expected.has(origin+path),path);
    expected.set(origin+path,links);
  }
}
assert.equal(expected.size,10,'Cinq paires de traduction attendues');
const apps=[];
const marks=await fs.readFile('dist/assets/marks.svg','utf8');
const shapes=new Set([...marks.matchAll(/<g id="([^"]+)"/g)].map(m=>m[1]));
assert(shapes.size>0);
const budgets=new Map([['/',90000],['/configurateur',19500],['/concept',28500],
  ['/showroom',22500],['/realisations',36500],['/applications',28000]]);
for(const url of pages){
  const route=new URL(url).pathname;
  const html=await fs.readFile('dist'+route+'/index.html','utf8');
  if(budgets.has(route)){
    assert(Buffer.byteLength(html)<=budgets.get(route),'Budget HTML dépassé sur '+route);
    const used=[...html.matchAll(/<use href="\/assets\/marks\.svg#([^"]+)"/g)];
    assert(used.length>0,route);
    for(const [,id] of used)assert(shapes.has(id),route+' #'+id);
  }
  const head=html.split('</head>')[0];
  const lang=html.match(/<html lang="([^"]+)"/)[1];
  const tags=[...head.matchAll(/<link\b[^>]*\bhreflang="([^"]+)"[^>]*>/gi)];
  assert.equal(tags.length,(html.match(/\shreflang=/gi)||[]).length,url);
  const links={};
  for(const [tag,key] of tags){
    assert(tag.includes('rel="alternate"') && !Object.hasOwn(links,key),url+' '+key);
    const target=tag.match(/\shref="([^"]+)"/)[1];
    assert(pages.has(target),target);
    links[key]=target;
  }
  assert.deepEqual(links,expected.get(url)||{},url);
  if(tags.length)assert.equal(links[lang],url,url);
  assert(!/href="\/(?:contact|configurateur)?\?(?:metier|besoin)=/.test(html),url);
  assert(head.includes('rel="canonical" href="'+url+'"'),url);
  const [block,...others]=[...head.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  assert(block && !others.length,url);
  const data=JSON.parse(block[1]),graph=data['@graph'];
  assert.equal(data['@context'],'https://schema.org');
  const ids=new Set();
  for(const n of graph){
    if(n['@id']){assert(!ids.has(n['@id']),url);ids.add(n['@id']);}
    assert(n['@type'] && n['@type']!=='ProfessionalService',url);
  }
  function validate(n){
    if(!n || typeof n!=='object')return;
    if(n['@id'] && !n['@type'])assert(ids.has(n['@id']),url+' '+n['@id']);
    if(n['@id'])assert.equal(new URL(n['@id']).protocol,'https:');
    if(/^(Web|Software)Application$/.test(n['@type'])){
      assert(route.startsWith('/outils/') && n.name && n.url && n.applicationCategory && n.publisher,url);
      apps.push(route);
    }
    for(const child of Object.values(n))validate(child);
  }
  validate(graph);
  const single=type=>{
    const nodes=graph.filter(n=>n['@type']===type);
    assert.equal(nodes.length,1,url+' '+type);
    return nodes[0];
  };
  const page=single('WebPage');
  assert.equal(page.url,url);
  assert.equal(page.inLanguage.split('-')[0],lang);
  assert(single('WebSite').inLanguage.includes(page.inLanguage));
  assert.equal(single('LocalBusiness')['@id'],origin+'/#organization');
  if(url!==origin+'/'){
    const trail=single('BreadcrumbList').itemListElement;
    assert.equal(trail.at(-1).item,url);
    assert.equal(new Set(trail.map(t=>t.item)).size,trail.length);
    trail.forEach((t,i)=>assert(t.position===i+1 && t.name && pages.has(t.item),url));
  }
  if(route.startsWith('/blog/')){
    const post=single('BlogPosting');
    assert(post.headline && post.author.name && post.image && post.datePublished && post.mainEntityOfPage===url,url);
  }
  for(const n of graph.filter(n=>n['@type']==='Service')){
    assert(n.name && n.url===url && n.provider['@id']===origin+'/#organization',url);
    assert.equal(page.mainEntity['@id'],n['@id']);
  }
}
assert.equal(apps.length,4);
console.log('PASS : '+pages.size+' graphes JSON-LD, cinq paires FR/EN réciproques et liens personnalisés.');
console.log('À vérifier pour les résultats enrichis logiciels (prix et avis non attestés) : '+apps.join(', '));
