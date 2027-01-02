import {compactIllustrations,writeIllustrations} from './visual-assets.mjs';
import {sectorRoutes,englishRoutes} from '../src/business.mjs';
import {jobGroups} from '../src/configurator.mjs';
import {suite} from '../src/suite.mjs';
import {isEditorialPage, studioPage, studioRoutes} from '../src/studio.mjs';
import {buildCasePages} from '../src/case-studies.mjs';
import {buildSearchPages,enhanceSearch} from '../src/search-pages.mjs';
import {writeProducts,improveSearch,journalTitle} from '../src/discovery.mjs';
import {protectPreview} from './indexing.mjs';
import fs from 'node:fs/promises';import path from 'node:path';import {build,transform} from 'esbuild';import {portableFiles} from './portable-files.mjs';
import {fullHome,page,data,journal,article,esc} from '../src/templates.mjs';
await fs.rm('dist',{recursive:true,force:true});
await fs.mkdir('dist/assets',{recursive:true});await fs.cp('public','dist',{recursive:true,filter:src=>!['public/kits','public/roseval-plus','public/suite/assistant.svg','public/suite/assistant-ui.webp'].includes(src)});
await fs.mkdir('dist/assets/type',{recursive:true});
for (const suffix of ['.woff2','-LICENSE.txt']) {
  const name='cormorant-garamond'+suffix;
  await fs.copyFile('public/roseval-plus/fonts/'+name,'dist/assets/type/'+name);
}
await fs.copyFile('src/style.css','dist/assets/style.css');await fs.copyFile('src/universes.css','dist/assets/universes.css');

await fs.writeFile('dist/showroom/jobs.js','export default '+JSON.stringify(jobGroups)+';');
// Only the interactive rose is used on the homepage.
await build({entryPoints:['public/home-entry.js'],bundle:true,external:['/assets/*'],format:'esm',outfile:'dist/home-entry.js',minify:true,target:'es2022'});
await build({absWorkingDir:process.cwd(),tsconfigRaw:{compilerOptions:{}},entryPoints:[path.resolve('src/main.js')],plugins:[portableFiles],bundle:true,splitting:true,format:'esm',outdir:'dist/assets',minify:true,target:'es2022',entryNames:'[name]',chunkNames:'chunk-[hash]'});
// Compress delivery code in dist only. Keep the sources and the GPU renderer intact.
for (const file of ['assets/roseval-home.css','showroom/style.css','showroom/config.css','showroom/config.js','showroom/run.js','assets/portfolio.js','suite/suite.js']){
  const loader=path.extname(file).slice(1);
  const target='dist/'+file;
  const {code}=await transform(await fs.readFile(target,'utf8'),{loader,minify:true,target:'es2022'});
  await fs.writeFile(target,code);
}
const urls=[];async function write(url,options){const dir=path.join('dist',url);await fs.mkdir(dir,{recursive:true});await fs.writeFile(path.join(dir,'index.html'),(studioRoutes.has(url) || isEditorialPage(url) || url.startsWith('/realisations/') ? studioPage : page)({...options,url}));urls.push(url)}
for (const [url, options] of studioRoutes) await write(url,options);
// Cache section rules independently while keeping thumbnails out of the critical path.
{
  const files = ['/lanevo/section.css','/terrain.css','/assets/portfolio.css','/suite/suite.css'];
  const styles = await Promise.all(files.map(file=>fs.readFile('dist'+file,'utf8')));
  const previews = [];
  styles[2] = styles[2].replace(/^\.rv-screen\[data-preview=.*$/gm, rule=>{
    previews.push(rule);
    return '';
  });
  const {code} = await transform(styles.join('\n'),{loader:'css',minifyWhitespace:true});
  const file = 'dist/index.html';
  let home = await fs.readFile(file,'utf8');
  for(const href of files) {
    home = home.replace(/<link rel="stylesheet" href="([^"]+)">/g,
      (link,url)=>url.split('?')[0]===href?'':link);
  }
  if(previews.length){
    await fs.writeFile('dist/assets/portfolio-previews.css',previews.join('\n'));
    home = home.replace('</head>',`<link rel="stylesheet" href="/assets/portfolio-previews.css?v=psi6" media="print" onload="this.onload=null;this.media='all'"></head>`);
  }
  await fs.writeFile('dist/assets/home-sections.css',code);
  await fs.writeFile(file,home.replace('</head>','<link rel="stylesheet" href="/assets/home-sections.css?v=seo2"></head>'));
}

