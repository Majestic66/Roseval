import {preview} from './preview.mjs';
import {showroom} from './showroom.mjs';
import {configurator} from './configurator.mjs';
import {sectorsMenu,sectorRoutes,englishRoutes,languagePage} from './business.mjs';
import {suite, suiteSection, navigation, shortcuts} from './suite.mjs';
import {fieldGuide,software} from './terrain.mjs';
import {isTrade} from './trades.mjs';
import {lanevo} from './lanevo.mjs';
import {readFileSync} from 'node:fs';
import {caseStudies, screenshotGallery} from './case-studies.mjs';
import {brand, contactForm, data, esc, flower, org} from './templates.mjs';

const shell = readFileSync(new URL('./home.html', import.meta.url), 'utf8');
const origin = 'https://rosevaldesign.com';
const services = [
  ['Site vitrine', 'Présenter votre métier', 'Vos clients peuvent voir vos réalisations, vérifier votre zone d’intervention et demander un devis depuis leur téléphone.'],
  ['E-commerce', 'Vendre en ligne', 'Du choix du produit au paiement, je construis le parcours autour de vos stocks, de vos options de personnalisation et de vos livraisons.'],
  ['SEO et GEO', 'Être trouvé', 'J’organise les pages et rédige avec vous des réponses précises aux questions de vos clients, pour les moteurs de recherche et les assistants IA.'],
  ['Logiciel métier', 'Simplifier le quotidien', 'Quelles informations votre équipe recopie-t-elle plusieurs fois ? Décrivons une journée type pour voir comment relier planning, réservations et suivi des demandes.']
];
const option = value => `<option value="${esc(value)}">${esc(value)}</option>`;
const cases = caseStudies.map(c => ({...c, ...data.projects.find(p => p.title === c.project)}));
const categories = {'ap-design':'Site vitrine','fl-renovation':'Site vitrine','dpc-immobilier':'Portail immobilier'};
const byName = name => cases.find(p => p.slug === name);
const apDesign = byName('ap-design');
const icon = (content, name = '') => `<svg class="icon ${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.55" aria-hidden="true">${content}</svg>`;
const mail = icon('<rect x="2.8" y="5" width="18.4" height="14" rx="3"/><path d="m3.7 6.6 7 5.3q1.3 1 2.6 0l7-5.3"/>');
const grid = icon('<rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/>');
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
const gameSlugs = new Set(['beat-hunter','ljdc']);
const appSlugs = new Set(['helpy-express','immo-inspect-express','cv-genius','prixfrance','trading-bot','turf-predictor-pro','lanevo']);
const category = p => gameSlugs.has(p.slug)?'jeux':appSlugs.has(p.slug || 'lanevo')?'applications':'sites';
const filters = [['realisations','Tout'],['sites','Sites'],['applications','Applis'],['jeux','Jeux']];
const digits = n => String(n).padStart(2,'0');
const arrow = icon('<path d="M3 12h18m-7-7 7 7-7 7"/>');
const wheel = icon('<rect x="7" y="5" width="10" height="14" rx="1.5"/><path d="M4 7 1.5 8v8L4 17M20 7l2.5 1v8L20 17"/>');
function gallery(front=false, items=projects, apps=false) {
  const title = front ? 'h2' : 'h1';
  const subtitle = front ? 'h3' : 'h2';
  const visit = p => category(p)==='jeux'?'Jouer':category(p)==='applications'?'Ouvrir l’application':'Visiter le site';
  return `<section class="rv-work" id="${front?'realisations':'autres-projets'}" aria-labelledby="rv-heading">
    ${front?filters.slice(1).map(([key])=>`<span class="suite-target" id="${key}"></span>`).join(''):''}
    <div class="wrap rv-top" id="grille">
      <${title} id="rv-heading">Mes <em>${apps?'applications':'réalisations'}.</em></${title}>
      <div class="rv-modes" role="group" aria-label="Affichage des projets" hidden>
        <button type="button" aria-pressed="true" data-mode="wheel">${wheel}Galerie 3D</button>
        <button type="button" aria-pressed="false" data-mode="grid">${grid}Grille</button>
      </div>
    </div>
    ${front?`<nav class="wrap rv-filter rv-choices" aria-label="Filtrer les réalisations" hidden>
      ${filters.map(([key,label])=>`<a href="#${key}">${label}</a>`).join('')}
      <a href="/concept">Concepts <span aria-hidden="true">↗</span></a>
    </nav>`:`<nav class="wrap rv-filter" aria-label="Filtrer les réalisations">
      <a href="/realisations" ${!apps?'aria-current="true"':''}>Toutes les réalisations</a>
      <a href="/applications" ${apps?'aria-current="true"':''}>Applications</a>
      <a href="/#univers">Suite Roseval</a>
    </nav>`}
    <div class="rv-stage" role="group" aria-label="${apps?'Applications et logiciels':'Sites, applications et logiciels'}">
      <div class="rv-orbits" aria-hidden="true"><i></i><i></i></div>

      ${items.map((p,i) => `<article class="rv-slide" data-kind="${category(p)}">
        <a class="rv-screen" href="${esc(p.href)}" tabindex="-1" aria-hidden="true" draggable="false">
          <img ${p.slug?'style="view-transition-name:project-'+p.slug+'" ':''}src="${esc(p.image)}" width="1600" height="900" data-alternate="${p.slug?'/portfolio/'+p.slug+'-2.webp':'/lanevo/reservations.webp'}" alt="" draggable="false" ${front||i>0?'loading="lazy"':'fetchpriority="high"'} decoding="async">
        </a>
        <div class="rv-copy">
          <p class="rv-category">${esc(p.category)}</p>
          <${subtitle} class="rv-title">${esc(p.title).replace("ImmoInspectExpress","ImmoInspect<wbr>Express")}</${subtitle}>
          <p class="rv-note">${esc(p.description)}</p>
          <div class="rv-actions">
            <button type="button" class="rv-film" data-movie="${p.slug?'/showroom/films/'+p.slug+'.mp4':'/showroom/films/lanevo.mp4'}" aria-pressed="false" hidden>▶ Aperçu</button>
            ${p.link?`<a class="rv-action" href="${esc(p.link)}" target="_blank" rel="noopener noreferrer" aria-label="${visit(p)} · ${esc(p.title)} (nouvel onglet)">${visit(p)} ${arrow}</a>`:''}
            <a class="${p.link?'rv-details':'rv-action'}" href="${esc(p.href)}" aria-label="${p.link?'Voir le projet et les captures de '+esc(p.title):'Découvrir Lanevo'}">${p.link?'Voir le projet':'Découvrir Lanevo'} ${arrow}</a>
          </div>
        </div>
      </article>`).join('')}
      <div class="rv-controls" hidden>
        <button type="button" aria-label="Projet précédent">${arrow}</button>
        <span class="rv-number">01</span>
        <div class="rv-track">${items.map(p=>`<button type="button" title="${esc(p.title)}" aria-label="Afficher ${esc(p.title)}"></button>`).join('')}</div>
        <span class="rv-total">${digits(items.length)}</span>
        <button type="button" aria-label="Projet suivant">${arrow}</button>
      </div>
      <span class="sr-only" aria-live="polite" aria-atomic="true"></span>
    </div>
    ${front?'<div class="wrap rv-all"><a class="text-link" href="/showroom#web">Tester le showroom →</a> <a class="text-link" href="/realisations#grille">Tous les projets en grille</a></div>':''}
  </section>`;
}
const colorways = ['Rose et violet', 'Bleu et turquoise', 'Or et corail'];
// Set up the first paint. Always release the page if a module cannot load.
const entry = `<script>
(() => {
  const nav = performance.getEntriesByType?.('navigation')?.[0];
  if (document.hidden || location.hash || nav?.type === 'back_forward' ||
      (nav?.type !== 'reload' && document.referrer.startsWith(location.origin + '/')) ||
      matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const root = document.documentElement;
  root.dataset.opening = 'waiting';
  setTimeout(() => { if (root.dataset.opening === 'waiting') delete root.dataset.opening; }, 2000);
  const reveal=()=>{delete root.dataset.opening};
  setTimeout(reveal,4500);
  // If the module is delayed or blocked, the skip control must still work.
  document.addEventListener?.('click',e=>{if(e.target.closest?.('.opening-skip'))reveal()});
  if(typeof window!=='undefined'){
    window.addEventListener('pagehide',reveal);
    window.addEventListener('pageshow',e=>{if(e.persisted)reveal()});
  }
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
  ['Suite','La suite','Roseval','Montez une vidéo, composez une affiche ou aménagez une pièce en 3D.','Choisir mon outil','#univers',flower],
  ['Web','Sites et','boutiques','De la première photo au devis, explorez les sites du studio et les boutiques personnalisées.','Voir les sites','#sites',tools[0]],
  ['Applis','Applis et','logiciels','Suivez les pistes d’un bowling avec Lanevo, préparez un état des lieux ou trouvez de l’aide près de chez vous.','Voir les applis','#applications',grid],
  ['Jeux','Jeux','interactifs','À vous de jouer. Lancez votre label dans Beat Hunter ou tentez votre chance aux Jeux de Carlos.','Voir les jeux','#jeux',icon('<path d="M7 6h10q3 0 4 5l1 6q0 4-4 1l-2-2H8l-2 2q-4 3-4-1l1-6q1-5 4-5Zm-2 5h5m-2.5-2.5v5M15 12h.2M18 10h.2"/>')],
  ['Concepts','Refontes','immersives','Faites glisser le curseur pour comparer deux sites à leurs versions réinventées pour une brasserie et un bowling.','Comparer les sites','/concept',icon('<path d="M12 2 3 7v10l9 5 9-5V7L12 2ZM3 7l9 5 9-5m-9 5v10"/>')]
];
const corolla = `<div id="corolla" role="group" aria-label="Les cinq univers du studio" inert>
  ${worlds.map(([name,first,last,body,cta,url,symbol],i)=>`<div class="stalk" style="--base:${72*i}deg;--delay:${i*42}ms;--tint-shift:${[0,14,-30,-57,32][i]}deg">
    <button class="leaf" type="button" aria-label="${first} ${last}" aria-pressed="${i===0}">
      <span class="leaf-label">${symbol}${name}</span>
    </button>
  </div>`).join('')}
