import {readFileSync} from 'node:fs';
import {caseStudies} from './case-studies.mjs';
import {contactForm, data, esc, org} from './templates.mjs';

const shell = readFileSync(new URL('./home.html', import.meta.url), 'utf8');
const origin = 'https://rosevaldesign.com';
const services = [
  ['Site vitrine', 'Présenter votre métier', 'Vos prestations, vos réalisations et un chemin court pour demander un devis. Le site se consulte aussi bien sur téléphone qu’au bureau.'],
  ['E-commerce', 'Vendre en ligne', 'Un catalogue facile à parcourir, des fiches produits lisibles et un parcours de commande adapté à vos modes de paiement et de livraison.'],
  ['SEO et GEO', 'Être trouvé', 'J’organise les pages et rédige avec vous des réponses précises aux questions de vos clients, pour les moteurs de recherche et les assistants IA.'],
  ['Logiciel métier', 'Simplifier le quotidien', 'Planning, réservations, suivi des demandes… On part de vos usages et on étudie la faisabilité d’un outil sur mesure.']
];
const option = value => `<option value="${esc(value)}">${esc(value)}</option>`;
const nav = [['/realisations','Réalisations'], ['/services','Services'], ['/contact','Contact']];
const cases = caseStudies.map(c => ({...c, ...data.projects.find(p => p.title === c.project)}));
const categories = ['Site vitrine','Portail immobilier','E-commerce'];
function projectCards() {
  return `<div class="cards">${cases.map((p,i) => `<a class="card" href="/realisations/${p.slug}">
    <div class="card-img"><img style="view-transition-name:project-${p.slug}" src="${p.image}" alt="Aperçu du site ${esc(p.project)}" loading="lazy"></div>
    <small>${categories[i]}</small><h3>${esc(p.project)}</h3><p>${esc(p.work)}</p></a>`).join('')}</div>`;
}
const home = `<section class="scene"><div class="landscape"></div><div class="wrap scene-content">
  <h1 id="opening-title">Roseval Design</h1>
  <div class="scene-note"><p class="kicker">Studio web · Toulouse</p><h2>Sites web sur mesure.</h2><p>Sites vitrines, boutiques en ligne et référencement.<br>Des logiciels métier sur demande.</p></div>
  <div class="orbits" aria-label="Explorer les projets">${[cases[2], ...cases.slice(0, 2)].map((project, index) => {
    const link = `<a class="orbit o${index}" href="/realisations/${project.slug}" aria-label="Découvrir ${esc(project.project)}"><img src="${project.image}" alt=""><span>${esc(project.project)}</span></a>`;
    return index === 0 ? link : `<div class="orbit-track"><div class="orbit-position">${link}</div></div>`;
  }).join('')}</div>
  </div></section>
  <div class="wrap"><form class="finder" action="/contact"><div><label for="besoin">Quel est votre projet ?</label><select name="besoin" id="besoin">${services.map(([name])=>option(name)).join('')}<option>À définir ensemble</option></select></div><button class="button">Parlons-en</button></form></div>
  <section class="wrap work" id="realisations"><div class="section-head"><h2>Projets réalisés</h2><a href="/realisations">Voir les réalisations</a></div>${projectCards()}</section>
  <section class="wrap home-services" id="expertises"><h2>Les services du studio</h2><div>${services.map(([name],i)=>`<a href="/services#service-${i+1}">${name}</a>`).join('')}</div></section>`;
function banner(kicker,title,intro) {
  return `<div class="banner"><div class="wrap"><p class="kicker">${kicker}</p><h1>${title}</h1><p>${intro}</p></div></div>`;
}
const otherProjects = data.projects.filter(project => !cases.some(client => client.project === project.title));
const otherCards = otherProjects.map(project => `<a class="card" href="${esc(project.link)}" target="_blank" rel="noopener noreferrer">
    <div class="card-img"><img src="${esc(project.image)}" alt="Aperçu de ${esc(project.title)}" loading="lazy"></div>
    <small>${esc(project.category)}</small><h3>${esc(project.title)}</h3></a>`).join('');
const portfolio = banner('Portfolio · Roseval Design','Réalisations','Trois entreprises, trois manières de présenter un métier en ligne.') +
  `<section class="wrap panel"><h2>Les projets clients</h2>${projectCards()}<details id="autres-projets" style="margin-top:3rem;padding-block:2rem;border-top:1px solid var(--line)">
    <summary class="text-link" style="display:list-item;cursor:pointer;margin:0 0 1.5rem">Explorer aussi les applications et expérimentations</summary>
    <div class="cards">${otherCards}</div>
    </details></section>`;
