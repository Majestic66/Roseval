import {lanevo} from './lanevo.mjs';
import {readFileSync} from 'node:fs';
import {caseStudies} from './case-studies.mjs';
import {brand, contactForm, data, esc, flower, org} from './templates.mjs';

const shell = readFileSync(new URL('./home.html', import.meta.url), 'utf8');
const origin = 'https://rosevaldesign.com';
const services = [
  ['Site vitrine', 'Présenter votre métier', 'Vos prestations, vos réalisations et un chemin court pour demander un devis. Le site se consulte aussi bien sur téléphone qu’au bureau.'],
  ['E-commerce', 'Vendre en ligne', 'Un catalogue facile à parcourir, des fiches produits lisibles et un parcours de commande adapté à vos modes de paiement et de livraison.'],
  ['SEO et GEO', 'Être trouvé', 'J’organise les pages et rédige avec vous des réponses précises aux questions de vos clients, pour les moteurs de recherche et les assistants IA.'],
  ['Logiciel métier', 'Simplifier le quotidien', 'Planning, réservations, suivi des demandes… On part de vos usages et on étudie la faisabilité d’un outil sur mesure.']
];
const option = value => `<option value="${esc(value)}">${esc(value)}</option>`;
const nav = [['/','Accueil'], ['/realisations','Réalisations'], ['/services','Services'], ['/#logiciel','Logiciel'], ['/#studio','Le studio'], ['/blog','Journal']];
const cases = caseStudies.map(c => ({...c, ...data.projects.find(p => p.title === c.project)}));
const categories = {'ap-design':'Site vitrine','fl-renovation':'Site vitrine','dpc-immobilier':'Portail immobilier'};
const byName = name => cases.find(p => p.slug === name);
const apDesign = byName('ap-design');
const spotlight = [apDesign, byName('fl-renovation'), byName('dpc-immobilier'), byName('beat-hunter'), byName('immo-inspect-express'), byName('ljdc')];
const icon = (content, name = '') => `<svg class="icon ${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.55" aria-hidden="true">${content}</svg>`;
const mail = icon('<rect x="2.8" y="5" width="18.4" height="14" rx="3"/><path d="m3.7 6.6 7 5.3q1.3 1 2.6 0l7-5.3"/>');
const grid = icon('<rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/>');
const mouse = icon('<rect x="4.8" y="1" width="14.4" height="22" rx="7.2"/><path d="M12 6v4"/>','mouse');
const pause = icon('<path d="M8.5 5.3v13.4m7-13.4v13.4" stroke-width="3"/>','pause-icon');
const play = icon('<path d="M7 5v14l12-7Z" fill="currentColor"/>','play-icon');
const tools = [
  icon('<rect x="2" y="3" width="20" height="18" rx="3"/><path d="M2 9h20M6 6h.1M9 6h.1M6.5 13h6m-6 4h11"/>'),
  icon('<path d="M5 8h14l1.5 13H3.5L5 8Zm3 1V6a4 4 0 0 1 8 0v3"/>'),
  icon('<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5M7 12l3-3 2 2 2-2"/>'),
  icon('<path d="m7 6-5 6 5 6M17 6l5 6-5 6M14 3l-4 18"/>')
];
const credits = `<small>Panorama de Toulouse adapté pour ce site · <a href="https://commons.wikimedia.org/wiki/File:Toulouse_-_2017-10-20_-_Sunset_-_4781.jpg">Pierre-Selim Huard</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></small>`;