</div>`;
const chapters = `<div class="chapters" hidden>
  <p class="kicker">Les univers <span>·</span> <b>01 / 05</b></p>
  <div class="descriptions" aria-live="polite" aria-atomic="true">${worlds.map(([,first,last,body,cta,url],i)=>`
    <div class="chapter"${i?' hidden':''}>
      <h2>${first} <em>${last}.</em></h2>
      <p class="intro">${body}</p>
      <a class="button enter" href="${url}">${cta} ${arrow}</a>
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
    <img src="/assets/rose-cristal.webp" width="1100" height="1100" fetchpriority="high" decoding="async" alt="Rose sculptée en verre aux reflets irisés">
    <canvas aria-hidden="true"></canvas>
  </div>
  <div class="dust" aria-hidden="true">${'<i></i>'.repeat(8)}</div>
</div>`;
const controls = `<div class="art-controls" hidden>
  <button type="button" class="explore" aria-expanded="false" aria-controls="corolla"><span aria-hidden="true">✧</span> <span class="explore-name">Ouvrir la rose</span></button>
  <div role="group" aria-label="Couleur de la rose" class="tones">${colorways.map((name,i)=>`<button type="button" data-tone="${i}" aria-label="${name}" title="${name}" aria-pressed="${i === 0}"><span></span></button>`).join('')}</div>
  <button type="button" class="motion" aria-label="Mettre l’animation en pause" title="Mettre l’animation en pause">${pause}${play}</button>
</div>`;
// Keep below-the-fold media out of the opening animation. The portfolio
// takes over its own images as soon as its module has mounted.
const deferMedia = `<script>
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
    },{rootMargin:'420px 0px'});
    for(const section of document.querySelectorAll('#logiciel')){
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
const serviceExamples = [
  'Pour un artisan, je pars d’un chantier réel. Une photo du résultat, la commune et les contraintes de pose aident le visiteur à reconnaître un projet proche du sien.',
  'Pour un produit gravé, par exemple, le client doit pouvoir vérifier l’orthographe du prénom et la date de livraison avant de valider son panier.',
  'Si vos clients cherchent un dépannage dans une commune précise, je vérifie qu’ils trouvent la zone desservie, les horaires et le moyen de vous joindre sur la même page.',
  'Prenons une réservation modifiée par téléphone. Où faut-il reporter le changement pour que l’accueil et la personne sur le terrain disposent du même horaire ?'
];
const home = `<section class="scene" aria-labelledby="opening-title">
  ${opening}
  <div class="wrap stage">
    <div class="pitch">
      <p class="kicker">Studio web <span>·</span> International</p>
      <h1 id="opening-title"><span>Roseval</span> <em>Design<span>.</span></em></h1>
      <p class="intro">Et si vous testiez votre futur site ? Choisissez votre métier, ajoutez votre nom et essayez-le comme un client.</p>
      <div class="actions"><a class="button" href="/contact" data-preview>Essayer mon site ${arrow}</a><a href="#univers" class="text-link discover">Explorer les univers</a></div>
    </div>
    ${chapters}
    ${sculpture}
    <div class="deck">${shortcuts}${controls}</div>
  </div>
</section>
${preview}
${deferMedia}
<div id="audience-notice" class="wrap"></div>
${suiteSection}
${gallery(true)}
${fieldGuide(lace)}
${lanevo}
<section id="expertises" class="services-home">
  <div class="wrap split">
    <div data-in><h2>Mes <em>services.</em></h2><div class="service-links"><a class="text-link" href="/configurateur">Préparer mon projet →</a><a class="text-link" href="/services">Tous les services</a><a class="text-link" href="/web#pricing">Formules web</a><a class="text-link" href="/contact" data-preview>Essayer un aperçu</a></div></div>
    <div class="service-rows">${services.map(([name,heading,detail],i)=>`<details name="services" data-in ${i===0?'open':''}>
      <summary>${tools[i]}${name}<span aria-hidden="true"></span></summary>
      <div><p>${detail} ${serviceExamples[i]}</p><a class="text-link" href="${i===0?'/creer-site-web':i===3?'/logiciel-metier-sur-mesure':'/services#service-'+(i+1)}">${i===0?'Créer un site web':heading}</a></div>
    </details>`).join('')}</div>
  </div>
</section>
<section id="studio" class="place">
  <img loading="lazy" decoding="async" src="/assets/toulouse-garonne.webp" alt="La Garonne à Toulouse au soleil couchant">
  <div class="wrap">
    <p class="kicker">Le studio</p>
    <h2 data-in>Votre projet,<br><em>où que vous soyez.</em></h2>
    <div class="author" data-in><img loading="lazy" src="/founder.webp" width="76" height="76" alt="Antonny Freval Ros">
      <p>Je suis Antonny Freval Ros, fondateur de Roseval Design. Qu’aimeriez-vous simplifier pour vos clients ou votre équipe ? Votre réponse me sert de point de départ pour concevoir votre site ou votre logiciel. Je vous accompagne à distance, en France, en Belgique, en Suisse, au Québec, au Maroc et ailleurs.</p>
    </div>
    <a class="text-link" href="/contact">Me contacter</a>
  </div>
</section>
<section class="wrap journal-pick" aria-labelledby="latest-heading">
  <div class="section-head"><h2 id="latest-heading">Le <em>journal.</em></h2><a href="/blog" class="text-link">Tous les articles</a></div>
  <div>${data.posts.slice(0,3).map(post=>`<a data-in href="/blog/${esc(post.slug)}">
    <div><img loading="lazy" decoding="async" src="${esc(post.image)}" width="640" height="360" alt=""></div>
    <p>${esc(post.category)} <time datetime="${post.date}">${new Intl.DateTimeFormat('fr-FR',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(post.date))}</time></p>
    <h3>${esc(post.title)}</h3>
  </a>`).join('')}</div>
</section>
<section class="wrap closer" data-in>
  ${flower}<h2>Un projet <em>en tête&nbsp;?</em></h2>
  <form class="finder" action="/contact"><div><label for="besoin">Quel est votre projet ?</label><select name="besoin" id="besoin">${services.map(([name])=>option(name)).join('')}<option>À définir ensemble</option></select></div><button class="button">Parlons-en</button></form>
</section>`;
function banner(kicker,title,intro) {
  return `<div class="banner"><div class="wrap"><p class="kicker">${kicker}</p><h1>${title}<em>.</em></h1><p>${intro}</p></div></div>`;
}
const portfolio = gallery() + `<section class="wrap rd-guide">
  <h2>Quel projet ressemble au vôtre ?</h2>
  <p>Pour présenter un savoir-faire, ouvrez <a class="text-link" href="/realisations/ap-design">AP Design</a>. Suivez le chemin entre la photo d’une cuisine et la prise de contact. Chez <a class="text-link" href="/realisations/yvette-est-unique">Yvette est unique</a>, la question arrive avant la commande. Comment savoir si un prénom tiendra sur le support choisi ? La personnalisation permet de le voir.</p>
  <p>Si vous gérez une équipe, partez plutôt d’une tâche que vous répétez. Dans <a class="text-link" href="/outils/lanevo">Lanevo</a>, il faut trouver une piste disponible pendant que d’autres parties continuent. Quel renseignement vous manque au moment de prendre une décision ?</p>
  <a class="text-link" href="/configurateur">Décrire mon projet →</a></section>`;
const applications = projects.filter(p=>category(p)!=='sites');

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
      <p><a class="text-link" href="${index?'/logiciel-metier-sur-mesure':'/contact#besoin=Site%20vitrine&amp;metier=restaurant'}">${index?'Étudier un outil pour mon établissement':'Parler du site de mon restaurant'}</a></p>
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
const servicePage = banner('Studio indépendant · International','Services','Sur un chantier, au comptoir ou en déplacement, que voulez-vous simplifier pour vos clients et votre équipe ?') +
  `<div class="wrap service-list">${services.map(([name,heading,detail],i)=>`<section id="service-${i+1}" data-in>
    <div><p class="kicker">${tools[i]}${name}</p><h2>${heading}</h2></div>
    <div><p>${detail}</p>${i===0?'<p><a class="text-link" href="/creer-site-web">Créer un site web à distance · Formules et étapes</a></p>':''}${serviceGuide(name)}<a class="text-link" href="/contact#besoin=${encodeURIComponent(name)}">${name === 'E-commerce' ? 'Demander un devis e-commerce' : 'Discuter de ce besoin'}</a>${i===0?'<p><a class="text-link" href="/devis-site-internet-artisan">Devis pour artisans du bâtiment</a></p>'+showcaseExample:''}</div>
  </section>`).join('')}</div>`;
const contact = `<div class="wrap contact-grid">
  <div class="contact-copy"><p class="kicker">Projets à distance · International</p>
  <h1>Par où <em>commencer ?</em></h1><p>Une phrase ou le lien de votre site suffit. Je travaille à distance en France, en Belgique, en Suisse, au Québec, au Maroc et ailleurs. Pour un appel, indiquez-moi votre ville et vos disponibilités. Je vous réponds personnellement avec une première piste et, si vous le souhaitez, un devis gratuit.</p>
  <p><a class="text-link" href="/configurateur">Préparer ma demande en quatre étapes →</a></p>
  <aside><img src="/founder.webp" width="70" height="70" alt=""><div><h2>Antonny Freval Ros</h2><a href="mailto:roseval.design@gmail.com">roseval.design@gmail.com</a><a href="tel:+33668399899">+33 6 68 39 98 99</a></div></aside></div>
  ${contactForm(option('À définir ensemble')+services.map(([name])=>option(name)).join('')+option('Refonte')).replace('Demander mon devis gratuit','Envoyer mon message à Antonny').replace('Détails du projet','Votre message').replace('Je suis artisan à… Je souhaite un site pour présenter… Mon échéance est…','Je suis menuisier à Montréal. J’aimerais recevoir des demandes avec les dimensions du projet.')}
</div>
<section class="wrap rd-guide"><h2>Comment formuler ma demande ?</h2>
  <p>« Je pose des cuisines à Lausanne. Je voudrais recevoir les dimensions de la pièce et deux photos avant de rappeler le client. » Si vous avez déjà un site, ajoutez le lien de la page à revoir.</p>
</section>`;
export const studioRoutes = new Map([
  ['/showroom',showroom],['/configurateur',configurator],
  ...sectorRoutes,...englishRoutes,
  ['/logiciel-metier-sur-mesure',software],
  ['/', {title:'Roseval Design | Sites sur mesure, logiciels et création 3D',description:'Essayez une maquette interactive à votre nom. Sites web et logiciels sur mesure en France, en Suisse, en Belgique, au Québec, au Maroc et ailleurs.',body:home,
    schema:[{'@type':'ItemList',name:'Suite Roseval',itemListElement:suite.map((a,i)=>({'@type':'ListItem',position:i+1,name:'Roseval '+a.name,url:a.url}))}]}],
  ['/services',{title:'Services web, SEO et logiciels métier | Roseval Design',description:'Choisissez votre accompagnement pour créer un site vitrine, une boutique en ligne, travailler votre visibilité ou étudier un logiciel métier.',body:servicePage+sectorsMenu}],
  ['/contact',{title:'Contact et demande de devis | Roseval Design',description:'Présentez votre projet à Antonny Freval Ros. Contact par formulaire, téléphone ou e-mail pour votre site web, boutique ou logiciel métier.',body:contact}],
  ['/concept',{
    title:'Amafolia & Bowling de Gramont · Concepts | Roseval Design',
    description:'Comparez les sites d’Amafolia et du Bowling de Gramont à mes concepts de refonte. Faites glisser le curseur pour voir les versions mobile et ordinateur.',
    body:conceptPage+`<section class="wrap rd-guide"><h2>Comment comparer les deux versions ?</h2>
    <p>Placez le curseur au milieu de l’image, puis passez du format ordinateur au téléphone. Sur Amafolia, imaginez que vous organisez un repas de groupe. Où chercheriez-vous la carte et les espaces disponibles ? Sur le bowling, essayez de retrouver les informations qui vous aideraient à prévoir une sortie à plusieurs.</p>
    <p>Les captures permettent de comparer la hiérarchie des titres, la place des photos et la position des boutons. Pour essayer les interactions, ouvrez le concept en ligne. Ces deux propositions indépendantes illustrent une piste de refonte. Les sites d’origine restent accessibles par le lien « Avant ».</p>
    <h2>Que garder lors d’une refonte ?</h2>
    <p>Choisissez une action fréquente et chronométrez le temps nécessaire pour la réaliser avec le pouce. Pour une réservation de groupe, commencez sur l’accueil, cherchez la capacité de la salle et repérez le moyen de joindre l’équipe. Si vous devez revenir en arrière pour retrouver le numéro, vous avez identifié un point à revoir.</p>
    <p>Refaites le test sur ordinateur. Une carte facile à parcourir sur grand écran peut obliger à zoomer sur téléphone. Notez le premier endroit où vous hésitez et gardez une capture de l’étape qui fonctionne bien. Ces deux images sont un bon point de départ pour <a class="text-link" href="/contact#besoin=Refonte">discuter de votre refonte</a>.</p></section>`,
    schema:concepts.map(c=>({'@type':'CreativeWork',name:'Concept de refonte · '+c.project,author:{'@id':origin+'/#organization'},image:origin+c.image,url:origin+'/concept#'+c.stem,workExample:{'@type':'WebSite',url:c.link,name:c.project}}))
  }],
  ['/applications',{
    title:'Applications web et logiciels sur mesure | Roseval Design',
    description:'Découvrez les applications développées par Roseval Design, du radar de quartier Helpy Express à l’éditeur de CV et aux outils métier.',
    body:gallery(false,applications,true)+`<section class="wrap rd-guide">
      <h2>Du premier écran au résultat</h2>
      <p>Un candidat qui prépare son CV veut vérifier la mise en page avant de l’envoyer. Un professionnel qui visite un logement veut rattacher ses observations à la bonne pièce. Comparez les étapes de <a class="text-link" href="/realisations/cv-genius">CV Genius</a> et d’<a class="text-link" href="/realisations/immo-inspect-express">Immo Inspect Express</a> pour repérer les informations utiles à chaque moment.</p>
      <p>Pour définir votre application, choisissez une tâche que vous faites encore sur papier. Qui saisit la première information ? Qui vérifie le résultat ? Décrivez aussi un cas où une correction est nécessaire. Ce scénario guidera le premier essai.</p>
      <a class="text-link" href="/logiciel-metier-sur-mesure">Préparer un logiciel métier →</a></section>`,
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
    brand, homeBrand:url==='/'?brand.replace('class="brand"','class="brand" aria-current="page"'):brand, mail, contactState:url==='/contact' ? 'aria-current="page"' : '',
    contactLabel:url==='/'?'M’écrire':'Contact',
    credits:body.includes('/assets/toulouse-garonne.webp') ? credits : '', robots:noindex?'noindex, follow':'index, follow, max-image-preview:large',
    title:esc(title), description:esc(description),canonical,body:editorial ? content.replaceAll('href="/web#contact"', 'href="/contact"').replaceAll('href="/web#about"', 'href="/#studio"').replaceAll('href="/web#portfolio"', 'href="/realisations"').replaceAll('href="/web"', 'href="/"') : content,
    layout:url==='/'?'front':editorial?'case editorial':url.startsWith('/realisations/')?'case':'inner',
    extraHead:url==='/' ? entry+'<link rel="stylesheet" href="/assets/preview.css?v=2"><script type="module" src="/assets/main.js?v=brief-6"></script><script type="module" src="/assets/preview.js?v=2"></script><link rel="stylesheet" href="/suite/suite.css"><script type="module" src="/suite/suite.js?v=3"></script><link rel="stylesheet" href="/lanevo/section.css"><script type="module" src="/lanevo/gallery.js"></script><link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/type/cormorant-garamond.woff2">' : (url==='/blog'||url.startsWith('/blog/'))?'<link rel="stylesheet" href="/journal-roseval.css"><script type="module" src="/journal-roseval.js?v=2"></script>':url==='/contact'?'<script type="module" src="/assets/main.js?v=brief-6"></script>':'',
    graph:JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c'),
    navigation:navigation(url)
  };
  if (['/','/contact','/logiciel-metier-sur-mesure'].includes(url)) fields.extraHead+='<link rel="stylesheet" href="/terrain.css"><script defer src="/terrain.js?v=seo1"></script>';
  if (url==='/' || url==='/realisations' || url==='/applications') {
    fields.extraHead += '<link rel="stylesheet" href="/assets/portfolio.css?v=psi7"><script type="module" src="/assets/portfolio.js?v=univers3"></script>';
  }
  if (url==='/concept' || url.startsWith('/realisations/')) {
    fields.extraHead += '<link rel="stylesheet" href="/assets/case-gallery.css?v=2"><script type="module" src="/assets/case-gallery.js?v=2"></script>';
  }
  if (url==='/concept') {
    fields.extraHead += '<link rel="stylesheet" href="/assets/comparison.css?v=2"><script type="module" src="/assets/comparison.js?v=2"></script>';
  }
  if(url==='/showroom'||url==='/configurateur'){
    fields.extraHead+='<link rel="stylesheet" href="/showroom/style.css?v=1">';
    fields.extraHead+=url==='/showroom'?'<script type="module" src="/showroom/run.js?v=1"></script>':'<link rel="stylesheet" href="/showroom/config.css?v=seo1"><script type="module" src="/showroom/config.js?v=seo1"></script>';
  }
  if(url==='/configurateur'||url==='/en/contact') fields.extraHead+='<script type="module" src="/assets/main.js?v=brief-6"></script>';
  if(isTrade(url)) fields.extraHead+='<script type="module" src="/assets/main.js?v=brief-6"></script><script defer src="/trade-guide.js"></script>';
  return languagePage(shell.replace(/{{(\w+)}}/g,(_,key)=>fields[key]),url);
}