const apDesign = cases.find(project => project.slug === 'ap-design');
const ecommerceExample = `<a class="card text-link" href="/realisations/ap-design">
  <div class="card-img"><img src="${esc(apDesign.image)}" alt="Aperçu de la boutique AP Design" loading="lazy"></div>
  <small>Exemple de réalisation</small><h3>AP Design</h3><p>${esc(apDesign.work)}</p></a>`;
const servicePage = banner('Expertises · Roseval Design','Services','Du premier site à l’outil métier, choisissez ce que vous voulez accomplir.') +
  `<div class="wrap service-list">${services.map(([name,heading,detail],i)=>`<section id="service-${i+1}"><div><p class="kicker">${name}</p><h2>${heading}</h2></div><div><p>${detail}</p><a class="text-link" href="/contact?besoin=${encodeURIComponent(name)}">${name === 'E-commerce' ? 'Demander un devis e-commerce' : 'Discuter de ce besoin'}</a>${name === 'E-commerce' ? ecommerceExample : ''}</div></section>`).join('')}</div>`;
const contact = banner('Contact · Roseval Design','Parlons de votre projet','Quelques mots sur votre activité, votre besoin et votre échéance suffisent pour commencer.') +
  `<div class="wrap contact-grid"><aside><img src="/founder.webp" alt="Antonny Freval Ros"><h2>Antonny Freval Ros</h2><p>Studio indépendant à Toulouse</p><a href="mailto:roseval.design@gmail.com">roseval.design@gmail.com</a><a href="tel:+33668399899">06 68 39 98 99</a></aside>${contactForm(option('À définir ensemble')+services.map(([name])=>option(name)).join(''))}</div>`;
export const studioRoutes = new Map([
  ['/', {title:'Sites web, e-commerce et SEO à Toulouse | Roseval Design',description:'Studio web indépendant à Toulouse. Sites vitrines, boutiques en ligne, SEO et GEO, et développement de logiciels métier sur demande.',body:home}],
  ['/services',{title:'Services web, SEO et logiciels métier | Roseval Design',description:'Choisissez votre accompagnement pour créer un site vitrine, une boutique en ligne, travailler votre visibilité ou étudier un logiciel métier.',body:servicePage}],
  ['/contact',{title:'Contact et demande de devis | Roseval Design',description:'Présentez votre projet à Antonny Freval Ros. Contact par formulaire, téléphone ou e-mail pour votre site web, boutique ou logiciel métier.',body:contact}],
  ['/realisations',{title:'Réalisations web du studio | Roseval Design',description:'Découvrez le site vitrine de FL Rénovation, le portail de DPC Immobilier et la boutique en ligne AP Design.',body:portfolio,schema:[{'@type':'ItemList',itemListElement:cases.map((p,i)=>({'@type':'ListItem',position:i+1,name:p.project,url:origin+'/realisations/'+p.slug}))}]}]
]);
export function isEditorialPage(url) {
  return url === '/blog' || url.startsWith('/blog/') || Object.hasOwn(data.legal, url.slice(1));
}

export function studioPage({url,title,description,body,schema=[]}) {
  const canonical = origin+url;
  const editorial = isEditorialPage(url);
  const graph = [org,{'@type':'WebSite','@id':origin+'/#website',url:origin+'/',name:'Roseval Design'},...schema];
  if(url==='/') graph.push({'@type':'WebPage',url:canonical,name:title,description});
  const fields = {
    title:esc(title), description:esc(description),canonical,body:editorial ? body.replaceAll('href="/web#contact"', 'href="/contact"').replaceAll('href="/web#about"', 'href="/contact"') : body,
    layout:url==='/'?'front':editorial?'case editorial':url.startsWith('/realisations/')?'case':'inner',
    extraHead:['/contact','/blog'].includes(url)?'<script type="module" src="/assets/main.js"></script>':'',
    graph:JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c'),
    navigation:nav.map(([href,label])=>`<a href="${href}"${url===href?' aria-current="page"':''}>${label}</a>`).join('')
  };
  return shell.replace(/{{(\w+)}}/g,(_,key)=>fields[key]);
}
