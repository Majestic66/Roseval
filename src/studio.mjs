import {fieldGuide,software} from './terrain.mjs';
import {isTrade,localize} from './trades.mjs';
import {lanevo} from './lanevo.mjs';
import {readFileSync} from 'node:fs';
import {caseStudies, screenshotGallery} from './case-studies.mjs';
import {brand, contactForm, data, esc, flower, org} from './templates.mjs';

const shell = readFileSync(new URL('./home.html', import.meta.url), 'utf8');
const origin = 'https://rosevaldesign.com';
const services = [
  ['Site vitrine', 'Présenter votre métier', 'Vos clients peuvent voir vos réalisations, vérifier votre zone d’intervention et demander un devis depuis leur téléphone. Site sur mesure dès 399 € HT.'],
  ['E-commerce', 'Vendre en ligne', 'Du choix du produit au paiement, je construis le parcours autour de vos stocks, de vos options de personnalisation et de vos livraisons. Boutique dès 900 € HT.'],
  ['SEO et GEO', 'Être trouvé', 'J’organise les pages et rédige avec vous des réponses précises aux questions de vos clients, pour les moteurs de recherche et les assistants IA.'],
  ['Logiciel métier', 'Simplifier le quotidien', 'Quelles informations votre équipe recopie-t-elle plusieurs fois ? Décrivons une journée type pour voir comment relier planning, réservations et suivi des demandes.']
];
const option = value => `<option value="${esc(value)}">${esc(value)}</option>`;
const nav = [['/','Accueil'], ['/realisations','Réalisations'], ['/applications','Application'], ['/concept','Concept'], ['/services','Services'], ['/#logiciel','Logiciel'], ['/#studio','Le studio'], ['/blog','Journal']];
const cases = caseStudies.map(c => ({...c, ...data.projects.find(p => p.title === c.project)}));
const categories = {'ap-design':'Site vitrine','fl-renovation':'Site vitrine','dpc-immobilier':'Portail immobilier'};
const byName = name => cases.find(p => p.slug === name);
const apDesign = byName('ap-design');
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

