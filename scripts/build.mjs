import {isEditorialPage, studioPage, studioRoutes} from '../src/studio.mjs';
import {buildCasePages} from '../src/case-studies.mjs';
import {buildSearchPages,enhanceSearch} from '../src/search-pages.mjs';
import {buildKitsPacks} from './build-kits-packs.mjs';
import {protectPreview} from './indexing.mjs';
import fs from 'node:fs/promises';import path from 'node:path';import {build} from 'esbuild';import {portableFiles} from './portable-files.mjs';
import {fullHome,page,data,journal,article,esc} from '../src/templates.mjs';
await fs.rm('dist',{recursive:true,force:true});
await fs.mkdir('dist/assets',{recursive:true});await fs.cp('public','dist',{recursive:true});await buildKitsPacks();await fs.copyFile('src/style.css','dist/assets/style.css');await fs.copyFile('src/universes.css','dist/assets/universes.css');

await build({absWorkingDir:process.cwd(),tsconfigRaw:{compilerOptions:{}},entryPoints:[path.resolve('src/main.js'),path.resolve('src/plus-entry.js')],plugins:[portableFiles],bundle:true,splitting:true,format:'esm',outdir:'dist/assets',minify:true,target:'es2022',entryNames:'[name]',chunkNames:'chunk-[hash]'});
const urls=['/kits','/kits/atelier','/roseval-plus'];async function write(url,options){const dir=path.join('dist',url);await fs.mkdir(dir,{recursive:true});await fs.writeFile(path.join(dir,'index.html'),(studioRoutes.has(url) || isEditorialPage(url) || url.startsWith('/realisations/') ? studioPage : page)({...options,url}));urls.push(url)}
for (const [url, options] of studioRoutes) await write(url,options);
await write('/web',{body:fullHome(),title:'Freelance web à Toulouse : sites et SEO | Roseval Design',description:'Antonny Freval Ros, freelance à Toulouse. Création de sites internet dès 399 € HT, SEO local, identité visuelle et automatisation IA. Devis gratuit sous 24h.',schema:[{'@type':'FAQPage',mainEntity:data.faq.map(f=>({'@type':'Question',name:f.question,acceptedAnswer:{'@type':'Answer',text:f.answer}}))}]});
const breadcrumb=(name,url)=>({'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Accueil',item:'https://rosevaldesign.com/'},{'@type':'ListItem',position:2,name,url:'https://rosevaldesign.com'+url,item:'https://rosevaldesign.com'+url}]});
await write('/blog',{body:journal(),title:'Journal web, logiciel, code, no-code, IA et design | Roseval Design',description:'Conseils pratiques du studio Roseval Design à Toulouse. Développement web et logiciel, code, no-code, IA et design avec exemples et sources.',schema:[breadcrumb('Journal','/blog')]});
for(const p of data.posts){const url='/blog/'+p.slug;await write(url,{body:article(p),title:p.title+' | Roseval Design',description:p.excerpt,schema:[{'@type':'BlogPosting','@id':'https://rosevaldesign.com'+url,headline:p.title,description:p.excerpt,datePublished:p.date,...(p.dateModified?{dateModified:p.dateModified}:{}),articleSection:p.category,keywords:p.tags,...(p.studioJournal?{citation:p.sources.map(s=>s.url),wordCount:p.content.trim().split(/\s+/).length}:{}),author:p.studioJournal?{'@type':'Organization','@id':'https://rosevaldesign.com/#organization',name:'Roseval Design',url:'https://rosevaldesign.com/'}:{'@type':'Person','@id':'https://rosevaldesign.com/#antonny',name:'Antonny Freval Ros',url:'https://rosevaldesign.com/#studio'},publisher:{'@id':'https://rosevaldesign.com/#organization'},image:new URL(p.image,'https://rosevaldesign.com').href,mainEntityOfPage:'https://rosevaldesign.com'+url,inLanguage:'fr-FR'}, {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Accueil',item:'https://rosevaldesign.com/'},{'@type':'ListItem',position:2,name:'Journal',item:'https://rosevaldesign.com/blog'},{'@type':'ListItem',position:3,name:p.title,item:'https://rosevaldesign.com'+url}]}]})}
const titles={'mentions-legales':'Mentions légales','politique-confidentialite':'Politique de confidentialité','politique-cookies':'Politique des cookies'};
for(const [slug,body]of Object.entries(data.legal)){await write('/'+slug,{body:'<article class="section wrap legal"><a class="back-link" href="/">← Retour au site</a>'+body+'</article>',title:titles[slug]+' | Roseval Design',description:titles[slug]+' de Roseval Design, studio de création web à Toulouse. Informations et contact : roseval.design@gmail.com.',schema:[breadcrumb(titles[slug],'/'+slug)]})}
await fs.writeFile('dist/404.html',studioPage({body:'<section class="section wrap"><p class="eyebrow">404 / PAGE INTROUVABLE</p><h1 class="page-title">On a perdu<br>le fil.</h1><p>Cette page n’existe pas ou a été déplacée.</p><a class="button primary" href="/">Revenir au studio ↗</a></section>',title:'Page introuvable | Roseval Design',description:'Retrouvez le studio Roseval Design.',url:'/404',noindex:true}));
await buildSearchPages(write);
await buildCasePages(write,data,esc);
// The studio homepage already includes its own SEO metadata and layout.
await enhanceSearch(urls.filter(url=>url!=='/'));
await fs.writeFile('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>{const post=data.posts.find(p=>u==='/blog/'+p.slug);return '<url><loc>https://rosevaldesign.com'+u+'</loc>'+(post?'<lastmod>'+(post.dateModified||post.date)+'</lastmod>':'')+'</url>'}).join('')+'</urlset>');
await fs.writeFile('dist/robots.txt','User-agent: *\nAllow: /\n\nSitemap: https://rosevaldesign.com/sitemap.xml\n');
// Use the same versioned icons across the studio, journal, Kits and Roseval+.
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
    .replace('</head>', `  ${icons}\n</head>`));
  await fs.writeFile(file, updated);
}
await protectPreview();
console.log('Build réussi : '+urls.length+' pages statiques, sitemap, robots.txt, 404 et atelier Roseval Kits.');
