import {tradeFR,tradeEN} from './trades.mjs';
import {markets} from './markets.mjs';
import {contactForm} from './templates.mjs';
const origin='https://rosevaldesign.com';
export const business=[
 ['artisan','Artisans',tradeFR],
 ['restaurant','Restaurants','/site-internet-restaurant','Site internet pour restaurant | Carte et réservation',
 'Mettez en ligne votre carte et les informations de réservation. Découvrez une refonte de brasserie pensée pour une lecture sur mobile, où que vous soyez.',
 'Votre carte, <em>à portée de main.</em>','À midi, une personne scanne le QR code sur une table. À 18 h, une autre cherche une table pour huit. Elles ont besoin de deux chemins différents sur le même site.',
 '/concepts/amafolia-accueil.webp','/concept#amafolia','Amafolia, concept indépendant de brasserie',
 'Une carte qui reste à jour','Je vous propose une carte en texte, avec prix par plat, qui reste lisible sur téléphone. Le même QR code peut pointer vers une adresse stable quand vous changez le menu.',
 'Réserver en gardant la main','Un lien vers votre service de réservation convient pour un couple. Pour un groupe, un formulaire recueille la date, le nombre de convives et les contraintes. La demande reste en attente de votre confirmation.',
 'Préparez vos horaires par service, une carte récente et la taille de groupe à partir de laquelle vous souhaitez être appelé.','menu-restaurant-en-ligne-qr-code','Préparer une carte accessible par QR code','Site vitrine'],
 ['commerce','Commerces','/site-ecommerce-commercant','Création de boutique en ligne pour commerçant | Roseval',
 'Du choix des variantes au retrait en boutique, préparez un site e-commerce ou un catalogue à distance avec Roseval Design.',
 'Du choix <em>au panier.</em>','Le client choisit un cadeau. Une gravure peut-elle tenir sur le modèle choisi ? La fiche produit doit répondre à cette question avant la commande.',
 '/portfolio/yvette-est-unique.webp','/realisations/yvette-est-unique','Yvette est unique, aperçu de gravure',
 'Catalogue ou boutique en ligne ?','Pour une pièce unique, commencez par une sélection de produits avec demande de prix. Pour des références en stock, un panier peut associer chaque variante à un prix, un délai et une quantité disponible.',
 'Un retrait simple à organiser','Une boutique peut proposer le retrait sur place et réserver la livraison aux produits expédiables. Les frais et la prochaine date de préparation doivent être visibles avant le paiement.',
 'Choisissez trois produits représentatifs avec leurs variantes, un exemple de rupture et les règles de livraison.','site-vitrine-vs-ecommerce','Choisir entre site vitrine et boutique','E-commerce'],
 ['immobilier','Immobilier','/site-internet-agence-immobiliere','Site internet pour agence immobilière | Roseval Design',
 'Concevez un portail immobilier pour vos annonces, les demandes de visite et les estimations. Exemple de projet et devis à distance.',
 'Du bien <em>à la visite.</em>','Une famille envoie le lien d’un appartement à ses proches. Quelques jours plus tard, elle doit retrouver le même bien et pouvoir demander une visite, même depuis son téléphone.',
 '/portfolio/dpc-immobilier.webp','/realisations/dpc-immobilier','DPC Immobilier, services et identité',
 'Une adresse par annonce','Je conçois une fiche partageable avec le quartier, les photos et les caractéristiques du bien. Un lien stable permet de distinguer un logement indisponible d’une simple erreur de navigation.',
 'Une demande déjà renseignée','Le formulaire de visite reprend la référence. Un propriétaire qui souhaite vendre accède de son côté à un parcours d’estimation. Une connexion à votre logiciel dépend de ses fonctions d’export.',
 'Préparez une annonce anonymisée, vos secteurs et le nom du logiciel utilisé pour publier vos biens.','n8n-eviter-doublons-automatisation','Éviter les demandes en double','Site vitrine'],
 ['loisirs','Loisirs','/logiciel-centre-loisirs','Logiciel pour centre de loisirs et bowling | Roseval Design',
 'Étudiez un logiciel pour la file d’attente, les réservations et les rotations de votre centre de loisirs avec une démo de bowling et un devis personnalisé.',
 'Un accueil <em>qui garde le rythme.</em>','Deux groupes arrivent en même temps et une piste se libère. L’équipe doit savoir qui attend, quelles pistes sont disponibles et où installer le prochain groupe.',
 '/lanevo/overview.webp','/showroom#lanevo','Lanevo, simulation d’accueil',
 'Tester un service avant de développer','Le showroom vous laisse installer trois groupes fictifs. L’exercice sert à repérer les informations qui doivent rester visibles pendant une rotation. Aucun poste réel n’est connecté à la démo.',
 'Partir des équipements en place','Pour une étude à distance, je commence par les postes, les écrans et le logiciel existant. Les échanges possibles et les contraintes du matériel sont à vérifier avant de définir le périmètre.',
 'Notez les étapes d’une arrivée, la durée moyenne d’une partie et les exceptions qui mobilisent le comptoir.','eviter-doubles-reservations-planning','Limiter les doubles réservations','Application web']
];
export const sampleJob={artisan:'menuisier',commerce:'artisan-graveur',restaurant:'restaurant',immobilier:'agence-immobiliere',loisirs:'bowling'};
export const sectorsMenu=`<section class="wrap focus-links"><h2>Sites et logiciels <em>par métier.</em></h2><nav aria-label="Prestations par métier">${business.map(([,label,url])=>'<a class="text-link" href="'+url+'">'+label+' →</a>').join('')}</nav><a class="button" href="/configurateur">Préparer mon projet →</a></section>`;
export const sectorRoutes=business.slice(1).map(([key,label,url,title,description,headline,lead,img,example,alt,h1,p1,h2,p2,prep,post,read,kind])=>{
 const action='/configurateur#metier='+key+'&amp;projet='+encodeURIComponent(kind);
 return [url,{title,description,body:`<article class="wrap rd-guide"><nav aria-label="Fil d’Ariane"><a href="/">Accueil</a> / <a href="/services">Services</a> / ${label}</nav>
 <div class="rd-first"><div><p class="kicker">${label} · International</p><h1>${headline}</h1><p>${lead}</p>
 <a class="button" href="${action}">Préparer mon projet →</a><p><a class="text-link" href="/#apercu/${sampleJob[key]}">Tester une maquette à mon nom →</a></p></div>
 <a class="focus-shot" href="${example}"><img fetchpriority="high" src="${img}" alt="${alt}"><span>${alt} ↗</span></a></div>
 <section><h2>${h1}</h2><p>${p1}</p><h2>${h2}</h2><p>${p2}</p>
 <h2>Pour préparer votre devis</h2><p>${prep}</p><a class="button" href="${action}">Préparer ma demande</a>
 <aside class="rd-reading"><span>Dans le Journal</span><a href="/blog/${post}">${read}</a></aside></section></article>`,
 schema:[{'@type':'Service',name:title.split(' | ')[0],description,url:origin+url,areaServed:markets,provider:{'@id':origin+'/#organization'}}]}]
});
const work=[
 ['AP Design','A kitchen design portfolio that takes visitors from a finished installation to a project enquiry.','/portfolio/ap-design.webp','/realisations/ap-design'],
 ['Yvette est unique','A personalised gift preview that lets visitors see a name on a material before contacting the maker.','/portfolio/yvette-est-unique.webp','/realisations/yvette-est-unique'],
 ['Lanevo','A bowling reception system for assigning lanes, managing the queue and following games.','/lanevo/overview.webp','/showroom#lanevo']
];
const samples='<div class="rd-links">'+work.map(([name,desc,img,link])=>`<a href="${link}"><img width="1600" height="900" loading="lazy" src="${img}" alt="${name}"><div><h2>${name} ↗</h2><p>${desc}</p><small>Explore in French</small></div></a>`).join('')+'</div>';
const english=(title,description,body)=>({title,description,body:'<article class="wrap rd-guide english">'+body+'</article>'});
const form=contactForm('<option>Website</option><option>Online store</option><option>Business software</option><option>Other project</option>')
.replace('Nom / Entreprise','Name or business').replace('Votre nom','Your name').replace('vous@entreprise.fr','you@example.com').replace('Votre besoin','Your project').replace('Détails du projet','Project details').replace(/Je suis artisan[^"]+/,'What are you building, for whom and when?').replace('Pas besoin d’un cahier des charges complet pour commencer.','A short description is enough.').replace('Vos informations servent à répondre à votre demande.','We use your details to respond to your enquiry.').replace('Politique de confidentialité','Privacy policy (French)').replace('Demander mon devis gratuit','Request my free quote');
export const englishRoutes=[
 ['/en',english('Web design and custom software | Roseval Design','Meet Antonny, an independent web designer in Toulouse. Explore websites, business software and interactive design tools for your next project.',
 `<div class="rd-first"><div><p class="kicker">Independent studio · Worldwide</p><h1>Roseval <em>Design.</em></h1><p>I’m Antonny. I build websites and software around the way you work, from the first customer enquiry to the tools your team uses every day.</p><a class="button" href="/en/work">Explore my work →</a></div><img src="/assets/rose-cristal.webp" alt="Roseval’s glass rose"></div><section><h2>Try the interactive showroom</h2><p>Change a kitchen finish, edit a six-second film or design a poster in your browser. The demo controls are in French.</p><a class="text-link" href="/showroom">Visit the showroom →</a></section>
 <section><h2>Where should we start?</h2><p>If people ask the same questions before booking, send me two of them. A kitchen fitter might need photos of completed jobs, a map of the installation area and a way to send measurements. A shop owner might need a product preview and a clear delivery date.</p><p>We can work remotely. Tell me where your customers live, what language they use and how you handle enquiries today. I’ll use that information to sketch the first visit, from the search result to the next step on a phone.</p><a class="text-link" href="/en/services">Choose a service →</a></section>`)],
 ['/en/services',english('Website design, online shops and software | Roseval Design','Compare website, e-commerce and custom software services, with a clear process for working remotely with Roseval Design.',
 `<p class="kicker">Toulouse · Remote projects</p><h1>What I <em>build.</em></h1><section><h2>Business websites</h2><p>I organise your services and work samples around a clear enquiry process, with readable mobile pages and search-friendly navigation.</p><a href="/en/web-design-for-trades">Website guide for tradespeople →</a>
 <h2>Online shops</h2><p>We map product variants, stock and delivery choices before selecting a payment and checkout setup.</p>
 <h2>Custom applications</h2><p>We test one workflow together and review your existing systems before agreeing a development scope. Integrations are quoted separately.</p>
 <a class="button" href="/en/contact">Discuss a project →</a></section>
 <section><h2>What should a redesign keep?</h2><p>Start with a page that already brings in enquiries. Share its address and tell me what visitors get right and where they hesitate. We can keep the useful copy, map any addresses that change and check the contact form on a small screen.</p><p>For a shop, pick one product with several options. Trying a complete order will reveal which details your team needs before it can pack and ship the right item.</p></section>`)],
 ['/en/work',english('Website and software portfolio | Roseval Design','Explore selected work by Roseval Design, including a kitchen portfolio, a product personalisation experience and bowling management software.',
 '<p class="kicker">Selected work</p><h1>Built for <em>real tasks.</em></h1>'+samples+'<section><h2>What to look for in each project</h2><p>On the kitchen site, find a finish you like and look for the next step towards a quote. In the gift preview, try a short name and a longer one. Notice how the available space changes the result.</p><p>Lanevo tackles a different problem. Imagine a group arrives early while two lanes are still in use. Which information would you want on screen before you assign a lane? Use that question to describe a task your own team handles.</p></section><a class="button" href="/en/contact">Start a project →</a>')],
 ['/en/contact',english('Contact the studio for a project quote | Roseval Design','Send a website, online shop or custom software enquiry to Antonny Freval Ros in Toulouse. Get a personalised quote for your project.',
 '<div class="contact-grid"><div class="contact-copy"><p class="kicker">Remote projects · Worldwide</p><h1>Tell me about <em>your project.</em></h1><p>What would you like your customers or team to be able to do? Include a location and timeline if you have them.</p><a class="text-link" href="mailto:roseval.design@gmail.com">roseval.design@gmail.com</a></div>'+form+'</div><section><h2>A first message can be this simple</h2><p>“I run a workshop in Montréal. Customers send photos by email, then I call them to ask for dimensions. Could my website collect both before I prepare a quote?”</p><p>If you already have a site, include a link to the page you want to improve. For a call, give me your time zone and two convenient times. Please leave out customer records, passwords and payment details.</p></section>')]
];
export const languages={'/':'/en','/services':'/en/services','/realisations':'/en/work','/contact':'/en/contact',[tradeFR]:tradeEN};
export function languagePage(html,url){
 const en=url==='/en'||url.startsWith('/en/');
 const fr=en?Object.keys(languages).find(f=>languages[f]===url):url;
 if(languages[fr]){
  const links=Object.entries({fr,en:languages[fr],'x-default':fr}).map(([lang,path])=>'<link rel="alternate" hreflang="'+lang+'" href="'+origin+path+'">').join('');
  html=html.replace('</head>',()=>links+'</head>');
  if(!en)html=html.replace('lang="en" href="/en"', 'lang="en" href="'+languages[fr]+'"');
 }
 if(!en)return html;
 return html.replace('<html lang="fr">','<html lang="en">').replace('property="og:locale" content="fr_FR"','property="og:locale" content="en_GB"').replace('Aller au contenu','Skip to content').replaceAll('Roseval Design, accueil','Roseval Design home')
  .replace('Ouvrir le menu','Open menu').replace('Retour en haut de page','Back to top')
  .replace(/<nav id="primary"[^]*?<\/nav>/,'<nav id="primary" aria-label="Main navigation"><a href="/en">Studio</a><a href="/en/services">Services</a><a href="/en/work">Work</a><a href="'+(fr||'/')+'" lang="fr">Français</a></nav>')
  .replace(/class="contact-link" href="[^"]+"/,'class="contact-link" href="/en/contact"').replace('>Quote</a>','>Contact</a>')
  .replace(/<nav aria-label="Informations">[^]*?<\/nav>/,'<nav aria-label="Information"><a href="/en/contact">Contact</a><a href="/en/web-design-for-trades">Trades</a><a href="/mentions-legales">Legal (FR)</a><a href="/politique-confidentialite">Privacy (FR)</a><button type="button" data-cookie-settings>Cookie settings</button></nav>')
  .replace(/(<a class="brand"[^>]*href=")\/"/g,'$1/en"');
}