const more = data.projects.filter(p => !cases.some(c => c.project === p.title));
const captions = {
  'Trading Bot AI':['Application IA','Un tableau de bord pour suivre les marchés et les stratégies de trading.'],
  'Cabinet Dentaire Montrabé':['Site vitrine','Les soins proposés et les informations pratiques du cabinet de Montrabé.'],
  'PrixFrance':['Données publiques','Explorer l’évolution des prix en France à partir des données de l’Insee.'],
  'Turf Predictor Pro':['Application sportive','Des pronostics et des statistiques pour suivre les courses hippiques.'],
  'ImmoInspectExpress':['Immobilier','Un outil pour organiser les inspections de biens immobiliers.'],
  'Beat Hunter':['Musique','Une interface pour repérer de nouveaux talents musicaux.'],
  'CVGenius':['Application IA','Créer un CV à partir de modèles personnalisables.'],
  'LJDC':['Jeux interactifs','Les Jeux de Carlos réunissent jeux de hasard et animations de bowling.']
};
const lastProjects = ['FL Rénovation','Cabinet Dentaire Montrabé','PrixFrance','Turf Predictor Pro'];
const projects = [
  ...spotlight.map(p => ({...p,category:categories[p.slug] || p.category,description:p.description || p.work,href:'/realisations/'+p.slug})),
  {title:'Lanevo',category:'Logiciel métier',image:'/lanevo/overview.webp',href:'/#logiciel',
   description:'Réservations, pistes et scores réunis à l’accueil du bowling.'},
  ...more.map(p => {
    const [category, description] = captions[p.title] || [p.category,p.description];
    return {...p,category,description,href:p.link,external:true};
  })
].sort((a,b) => lastProjects.indexOf(a.title) - lastProjects.indexOf(b.title));
const digits = n => String(n).padStart(2,'0');
const arrow = icon('<path d="M3 12h18m-7-7 7 7-7 7"/>');
const wheel = icon('<rect x="7" y="5" width="10" height="14" rx="1.5"/><path d="M4 7 1.5 8v8L4 17M20 7l2.5 1v8L20 17"/>');
function gallery(front=false) {
  const title = front ? 'h2' : 'h1';
  const subtitle = front ? 'h3' : 'h2';
  return `<section class="rv-work" id="${front?'realisations':'autres-projets'}" aria-labelledby="rv-heading">
    <div class="wrap rv-top">
      <${title} id="rv-heading">Mes <em>réalisations.</em></${title}>
      <div class="rv-modes" role="group" aria-label="Affichage des projets" hidden>
        <button type="button" aria-pressed="true" data-mode="wheel">${wheel}Galerie 3D</button>
        <button type="button" aria-pressed="false" data-mode="grid">${grid}Grille</button>
      </div>
    </div>
    <div class="rv-stage" role="group" aria-label="Sites, applications et logiciels">
      <div class="rv-orbits" aria-hidden="true"><i></i><i></i></div>
      ${projects.map((p,i) => `<a class="rv-slide" draggable="false" href="${esc(p.href)}"${p.external?' target="_blank" rel="noopener noreferrer"':''}>
        <div class="rv-screen">
          <img ${p.slug?'style="view-transition-name:project-'+p.slug+'" ':''}src="${esc(p.image)}" alt="" draggable="false" ${front||i>0?'loading="lazy"':'fetchpriority="high"'} decoding="async">
        </div>
        <div class="rv-copy">
          <p class="rv-category">${esc(p.category)}</p>
          <${subtitle} class="rv-title">${esc(p.title)}</${subtitle}>
          <p class="rv-note">${esc(p.description)}</p>
          <span class="rv-action">${p.external?'Visiter le site':p.slug?'Voir le projet':'Découvrir Lanevo'} ${arrow}${p.external?'<span class="sr-only"> (nouvel onglet)</span>':''}</span>
        </div>
      </a>`).join('')}
      <div class="rv-controls" hidden>
        <button type="button" aria-label="Projet précédent">${arrow}</button>
        <span class="rv-number">01</span>
        <div class="rv-track">${projects.map(p=>`<button type="button" title="${esc(p.title)}" aria-label="Afficher ${esc(p.title)}"></button>`).join('')}</div>
        <span>${digits(projects.length)}</span>
        <button type="button" aria-label="Projet suivant">${arrow}</button>
      </div>
      <span class="sr-only" aria-live="polite" aria-atomic="true"></span>
    </div>
    ${front?'<div class="wrap rv-all"><a class="text-link" href="/realisations#grille">Voir les '+projects.length+' projets en grille</a></div>':''}
  </section>`;
}
const colorways = ['Rose et violet', 'Bleu et turquoise', 'Or et corail'];
// Set up the first paint. Always release the page if a module cannot load.
const entry = `<script>
(() => {
  const nav = performance.getEntriesByType('navigation')[0];
  if (location.hash || nav?.type === 'back_forward' ||
      (nav?.type !== 'reload' && document.referrer.startsWith(location.origin + '/')) ||
      matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const root = document.documentElement;
  root.dataset.opening = 'waiting';
  setTimeout(() => { if (root.dataset.opening === 'waiting') delete root.dataset.opening; }, 2000);
  setTimeout(() => { delete root.dataset.opening; }, 5400);
})();
</script>`;
// Keep both the rosette and the lettering identical to the tab icon.
const signature = readFileSync(new URL('../public/favicon.svg', import.meta.url), 'utf8')
  .split('<g id="signature">')[1].split('<g id="symbol">')[0];