const order = ['yvette-est-unique','helpy-express','ap-design','dpc-immobilier','beat-hunter','immo-inspect-express','ljdc','lanevo','trading-bot','cv-genius','fl-renovation','cabinet-dentaire','prixfrance','turf-predictor-pro'];
const projects = [
  ...cases.map(p => ({...p,category:categories[p.slug] || p.category,href:'/realisations/'+p.slug})),
  {title:'Lanevo',category:'Logiciel métier',image:'/lanevo/overview.webp',href:'/#logiciel',
   description:'Réservations, pistes et scores réunis à l’accueil du bowling.'}
].sort((a,b) => order.indexOf(a.slug || 'lanevo') - order.indexOf(b.slug || 'lanevo'));
const digits = n => String(n).padStart(2,'0');
const arrow = icon('<path d="M3 12h18m-7-7 7 7-7 7"/>');
const wheel = icon('<rect x="7" y="5" width="10" height="14" rx="1.5"/><path d="M4 7 1.5 8v8L4 17M20 7l2.5 1v8L20 17"/>');
function gallery(front=false, items=projects, apps=false) {
  const title = front ? 'h2' : 'h1';
  const subtitle = front ? 'h3' : 'h2';
  return `<section class="rv-work" id="${front?'realisations':'autres-projets'}" aria-labelledby="rv-heading">
    <div class="wrap rv-top" id="grille">
      <${title} id="rv-heading">Mes <em>${apps?'applications':'réalisations'}.</em></${title}>
      <div class="rv-modes" role="group" aria-label="Affichage des projets" hidden>
        <button type="button" aria-pressed="true" data-mode="wheel">${wheel}Galerie 3D</button>
        <button type="button" aria-pressed="false" data-mode="grid">${grid}Grille</button>
      </div>
    </div>
    ${front?'':`<nav class="wrap rv-filter" aria-label="Filtrer les réalisations">
      <a href="/realisations" ${!apps?'aria-current="true"':''}>Toutes les réalisations</a>
      <a href="/applications" ${apps?'aria-current="true"':''}>Application</a>
    </nav>`}
    <div class="rv-stage" role="group" aria-label="${apps?'Applications et logiciels':'Sites, applications et logiciels'}">
      <div class="rv-orbits" aria-hidden="true"><i></i><i></i></div>

      ${items.map((p,i) => `<article class="rv-slide">
        <a class="rv-screen" href="${esc(p.href)}" tabindex="-1" aria-hidden="true" draggable="false">
          <img ${p.slug?'style="view-transition-name:project-'+p.slug+'" ':''}src="${esc(p.image)}" alt="" draggable="false" ${front||i>0?'loading="lazy"':'fetchpriority="high"'} decoding="async">
        </a>
        <div class="rv-copy">
          <p class="rv-category">${esc(p.category)}</p>
          <${subtitle} class="rv-title">${esc(p.title).replace("ImmoInspectExpress","ImmoInspect<wbr>Express")}</${subtitle}>
          <p class="rv-note">${esc(p.description)}</p>
          <div class="rv-actions">
            ${p.link?`<a class="rv-action" href="${esc(p.link)}" target="_blank" rel="noopener noreferrer" aria-label="${apps?'Ouvrir l’application':'Visiter le site de'} ${esc(p.title)} (nouvel onglet)">${apps?'Ouvrir l’application':'Visiter le site'} ${arrow}</a>`:''}
            <a class="${p.link?'rv-details':'rv-action'}" href="${esc(p.href)}" aria-label="${p.link?'Voir la fiche et les captures de '+esc(p.title):'Découvrir Lanevo'}">${p.link?'Voir le projet':'Découvrir Lanevo'} ${arrow}</a>
          </div>
        </div>
      </article>`).join('')}
      <div class="rv-controls" hidden>
        <button type="button" aria-label="Projet précédent">${arrow}</button>
        <span class="rv-number">01</span>
        <div class="rv-track">${items.map(p=>`<button type="button" title="${esc(p.title)}" aria-label="Afficher ${esc(p.title)}"></button>`).join('')}</div>
        <span>${digits(items.length)}</span>
        <button type="button" aria-label="Projet suivant">${arrow}</button>
      </div>
      <span class="sr-only" aria-live="polite" aria-atomic="true"></span>
    </div>
    ${front?'<div class="wrap rv-all"><a class="text-link" href="/realisations#grille">Voir les '+items.length+' projets en grille</a></div>':''}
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
// Follow the crest of a twisted ribbon with a fine fan of light.
const silk = `<svg class="silk" viewBox="-250 -250 1500 1500" aria-hidden="true" fill="none">
  <defs><linearGradient id="thread" x1="0" y1="0" x2="1" y2="0">
    <stop stop-color="var(--pink)" stop-opacity="0"/>
    <stop offset=".18" stop-color="var(--pink)"/>
    <stop offset=".4" stop-color="var(--tint)"/>
    <stop offset=".76" stop-color="var(--violet)"/>
    <stop offset="1" stop-color="var(--glow)" stop-opacity="0"/>
  </linearGradient></defs>
  <g stroke="url(#thread)">${Array.from({length:15},(_,j)=>
    `<path opacity="${j===0 ? .85 : .19}" d="M-240 ${888+j*9} C ${-60+j*10} ${452+j*9}, ${840-j*21} ${1076-j*11}, ${1230+j*7} ${-12+j*4}"/>`).join('')}</g>
  <g fill="currentColor">${Array.from({length:108},(_,j)=>{
    const a=2.399963*j,r=445+Math.sin(j*17)*132;
    return `<circle cx="${Math.round(500+Math.sin(a)*r*1.17)}" cy="${Math.round(500+r*Math.cos(a))}" r="${[.8,1,1.3,1.85][j%4]}" opacity="${(j%7+1)*.11}"/>`;
  }).join('')}</g>
</svg>`;
// Echo the eight arms of the original monogram in wireframe.
const lace = `<svg class="lace" aria-hidden="true" viewBox="-200 -200 400 400" stroke="currentColor" fill="none" stroke-width=".58">
  <defs><g id="filament">${Array.from({length:8},(_,i)=>
   `<ellipse cx="70" rx="${111-i*3}" ry="${64-i*3}" transform="rotate(${i*1.6})"/>`).join('')}</g></defs>
  ${Array.from({length:8},(_,i)=>`<use href="#filament" transform="rotate(${i*45})"/>`).join('')}
</svg>`;
const worlds = [
  ['Web','Sites','vitrines','Montrez vos réalisations et donnez à vos visiteurs un chemin direct vers le devis.','Créer mon site','/creer-site-web',tools[0]],
  ['Boutique','Boutiques','en ligne','Du prénom gravé au panier, découvrez comment personnaliser un cadeau directement sur la fiche produit.','Voir Yvette','/realisations/yvette-est-unique',tools[1]],
  ['Apps','Applications','web','Inspecter un bien, organiser une intervention ou créer son CV. Explorez les applications du studio.','Voir les applications','/applications',grid],
  ['Logiciel','Logiciels','métier','Réservations, files d’attente et scores en direct. Entrez dans les coulisses d’un bowling avec Lanevo.','Découvrir Lanevo','/#logiciel',tools[3]],
  ['Concepts','Expériences','immersives','Explorez une brasserie ou un bowling à travers deux concepts interactifs imaginés par le studio.','Voir les concepts','/concept',icon('<path d="M12 2 3 7v10l9 5 9-5V7L12 2ZM3 7l9 5 9-5m-9 5v10"/>')]
];
const destinations=[
 ['AP Design','Cuisine sur mesure','Changer la finition','/realisations/ap-design','#ffca90',['Noyer','Sauge','Lin']],
 ['Yvette','Bijou personnalisé','Graver un prénom','/realisations/yvette-est-unique','#ffb8cb',['Or','Argent','Or rose']],
 ['ImmoInspect','Visite en coupe','Inspecter une pièce','/realisations/immo-inspect-express','#9ceadf',['Séjour','Chambre','Bain']],
 ['Lanevo','Piste 01','Choisir une trajectoire et lancer','/#logiciel','#d2bbff',['Gauche','Centre','Droite']],
 ['Amafolia','Concept de brasserie','Choisir une ambiance','/concept#amafolia','#ffce83',['Jour','Soir','Nuit']]
];
const showcases=[
 ['Site vitrine','/portfolio/ap-design.webp','https://ap-design.store/','Visiter le site'],
 ['Site de personnalisation','/portfolio/yvette-est-unique.webp','https://yvetteunique.vercel.app/','Visiter le site'],
 ['Application web','/portfolio/immo-inspect-express.webp','https://immo-inspect-express.vercel.app/','Ouvrir l’application'],
 ['Logiciel métier','/lanevo/overview.webp','/#logiciel','Voir la démo'],
 ['Concept de refonte','/concepts/amafolia-accueil.webp','https://amafolia-concept.vercel.app/','Visiter le concept']
];
const portal=`<dialog class="portal" aria-label="Les univers de Roseval Design">
 <div class="passage">
  <div class="universe" tabindex="0" role="group" aria-label="Scène 3D. Faites glisser ou utilisez les flèches pour tourner, plus et moins pour zoomer."></div>
  <div class="veil"></div>
  <button class="walk-switch" type="button" aria-pressed="false">${icon('<circle cx="13" cy="4" r="2"/><path d="m6 12 3-4 4-1 3 4 3 1M13 7l-2 7 4 3 1 5m-5-8-2 5-4 2"/>')}<span>Visite libre</span></button>
  <button type="button" class="screen-go" aria-controls="project-browser">${icon('<rect x="2" y="4" width="20" height="14" rx="2"/><path d="M8 21h8m-4-3v3"/>')} <span>Ouvrir l’écran</span></button>
  <div class="walk-pad" aria-hidden="true"><span></span></div>
  <div class="walk-help">Glissez pour regarder autour de vous</div>
  <button class="return-rose" type="button" autofocus>${flower} Retour à la rose</button>
  <div class="camera-tools">
    <button data-camera aria-label="Éloigner la caméra">−</button>
    <button data-camera aria-label="Vue initiale">${icon('<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/><circle cx="12" cy="12" r="3"/>')}</button>
    <button data-camera aria-label="Rapprocher la caméra">+</button>
  </div>
  ${destinations.map(([title,type,copy,link,color,choices],i)=>`<article hidden class="destination" style="--shine:${color}">
   <div class="vista">
    <div class="signature"><p class="kicker">${showcases[i][0]}</p><h2>${title}<em>.</em></h2><p class="maker">Créé par <strong>Roseval Design</strong></p></div>
    <a class="webview" href="${showcases[i][2]}" aria-controls="project-browser" aria-label="${showcases[i][3]} · ${title}">
      <img width="1600" height="900" data-source="${showcases[i][1]}" alt="Capture de ${title}" decoding="async">
      <span>${showcases[i][3]} ${icon('<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/><path d="M9 12h6m-3 3V9"/>')}</span>
    </a>
    ${i===3?'':'<a class="work-link" href="'+link+'">Découvrir le projet →</a>'}
   </div>
   <div class="actions3d">
    <p>${copy}</p>
    ${i===1?'<input type="text" value="Ava" maxlength="14" autocomplete="off" aria-label="Prénom à graver">':''}
    <div>${choices.map((name,j)=>`<button type="button" ${i===3?'':'aria-pressed="'+(j===(i===4?1:0))+'"'}>${i===3?play:''}${name}</button>`).join('')}</div>
   </div>
  </article>`).join('')}
  <div class="world-status" aria-live="polite"></div>
  <div class="passage-nav">
   <button type="button">${icon('<path d="M20 12H4m7-7-7 7 7 7"/>')} Précédent</button>
   <span aria-live="polite"></span>
   <button type="button">Suivant ${icon('<path d="M4 12h16m-7-7 7 7-7 7"/>')}</button>
  </div>
 </div>
 <section id="project-browser" hidden aria-label="Navigation dans le projet">
  <div class="monitor">
   <div class="screen-bar">
    <button class="screen-exit" type="button">${icon('<path d="M20 12H4m7-7-7 7 7 7"/>')} Retour en 3D</button>
    <div class="screen-caption"><b></b><small></small></div>
    <button class="screen-home" type="button" aria-label="Revenir à l’accueil du projet" title="Accueil du projet">${icon('<path d="M3 10 12 3l9 7v11h-7v-7h-4v7H3z"/>')}</button>
   </div>
   <div class="screen-body"></div>
   <div class="screen-busy" role="status" hidden><span>Chargement du site…</span><button type="button" hidden>Réessayer</button></div>
  </div>
 </section>
</dialog>`;
// Petals have a display order. Room IDs stay stable for cameras, textures and controls.
const petalOrder = [1,0,2,3,4];
const petals = petalOrder.map(id=>worlds[id]);
const corolla = `<div id="corolla" role="group" aria-label="Les cinq univers du studio" inert>
  ${petals.map(([name,first,last,body,cta,url,symbol],i)=>`<div class="stalk" style="--base:${72*i}deg;--delay:${i*42}ms;--tint-shift:${[0,14,-30,-57,32][petalOrder[i]]}deg">
    <button class="leaf" data-room="${petalOrder[i]}" type="button" aria-haspopup="dialog" aria-label="${first} ${last}" aria-pressed="${i===0}">
      <span class="leaf-label">${symbol}${name}</span>
    </button>
  </div>`).join('')}
</div>`;
const chapters = `<div class="chapters" hidden>
  <p class="kicker">Les univers <span>·</span> <b>01 / 05</b></p>
  <div class="descriptions" aria-live="polite" aria-atomic="true">${petals.map(([,first,last,body,cta,url],i)=>`
    <div class="chapter"${i?' hidden':''}>
      <h2>${first} <em>${last}.</em></h2>
      <p class="intro">${body}</p>
      <button type="button" class="button enter" aria-haspopup="dialog">Entrer ${icon('<path d="M4 12h16m-7-7 7 7-7 7"/>')}</button>
    </div>`).join('')}
  </div>
  <div class="turns">
    <button type="button" aria-label="Pétale précédent">${icon('<path d="M20 12H4m7-7-7 7 7 7"/>')}</button>
    <button type="button" aria-label="Pétale suivant">${icon('<path d="M4 12h16m-7-7 7 7-7 7"/>')}</button>
  </div>
</div>`;
const sculpture = `<div class="art">
  ${silk}
  <div class="orbit" aria-hidden="true"><div class="path"><span></span><span></span></div></div>
  ${corolla}
  <div class="bloom">
    <img src="/assets/rose-cristal.webp" width="1100" height="1100" loading="lazy" decoding="async" alt="Rose sculptée en verre aux reflets irisés">
    <canvas aria-hidden="true"></canvas>
  </div>
  <div class="dust" aria-hidden="true">${'<i></i>'.repeat(8)}</div>
</div>`;
const controls = `<div class="art-controls" hidden>
  <button type="button" class="explore" aria-expanded="false" aria-controls="corolla"><span aria-hidden="true">✧</span> <span class="explore-name">Ouvrir la rose</span></button>
  <div role="group" aria-label="Couleur de la rose" class="tones">${colorways.map((name,i)=>`<button type="button" data-tone="${i}" aria-label="${name}" title="${name}" aria-pressed="${i === 0}"><span></span></button>`).join('')}</div>
  <button type="button" class="motion" aria-label="Mettre l’animation en pause" title="Mettre l’animation en pause">${pause}${play}</button>
</div>`;
// The wheel stacks all the slides in one viewport, defeating native lazy
// loading. Keep image URLs and no-script content in the original markup.
const deferGallery = `<script>
if ('IntersectionObserver' in window) {
  const page = document.documentElement;
  page.classList.add('staging');
  document.addEventListener('DOMContentLoaded',()=>{
    const near = new IntersectionObserver(entries=>{
      for (const e of entries) if(e.isIntersecting){
        const video=e.target.querySelector('video[data-poster]');
        if(video&&!video.poster)video.poster=video.dataset.poster;
        e.target.classList.remove('waiting-for-scroll');
        near.unobserve(e.target);
      }
    },{rootMargin:'620px 0px'});
    for(const section of document.querySelectorAll('#realisations,#logiciel')){
      section.classList.add('waiting-for-scroll');
      near.observe(section);
    }
    const shots=new IntersectionObserver(entries=>{
      for(const e of entries)if(e.isIntersecting){
        e.target.classList.remove('waiting-for-shot');
        shots.unobserve(e.target);
      }
    },{rootMargin:'280px 0px'});
    for(const shot of document.querySelectorAll('#metiers .field-shot')){
      shot.classList.add('waiting-for-shot');
      shots.observe(shot);
    }
    page.classList.remove('staging');
  },{once:true});
}else{
  document.addEventListener('DOMContentLoaded',()=>{
    for(const video of document.querySelectorAll('video[data-poster]')) video.poster=video.dataset.poster;
  },{once:true});
}
</script>`;
const home = `<section class="scene" aria-labelledby="opening-title">
  ${opening}
  <div class="wrap stage">
    <div class="pitch">
      <p class="kicker">Studio indépendant <span>·</span> Toulouse</p>
      <h1 id="opening-title"><span>Roseval</span> <em>Design<span>.</span></em></h1>
      <p class="intro">Le studio numérique des professionnels de terrain. Sites web, boutiques en ligne et logiciels métier.</p>
      <div class="actions"><a class="button" href="#realisations">${grid}Voir mes réalisations</a><a href="#metiers" class="text-link">Votre métier</a></div>
    </div>
    ${chapters}
    ${sculpture}
    <div class="deck"><a class="scroll-link" href="#metiers">${mouse}Défiler</a>${controls}</div>
  </div>
</section>
${portal}
${deferGallery}
${fieldGuide(lace)}
${gallery(true)}
${lanevo}
<section id="expertises" class="services-home">
  <div class="wrap split">
    <div data-in><h2>Mes <em>services.</em></h2><a class="text-link" href="/services">Tous les services</a></div>
    <div class="service-rows">${services.map(([name,heading,detail],i)=>`<details name="services" data-in ${i===0?'open':''}>
      <summary>${tools[i]}${name}<span aria-hidden="true"></span></summary>
      <div><p>${detail}</p><a class="text-link" href="${i===0?'/creer-site-web':i===3?'/logiciel-metier-sur-mesure':'/services#service-'+(i+1)}">${i===0?'Créer un site web':heading}</a></div>
    </details>`).join('')}</div>
  </div>
</section>
<section id="studio" class="place">
  <img loading="lazy" decoding="async" src="/assets/toulouse-garonne.webp" alt="La Garonne à Toulouse au soleil couchant">
  <div class="wrap">
    <p class="kicker">Le studio</p>
    <h2 data-in>Indépendant,<br>à <em>Toulouse.</em></h2>
    <div class="author" data-in><img loading="lazy" src="/founder.webp" width="76" height="76" alt="Antonny Freval Ros">
      <p>Je suis Antonny Freval Ros. À l’accueil d’un bowling, j’ai appris à jongler entre les appels, les réservations et les clients au comptoir. C’est de là qu’est né Lanevo. Aujourd’hui, je pars aussi de vos journées de travail pour concevoir votre site ou votre logiciel, partout en France.</p>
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
const appSlugs = new Set(['helpy-express','immo-inspect-express','cv-genius','prixfrance','beat-hunter','ljdc','trading-bot','turf-predictor-pro','lanevo']);
const applications = projects.filter(p=>appSlugs.has(p.slug || 'lanevo'));

// Concepts indépendants, hors des réalisations clients.
const concepts = [
  {
    slug:'amafolia', stem:'amafolia', project:'Amafolia',
    link:'https://amafolia-concept.vercel.app/', original:'https://amafolia.fr/',
    heading:'Amafolia<em>.</em>',
    intro:'J’ai repensé le site d’Amafolia pour retrouver la lumière de la salle et l’ambiance des terrasses de Balma dès l’accueil. On peut parcourir les cartes, chercher un plat et choisir un espace pour une grande tablée.',
    alt:'La salle de la brasserie à la lumière du bar, le soleil animé et la carte',
    views:[['accueil','Accueil de la brasserie'],['maison','La maison et sa terrasse'],['carte','Carte du déjeuner et recherche'],['groupes','Les grandes tablées']]
  },
  {
    slug:'bowling-de-gramont', stem:'gramont', project:'Bowling de Gramont',
    link:'https://bowlingdegramont.vercel.app/', original:'https://bowlingdegramont.fr/',
    heading:'Bowling <em>de Gramont.</em>',
    intro:'J’ai repensé le site du Bowling de Gramont pour retrouver l’ambiance des pistes dès l’accueil. On peut tenter un strike en 3D, estimer le prix d’une soirée entre amis et découvrir les deux restaurants du complexe.',
    alt:'La boule rouge et les accès aux tarifs et au jeu en 3D',
    views:[['accueil','Accueil du bowling'],['jeu','Défi de bowling en 3D'],['tarifs','Simulateur de tarifs'],['restaurants','Chez Giovanni et Chez Domi']]
  }
].map(item=>({...item,image:'/concepts/'+item.stem+'-accueil.webp'}));

function comparison(concept) {
  const {stem}=concept;
  const conceptViews=concept.views.map(([key,label])=>({src:'/concepts/'+stem+'-'+key+'.webp',label}));
  return `<div class="concept-media">
  <div class="media-tools" hidden>
    <div class="media-switch" role="group" aria-label="Présentation du concept · ${concept.project}">
      <button type="button" aria-pressed="true" data-view="compare">${icon('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12 2v20M8 10l-2 2 2 2m8-4 2 2-2 2"/>')}Avant / Après</button>
      <button type="button" aria-pressed="false" data-view="gallery">${icon('<rect x="6" y="3" width="15" height="15" rx="3"/><path d="m6 14 5-5 5 5 2-2 3 3M3 7v11a3 3 0 0 0 3 3h11"/>')}Galerie</button>
    </div>
    <div class="media-devices" role="group" aria-label="Format des captures">
      <button type="button" data-device="desktop" aria-pressed="true" aria-label="Version ordinateur" title="Version ordinateur">${icon('<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M12 17v4M8 21h8"/>')}</button>
      <button type="button" data-device="phone" aria-pressed="false" aria-label="Version mobile" title="Version mobile">${icon('<rect x="6.5" y="2" width="11" height="20" rx="2.5"/><path d="M11 19h2"/>')}</button>
    </div>
  </div>
  <div class="comparison" hidden>
    <div class="compare-dock">
      <section class="compare-frame" aria-label="Comparer les deux versions du site · ${concept.project}">
        <div class="compare-bar">
          <a href="${concept.original}" target="_blank" rel="noopener noreferrer" aria-label="Avant, ouvrir le site original dans un nouvel onglet">Avant ${icon('<path d="M5 19 19 5M6 5h13v13"/>')}</a>
          <button type="button" class="compare-expand" aria-haspopup="dialog">
            <span>${icon('<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/>')}Agrandir</span>
            <span hidden>${icon('<path d="M5 5l14 14m0-14L5 19"/>')}Fermer</span>
          </button>
          <a href="${concept.link}" target="_blank" rel="noopener noreferrer" aria-label="Après, ouvrir la refonte dans un nouvel onglet">Après ${icon('<path d="M5 19 19 5M6 5h13v13"/>')}</a>
        </div>
        <div class="compare-surface">
          <img class="after" width="1600" height="900" data-desktop="${concept.image}" data-phone="/concepts/${stem}-mobile.webp" alt="Après · ${concept.alt}">
          <img class="before" width="1600" height="900" data-desktop="/concepts/${stem}-original.webp" data-phone="/concepts/${stem}-original-mobile.webp" alt="Avant · Accueil du site original · ${concept.project}">
          <input type="range" min="0" max="100" step="1" value="50" aria-label="Part du site original visible" aria-describedby="compare-help-${stem}">
          <div class="compare-handle" aria-hidden="true">${icon('<path d="m9 6-6 6 6 6m6-12 6 6-6 6"/>')}</div>
        </div>
        <p id="compare-help-${stem}">Faites glisser le curseur pour comparer les deux versions.</p>
      </section>
    </div>
    <dialog class="compare-dialog" aria-label="Comparaison agrandie"></dialog>
  </div>
  ${screenshotGallery(concept,conceptViews,esc)}
</div>`;

}
const conceptPage = concepts.map((concept,index)=>{
  const tag=index===0?'h1':'h2';
  const next=concepts[(index+1)%concepts.length];
  return `<article class="wrap concept" id="${concept.stem}">
  <div class="project-lead">
    <div class="project-intro" data-in>
      <p class="kicker">Concept indépendant</p>
      <${tag} class="article-title">${concept.heading}</${tag}>
      <p class="article-excerpt">${esc(concept.intro)}</p>
      <a class="button visit-project" href="${concept.link}" target="_blank" rel="noopener noreferrer">Voir le concept en ligne ${icon('<path d="M5 19 19 5M6 5h13v13"/>')}<span class="sr-only"> (nouvel onglet)</span></a>
      <p><a class="text-link" href="${index?'/logiciel-metier-sur-mesure':'/contact?besoin=Site%20vitrine&amp;metier=restaurant'}">${index?'Étudier un outil pour mon établissement':'Parler du site de mon restaurant'}</a></p>
      <div class="concept-jump"><a class="text-link" href="#${next.stem}">${index ? 'Revenir à' : 'Voir aussi le'} ${next.project} ${index?'↑':'↓'}</a></div>
    </div>
    ${comparison(concept)}
  </div>
</article>`;
}).join('');
const showcaseExample = `<a class="sample" href="/realisations/ap-design">
  <img src="${esc(apDesign.image)}" alt="Aperçu du site vitrine AP Design" loading="lazy">
  <span>Découvrir le projet AP Design</span></a>`;
const serviceGuides = {
  'Site vitrine': ['/creation-site-web-toulouse', 'Création de sites web à Toulouse'],
  'E-commerce': ['/blog/site-vitrine-vs-ecommerce', 'Site vitrine ou boutique en ligne ?'],
  'SEO et GEO': ['/referencement-local-toulouse', 'Référencement local à Toulouse'],
  'Logiciel métier': ['/logiciel-metier-sur-mesure', 'Estimer le temps passé en ressaisie']
};
function serviceGuide(name) {
  const guide = serviceGuides[name];
  return guide ? `<p><a class="text-link" href="${guide[0]}">${esc(guide[1])}</a></p>` : '';
}
const servicePage = banner('Studio numérique · France entière','Services','Sur un chantier, au comptoir ou en déplacement, que voulez-vous simplifier pour vos clients et votre équipe ?') +
  `<div class="wrap service-list">${services.map(([name,heading,detail],i)=>`<section id="service-${i+1}" data-in>
    <div><p class="kicker">${tools[i]}${name}</p><h2>${heading}</h2></div>
    <div><p>${detail}</p>${i===0?'<p><a class="text-link" href="/creer-site-web">Créer un site web partout en France · Tarifs et étapes</a></p>':''}${serviceGuide(name)}<a class="text-link" href="/contact?besoin=${encodeURIComponent(name)}">${name === 'E-commerce' ? 'Demander un devis e-commerce' : 'Discuter de ce besoin'}</a>${i===0?'<p><a class="text-link" href="/devis-site-internet-artisan">Devis pour artisans du bâtiment</a></p>'+showcaseExample:''}</div>
  </section>`).join('')}</div>`;
const contact = `<div class="wrap contact-grid">
  <div class="contact-copy"><p class="kicker">Toulouse · France entière</p>
  <h1>Parlons de <em>votre projet.</em></h1><p>Décrivez votre activité et ce qui vous prend du temps. Je vous réponds directement pour préciser le périmètre et préparer votre devis gratuit.</p>
  <aside><img src="/founder.webp" width="70" height="70" alt=""><div><h2>Antonny Freval Ros</h2><a href="mailto:roseval.design@gmail.com">roseval.design@gmail.com</a><a href="tel:+33668399899">06 68 39 98 99</a></div></aside></div>
  ${contactForm(option('À définir ensemble')+services.map(([name])=>option(name)).join('')+option('Refonte'))}
</div>`;
export const studioRoutes = new Map([
  ['/logiciel-metier-sur-mesure',software],
  ['/', {title:'Roseval Design | Studio numérique des professionnels de terrain',description:'Sites internet et logiciels métier pour artisans, commerces, restaurants et équipes d’accueil. Studio indépendant à Toulouse, projets dans toute la France.',body:home}],
  ['/services',{title:'Services web, SEO et logiciels métier | Roseval Design',description:'Choisissez votre accompagnement pour créer un site vitrine, une boutique en ligne, travailler votre visibilité ou étudier un logiciel métier.',body:servicePage}],
  ['/contact',{title:'Contact et demande de devis | Roseval Design',description:'Présentez votre projet à Antonny Freval Ros. Contact par formulaire, téléphone ou e-mail pour votre site web, boutique ou logiciel métier.',body:contact}],
  ['/concept',{
    title:'Amafolia & Bowling de Gramont · Concepts | Roseval Design',
    description:'Comparez les sites d’Amafolia et du Bowling de Gramont à mes concepts de refonte. Faites glisser le curseur pour voir les versions mobile et ordinateur.',
    body:conceptPage,
    schema:concepts.map(c=>({'@type':'CreativeWork',name:'Concept de refonte · '+c.project,author:{'@id':origin+'/#organization'},image:origin+c.image,url:origin+'/concept#'+c.stem,workExample:c.link}))
  }],
  ['/applications',{
    title:'Applications web et logiciels sur mesure | Roseval Design',
    description:'Découvrez les applications développées par Roseval Design à Toulouse, du radar de quartier Helpy Express à l’éditeur de CV et aux outils métier.',
    body:gallery(false,applications,true),
    schema:[{'@type':'ItemList',itemListElement:applications.map((p,i)=>({'@type':'ListItem',position:i+1,name:p.title,url:new URL(p.href,origin).href}))}]
  }],
  ['/realisations',{title:'Réalisations web du studio | Roseval Design',description:'Parcourez les sites, applications et logiciels de Roseval Design, du site vitrine AP Design au logiciel de bowling Lanevo.',body:portfolio,schema:[{'@type':'ItemList',itemListElement:projects.map((p,i)=>({'@type':'ListItem',position:i+1,name:p.title,url:new URL(p.href,origin).href}))}]}]
]);
export function isEditorialPage(url) {
  return isTrade(url) || url === '/creer-site-web' || url === '/blog' || url.startsWith('/blog/') || Object.hasOwn(data.legal, url.slice(1)) || url.startsWith('/outils') || url.endsWith('-toulouse');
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
    extraHead:url==='/' ? entry+'<link rel="stylesheet" href="/lanevo/section.css"><script type="module" src="/lanevo/gallery.js"></script><link rel="preload" as="font" type="font/woff2" crossorigin href="/roseval-plus/fonts/cormorant-garamond.woff2">' : (url==='/blog'||url.startsWith('/blog/'))?'<link rel="stylesheet" href="/journal-roseval.css"><script type="module" src="/journal-roseval.js"></script>':url==='/contact'?'<script type="module" src="/assets/main.js?v=contacts-2"></script>':'',
    graph:JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c'),
    navigation:nav.map(([href,label])=>`<a href="${href}"${(url===href || (href!=='/' && url.startsWith(href+'/')))?' aria-current="page"':''}>${label}</a>`).join('')
  };
  if (['/','/contact','/logiciel-metier-sur-mesure'].includes(url)) fields.extraHead+='<link rel="stylesheet" href="/terrain.css"><script defer src="/terrain.js"></script>';
  if (url==='/' || url==='/realisations' || url==='/applications') {
    fields.extraHead += '<link rel="stylesheet" href="/assets/portfolio.css?v=psi1"><script type="module" src="/assets/portfolio.js?v=3"></script>';
  }
  if (url==='/concept' || url.startsWith('/realisations/')) {
    fields.extraHead += '<link rel="stylesheet" href="/assets/case-gallery.css?v=2"><script type="module" src="/assets/case-gallery.js?v=2"></script>';
  }
  if (url==='/concept') {
    fields.extraHead += '<link rel="stylesheet" href="/assets/comparison.css?v=2"><script type="module" src="/assets/comparison.js?v=2"></script>';
  }
  return localize(shell.replace(/{{(\w+)}}/g,(_,key)=>fields[key]),url);
}