await write('/web',{body:fullHome(),title:'Freelance web | Création de sites et SEO | Roseval Design',description:'Sites web sur mesure, SEO local et identité visuelle. Travaillez à distance avec Antonny en France, en Belgique, en Suisse, au Québec, au Maroc ou ailleurs.',schema:[{'@type':'FAQPage',mainEntity:data.faq.map(f=>({'@type':'Question',name:f.question,acceptedAnswer:{'@type':'Answer',text:f.answer}}))}]});
const breadcrumb=(name,url)=>({'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Accueil',item:'https://rosevaldesign.com/'},{'@type':'ListItem',position:2,name,url:'https://rosevaldesign.com'+url,item:'https://rosevaldesign.com'+url}]});
await write('/blog',{body:journal(),title:'Journal web, logiciel, code, no-code, IA et design | Roseval Design',description:'Conseils pratiques du studio Roseval Design à Toulouse. Développement web et logiciel, code, no-code, IA et design avec exemples et sources.',schema:[breadcrumb('Journal','/blog')]});
for(const p of data.posts){const url='/blog/'+p.slug;await write(url,{body:article(p),title:journalTitle(p),description:p.excerpt,schema:[{'@type':'BlogPosting','@id':'https://rosevaldesign.com'+url,headline:p.title,description:p.excerpt,datePublished:p.date,...(p.dateModified?{dateModified:p.dateModified}:{}),articleSection:p.category,keywords:p.tags,...(p.studioJournal?{citation:p.sources.map(s=>s.url),wordCount:p.content.trim().split(/\s+/).length}:{}),author:p.studioJournal?{'@type':'Organization','@id':'https://rosevaldesign.com/#organization',name:'Roseval Design',url:'https://rosevaldesign.com/'}:{'@type':'Person','@id':'https://rosevaldesign.com/#antonny',name:'Antonny Freval Ros',url:'https://rosevaldesign.com/#studio'},publisher:{'@id':'https://rosevaldesign.com/#organization'},image:new URL(p.image,'https://rosevaldesign.com').href,mainEntityOfPage:'https://rosevaldesign.com'+url,inLanguage:'fr-FR'}, {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Accueil',item:'https://rosevaldesign.com/'},{'@type':'ListItem',position:2,name:'Journal',item:'https://rosevaldesign.com/blog'},{'@type':'ListItem',position:3,name:p.title,item:'https://rosevaldesign.com'+url}]}]})}
const titles={'mentions-legales':'Mentions légales','politique-confidentialite':'Politique de confidentialité','politique-cookies':'Politique des cookies'};
for(const [slug,body]of Object.entries(data.legal)){await write('/'+slug,{body:'<article class="section wrap legal"><a class="back-link" href="/">← Retour au site</a>'+body+'</article>',title:titles[slug]+' | Roseval Design',description:titles[slug]+' de Roseval Design, studio de création web à Toulouse. Informations et contact : roseval.design@gmail.com.',schema:[breadcrumb(titles[slug],'/'+slug)]})}
await fs.writeFile('dist/404.html',studioPage({body:'<section class="section wrap"><p class="eyebrow">404 / PAGE INTROUVABLE</p><h1 class="page-title">On a perdu<br>le fil.</h1><p>Cette page n’existe pas ou a été déplacée.</p><a class="button primary" href="/">Revenir au studio ↗</a></section>',title:'Page introuvable | Roseval Design',description:'Retrouvez le studio Roseval Design.',url:'/404',noindex:true}));
await buildSearchPages(write);
await writeProducts(write);
await buildCasePages(write,data,esc);
// The studio homepage already includes its own SEO metadata and layout.
await enhanceSearch(urls.filter(url=>url!=='/'));
const origin = 'https://rosevaldesign.com';
const xml = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const posts = new Map(data.posts.map(p => ['/blog/'+p.slug,p]));
const latest = [...posts.values()].map(p => p.dateModified || p.date).sort().at(-1);
const entries = [];
const pageNames = new Map(); let studioInfo;
if (new Set(urls).size !== urls.length) throw Error('URL en double');
for (const url of urls) {
  const file = path.join('dist',url,'index.html');
  let html = await fs.readFile(file,'utf8');
  const canonical = origin+url;
  html=improveSearch(url,html);
  if(['/', '/applications','/realisations','/configurateur','/showroom','/concept'].includes(url)){
    html=compactIllustrations(html);
  }
  if (!html.includes('rel="canonical" href="'+canonical+'"') || /name="robots" content="[^"]*noindex/i.test(html))
    throw Error('Page non canonique ou non indexable : '+url);
  const post = posts.get(url);
  const modified = post ? post.dateModified || post.date : url === '/blog' ? latest : null;
  const images = new Set();
  for (const [,src] of html.matchAll(/<img\b[^>]*?\ssrc="(\/[^"]+)"/gi)) {
    if (!(post && src === post.image || url==='/showroom' && src.startsWith('/showroom/') || url.startsWith('/realisations/') && /^\/(portfolio|lanevo)\//.test(src) ||
          url === '/concept' && src.startsWith('/concepts/') ||
          (url==='/outils'||url.startsWith('/outils/')) && /^\/(suite|lanevo)\//.test(src) ||
          ['/', '/realisations','/applications'].includes(url) && /^\/(portfolio|lanevo)\//.test(src))) continue;
    const image = new URL(src,origin);
    if (image.origin !== origin) continue;
    await fs.access(path.join('dist',image.pathname));
    images.add(image.href);
  }
  entries.push('<url><loc>'+xml(canonical)+'</loc>'+
    (modified ? '<lastmod>'+xml(modified)+'</lastmod>' : '')+
    [...images].map(src => '<image:image><image:loc>'+xml(src)+'</image:loc></image:image>').join('')+'</url>');

  const ref = id => ({'@id':id});
  html = html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,(tag,json) => {
    const schema = JSON.parse(json);
    for (const item of schema["@graph"] || []) {
      if (item["@type"] === "WebPage" && item.name) pageNames.set(url,item.name.replace(/ *[|] Roseval Design$/, ""));
      if (url === "/" && item["@id"] === origin+"/#organization") studioInfo = item;
    }
    for (const node of schema['@graph'] || []) {
      if (node['@type'] === 'WebSite') {
        node.publisher = ref(origin+'/#organization');
        node.inLanguage = ['fr-FR','en'];
      }
      if (node['@id']===origin+'/#organization' && url!=='/' && url!=='/web') delete node.hasOfferCatalog;
      if (node['@type'] !== 'WebPage') continue;
      node['@id'] = canonical+'#webpage';
      node.isPartOf = ref(origin+'/#website');
      node.inLanguage = url==='/en'||url.startsWith('/en/')?'en':'fr-FR';
      if (url === '/') node.mainEntity = ref(origin+'/#organization');
      if (post) node.mainEntity = ref(canonical);
      if (url.startsWith('/realisations/')) node.mainEntity = ref(canonical+'#project');
      if (images.size) node.primaryImageOfPage = {'@type':'ImageObject',url:[...images][0]};
      if (modified) node.dateModified = modified;
      if (url === '/blog') {
        node.mainEntity = {'@type':'Blog',name:'Journal Roseval Design',url:canonical,
          publisher:ref(origin+'/#organization'),blogPost:[...posts].map(([route,p]) =>
            ({'@type':'BlogPosting','@id':origin+route,url:origin+route,headline:p.title,datePublished:p.date}))};
      }
    }
    return '<script type="application/ld+json">'+JSON.stringify(schema).replaceAll('<','\\u003c')+'</script>';
  });
  await fs.writeFile(file,html);
}
await writeIllustrations();
await fs.writeFile('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n'+
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'+
  entries.join('\n')+'\n</urlset>');
await fs.writeFile('dist/robots.txt','User-agent: *\nAllow: /\n\nSitemap: https://rosevaldesign.com/sitemap.xml\n');
// Use the same versioned icons across the studio, journal and product pages.
// Rebuild the public Markdown directory from the same pages as the sitemap.
const clean = value => String(value).replace(/\s+/g,' ').trim().replace(/[\\[\]]/g,'\\$&');
const guide = ['# Roseval Design','',
  '> Studio numérique des professionnels de terrain, fondé par Antonny Freval Ros à Toulouse. Accompagnement à distance en français en France, en Belgique, en Suisse, au Québec, au Maroc et ailleurs. Création de sites vitrines et e-commerce, référencement SEO et GEO, identité visuelle et logiciels métier.',''];
function section(title, routes) {
  const links = routes.filter(route => urls.includes(route)).map(route => {
    const post = posts.get(route);
    const label = post?.title || pageNames.get(route) || route;
    return '- ['+clean(label)+']('+origin+route+')'+(post ? ' — '+post.date : '');
  });
  if (links.length) guide.push('## '+title,'',...links,'');
}
section('Studio et contact',['/','/contact','/web','/showroom','/configurateur']);
section('Par métier',sectorRoutes.map(([url])=>url));
section('English',englishRoutes.map(([url])=>url));
if (studioInfo?.email) guide.push('Contact professionnel — '+studioInfo.email+' · '+(studioInfo.telephone || ''),'');
section('Prestations',['/services','/creer-site-web','/logiciel-metier-sur-mesure','/devis-site-internet-artisan','/en/web-design-for-trades','/creation-site-web-toulouse','/referencement-local-toulouse','/identite-visuelle-toulouse','/applications']);
for (const offer of studioInfo?.hasOfferCatalog?.itemListElement || []) {
  if (offer.itemOffered?.name && offer.description) guide.push('- '+clean(offer.itemOffered.name)+' — '+clean(offer.description));
}
guide.push('');
section('Réalisations et concepts',urls.filter(u => u === '/concept' || u === '/realisations' || u.startsWith('/realisations/')));
const catalogue = suite.map(a=>'['+'Roseval '+a.name+']('+a.url+') — '+a.description);
guide.push('## Suite Roseval','',...catalogue.map(entry=>'- '+entry),'');
section('Outils et logiciels',urls.filter(u => u==='/outils'||u.startsWith('/outils/')));
section('Journal',['/blog',...[...posts.keys()].sort((a,b) => posts.get(b).date.localeCompare(posts.get(a).date))]);
// Use the original Markdown for articles and only public editorial blocks for pages.
function readable(html) {
  const entities = {amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' '};
  return html.replace(/<(script|style|svg|nav|form|button|figure)\b[^>]*>[\s\S]*?<\/\1>/gi,' ')
    .replace(/<a\b[^>]*class="(?:back-link|button|text-link)[^"]*"[^>]*>[\s\S]*?<\/a>/gi,' ')
    .replace(/<a href="\/web">←[^<]*<\/a>/g,'')
    .replace(/<h[12]\b[^>]*>/gi,'\n\n#### ').replace(/<li\b[^>]*>/gi,'\n- ')
    .replace(/<\/(?:p|h[1-6]|section|div|summary|blockquote)>|<br\s*\/?>/gi,'\n\n')
    .replace(/<span class="service-plus"[^>]*>\+<\/span>/g,'')
    .replace(/<[^>]+>/g,' ').replace(/&(#x[\da-f]+|#\d+|\w+);/gi,(raw,k) =>
      k.startsWith('#') ? String.fromCodePoint(Number(k.slice(1).replace(/^x/i,'0x'))) : entities[k] || raw)
    .split('\n').map(line=>line.trim().replace(/\s+/g,' ').replace(/^(- )✓\s*/,'$1').replace(/\s*CRÉATION SUR DEVIS ↗$/,''))
    .filter(line=>!(/^(Avant|Après|Visiter le site|Découvrir le projet AP Design|Faites glisser le curseur.*|Le studio Roseval|Les outils créatifs)$/.test(line))).join('\n').replace(/\n{3,}/g,'\n\n').trim();
}
const topics = new Map();
function addTopic(topic, title, route, body) {
  if (!body.trim() || !urls.includes(route)) throw Error('Contenu public absent '+route);
  if (!topics.has(topic)) topics.set(topic,[]);
  topics.get(topic).push('### '+title+'\n\n'+origin+route+'\n\n'+body.trim());
}
const studio = 'Studio et prestations';
addTopic('Outils','Suite Roseval','/',catalogue.join('\n\n'));
addTopic(studio,'Roseval Design','/',guide[2]+'\n\n'+guide.filter(l=>l.startsWith('Contact professionnel') || l.startsWith('- Pack ')).join('\n'));
for (const route of urls) {
  const project = route.startsWith('/realisations/');
  const tool = route.startsWith('/outils/');
  if (!project && !tool && !['/showroom','/configurateur',...sectorRoutes.map(([u])=>u),...englishRoutes.map(([u])=>u),'/services','/creer-site-web','/logiciel-metier-sur-mesure','/devis-site-internet-artisan','/en/web-design-for-trades','/web','/concept','/contact'].includes(route) && !route.endsWith('-toulouse')) continue;
  const html = await fs.readFile(path.join('dist',route,'index.html'),'utf8');
  let main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] || '';
  if (project) main = main.split('class="article-cta"')[0].replace(/<div\s*$/,'');
  if (route === '/web') main = [...main.matchAll(/<section class="[^"]*\b(?:about|pricing|expertise)\b[^"]*"[^>]*>([\s\S]*?)<\/section>/g)].map(m=>m[1]).join('\n');
  addTopic(project || route === '/concept' ? 'Réalisations et concepts' : tool ? 'Outils' : studio,
    pageNames.get(route) || route,route,readable(main));
}
addTopic(studio,'Questions fréquentes','/web',data.faq.map(q=>'#### '+q.question+'\n\n'+q.answer).join('\n\n'));
for (const [route,p] of [...posts].sort((a,b)=>b[1].date.localeCompare(a[1].date))) {
  const parts = ['Publié le '+p.date+(p.dateModified?' · Mis à jour le '+p.dateModified:''),p.excerpt,p.content];
  if (p.takeaways?.length) parts.push('#### À retenir',p.takeaways.map(t=>'- '+t).join('\n'));
  if (p.quiz?.options?.[p.quiz.answer]) parts.push(p.quiz.question,p.quiz.options[p.quiz.answer],p.quiz.explanation);
  for (const [heading,links] of [['Sources',p.sources],['Pour aller plus loin',p.relatedLinks]]) {
    if (links?.length) parts.push('#### '+heading,links.map(l=>'- ['+clean(l.label)+']('+new URL(l.url,origin).href+')').join('\n'));
  }
  addTopic('Journal — '+p.category,p.title,route,parts.filter(Boolean).join('\n\n'));
}
const full = ['# Roseval Design','[Sommaire]('+origin+'/llms.txt)',...Array.from(topics,([name,items])=>'## '+name+'\n\n'+items.join('\n\n'))].join('\n\n')+'\n';
await fs.writeFile('dist/llms-full.txt',full);
guide.push('## Texte intégral','', '- [Contenu détaillé]('+origin+'/llms-full.txt)','');
// Keep the complete export available while offering smaller, per-topic downloads.
if (Buffer.byteLength(full) > 100_000) {
  await fs.mkdir('dist/llms',{recursive:true});
  for (const [name,items] of topics) {
    const slug = name.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-');
    const chunks = [];
    for (const item of items) {
      if (!chunks.length || Buffer.byteLength(chunks.at(-1)+item) > 80_000) chunks.push('# '+name+'\n');
      chunks[chunks.length-1] += '\n'+item+'\n';
    }
    for (const [index,chunk] of chunks.entries()) {
      const file = '/llms/'+slug+(index?'-'+(index+1):'')+'.txt';
      await fs.writeFile('dist'+file,chunk);
      guide.push('- ['+name+(chunks.length>1?' · '+(index+1):'')+']('+origin+file+')');
    }
  }
  guide.push('');
}
await fs.writeFile('dist/llms.txt',guide.join('\n'),'utf8');
const icons = [
  '<link rel="icon" type="image/svg+xml" sizes="any" href="/favicon.svg?v=roseval1">',
  ...[16,32,96].map(n => `<link rel="icon" type="image/png" sizes="${n}x${n}" href="/favicon-${n}x${n}.png?v=roseval1">`),
  '<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=roseval1">'
].join('\n  ');
for (const name of await fs.readdir('dist', {recursive:true})) {
  if (!name.endsWith('.html')) continue;
  const file = path.join('dist', name);
  const html = await fs.readFile(file, 'utf8');
  const updated = html.replace(/<head>.*?<\/head>/s, head => head
    .replace(/<link rel="(?:apple-touch-icon|icon)"[^>]*>\s*/g, '')
    .replace('</head>', `  <link rel="describedby" type="text/plain" href="/llms.txt">\n  ${icons}\n</head>`));
  await fs.writeFile(file, updated);
}
// Check the indexable HTML first. Apply preview-only noindex after the tests.
await import('./check.mjs');
await protectPreview();
console.log('Build réussi : '+urls.length+' pages statiques, sitemap, robots.txt, 404 et fiches des logiciels.');