const opening = `<div class="opening">
  <svg class="opening-logo" viewBox="0 0 100 100" aria-hidden="true"><g>${signature}</svg>
  <button type="button" class="opening-skip" aria-label="Passer l’animation">Passer ${icon('<path d="m6 5 10 7-10 7Z M19 5v14"/>')}</button>
</div>`;
const sculpture = `<div class="art">
  <div class="orbit" aria-hidden="true"><div class="path"><span></span><span></span></div></div>
  <div class="bloom">
    <img src="/assets/rose-cristal.webp" width="1100" height="1100" fetchpriority="high" alt="Rose sculptée en verre aux reflets irisés">
    <canvas aria-hidden="true"></canvas>
  </div>
  <div class="dust" aria-hidden="true">${'<i></i>'.repeat(8)}</div>
</div>`;
const controls = `<div class="art-controls" hidden>
  <div role="group" aria-label="Couleur de la rose" class="tones">${colorways.map((name,i)=>`<button type="button" data-tone="${i}" aria-label="${name}" title="${name}" aria-pressed="${i === 0}"><span></span></button>`).join('')}</div>
  <button type="button" class="motion" aria-label="Mettre l’animation en pause" title="Mettre l’animation en pause">${pause}${play}</button>
</div>`;
const home = `<section class="scene" aria-labelledby="opening-title">
  ${opening}
  <div class="wrap stage">
    <div class="pitch">
      <p class="kicker">Studio web indépendant <span>·</span> Toulouse</p>
      <h1 id="opening-title"><span>Roseval</span> <em>Design<span>.</span></em></h1>
      <p class="intro">Je crée des sites web sur mesure, des boutiques en ligne et des logiciels métier.</p>
      <div class="actions"><a class="button" href="#realisations">${grid}Voir mes réalisations</a><a href="/services" class="text-link">Mes services</a></div>
    </div>
    ${sculpture}
    <div class="deck"><a class="scroll-link" href="#realisations">${mouse}Défiler</a>${controls}</div>
  </div>
</section>
${gallery(true)}
${lanevo}
<section id="expertises" class="services-home">
  <div class="wrap split">
    <div data-in><h2>Mes <em>services.</em></h2><a class="text-link" href="/services">Tous les services</a></div>
    <div class="service-rows">${services.map(([name,heading,detail],i)=>`<details name="services" data-in ${i===0?'open':''}>
      <summary>${tools[i]}${name}<span aria-hidden="true"></span></summary>
      <div><p>${detail}</p><a class="text-link" href="/services#service-${i+1}">${heading}</a></div>
    </details>`).join('')}</div>
  </div>
</section>
<section id="studio" class="place">
  <img loading="lazy" decoding="async" src="/assets/toulouse-garonne.webp" alt="La Garonne à Toulouse au soleil couchant">
  <div class="wrap">
    <p class="kicker">Le studio</p>
    <h2 data-in>Indépendant,<br>à <em>Toulouse.</em></h2>
    <div class="author" data-in><img loading="lazy" src="/founder.webp" width="76" height="76" alt="Antonny Freval Ros">
      <p>Je suis Antonny Freval Ros. Je travaille en direct avec vous, du premier croquis à la mise en ligne de votre site.</p>
    </div>
    <a class="text-link" href="/contact">Me contacter</a>
  </div>
</section>
<section class="wrap closer" data-in>
  ${flower}<h2>Un projet <em>en tête&nbsp;?</em></h2>
  <form class="finder" action="/contact"><div><label for="besoin">Quel est votre projet ?</label><select name="besoin" id="besoin">${services.map(([name])=>option(name)).join('')}<option>À définir ensemble</option></select></div><button class="button">Parlons-en</button></form>
</section>`;
function banner(kicker,title,intro) {
  return `<div class="banner"><div class="wrap"><p class="kicker">${kicker}</p><h1>${title}<em>.</em></h1><p>${intro}</p></div></div>`;
}
const portfolio = gallery();
const showcaseExample = `<a class="sample" href="/realisations/ap-design">
  <img src="${esc(apDesign.image)}" alt="Aperçu du site vitrine AP Design" loading="lazy">
  <span>Découvrir le projet AP Design</span></a>`;
const servicePage = banner('Expertises · Roseval Design','Services','Un site pour présenter votre travail, une boutique pour vendre ou un outil adapté à votre équipe.') +
  `<div class="wrap service-list">${services.map(([name,heading,detail],i)=>`<section id="service-${i+1}" data-in>
    <div><p class="kicker">${tools[i]}${name}</p><h2>${heading}</h2></div>
    <div><p>${detail}</p><a class="text-link" href="/contact?besoin=${encodeURIComponent(name)}">${name === 'E-commerce' ? 'Demander un devis e-commerce' : 'Discuter de ce besoin'}</a>${i===0?showcaseExample:''}</div>
  </section>`).join('')}</div>`;
const contact = `<div class="wrap contact-grid">
  <div class="contact-copy"><p class="kicker">Contact · Toulouse</p>
  <h1>Parlons de <em>votre projet.</em></h1><p>Quelques mots sur votre activité, votre besoin et votre échéance suffisent pour commencer.</p>
  <aside><img src="/founder.webp" width="70" height="70" alt=""><div><h2>Antonny Freval Ros</h2><a href="mailto:roseval.design@gmail.com">roseval.design@gmail.com</a><a href="tel:+33668399899">06 68 39 98 99</a></div></aside></div>
  ${contactForm(option('À définir ensemble')+services.map(([name])=>option(name)).join(''))}
</div>`;
export const studioRoutes = new Map([
  ['/', {title:'Sites web, e-commerce et SEO à Toulouse | Roseval Design',description:'Studio web indépendant à Toulouse. Sites vitrines, boutiques en ligne, SEO et GEO, et développement de logiciels métier sur demande.',body:home}],
  ['/services',{title:'Services web, SEO et logiciels métier | Roseval Design',description:'Choisissez votre accompagnement pour créer un site vitrine, une boutique en ligne, travailler votre visibilité ou étudier un logiciel métier.',body:servicePage}],
  ['/contact',{title:'Contact et demande de devis | Roseval Design',description:'Présentez votre projet à Antonny Freval Ros. Contact par formulaire, téléphone ou e-mail pour votre site web, boutique ou logiciel métier.',body:contact}],
  ['/realisations',{title:'Réalisations web du studio | Roseval Design',description:'Parcourez les sites, applications et logiciels de Roseval Design, du site vitrine AP Design au logiciel de bowling Lanevo.',body:portfolio,schema:[{'@type':'ItemList',itemListElement:projects.map((p,i)=>({'@type':'ListItem',position:i+1,name:p.title,url:new URL(p.href,origin).href}))}]}]
]);
export function isEditorialPage(url) {
  return url === '/blog' || url.startsWith('/blog/') || Object.hasOwn(data.legal, url.slice(1)) || url.startsWith('/outils') || url.endsWith('-toulouse');
}

export function studioPage({url,title,description,body,schema=[],noindex=false}) {
  const canonical = origin+url;
  const editorial = isEditorialPage(url);
  const graph = [org,{'@type':'WebSite','@id':origin+'/#website',url:origin+'/',name:'Roseval Design'},...schema];
  if(url==='/') graph.push({'@type':'WebPage',url:canonical,name:title,description});
  const content = body.replaceAll(' ↗</a>', '</a>').replaceAll('>← ', '>');
  const fields = {
    brand, mail, contactState:url==='/contact' ? 'aria-current="page"' : '',
    credits:body.includes('/assets/toulouse-garonne.webp') ? credits : '', robots:noindex?'noindex, follow':'index, follow, max-image-preview:large',
    title:esc(title), description:esc(description),canonical,body:editorial ? content.replaceAll('href="/web#contact"', 'href="/contact"').replaceAll('href="/web#about"', 'href="/#studio"').replaceAll('href="/web#portfolio"', 'href="/realisations"').replaceAll('href="/web"', 'href="/"') : content,
    layout:url==='/'?'front':editorial?'case editorial':url.startsWith('/realisations/')?'case':'inner',
    extraHead:url==='/' ? entry+'<link rel="stylesheet" href="/lanevo/section.css"><script type="module" src="/lanevo/gallery.js"></script><link rel="preload" href="/assets/rose-cristal.webp" as="image"><link rel="modulepreload" href="/assets/rose.js?v=eclosion1">' : (url==='/blog'||url.startsWith('/blog/'))?'<link rel="stylesheet" href="/journal-roseval.css"><script type="module" src="/journal-roseval.js"></script>':url==='/contact'?'<script type="module" src="/assets/main.js"></script>':'',
    graph:JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c'),
    navigation:nav.map(([href,label])=>`<a href="${href}"${(url===href || (href!=='/' && url.startsWith(href+'/')))?' aria-current="page"':''}>${label}</a>`).join('')
  };
  if (url==='/' || url==='/realisations') {
    fields.extraHead += '<link rel="stylesheet" href="/assets/portfolio.css?v=1"><script type="module" src="/assets/portfolio.js?v=1"></script>';
  }
  return shell.replace(/{{(\w+)}}/g,(_,key)=>fields[key]);
}
