import {markets} from './markets.mjs';
// Real examples and concepts stay explicitly labelled.
import {business,sampleJob} from './business.mjs';
const paths=[
 ['Artisans','Vos chantiers parlent pour vous.','Un client cherche un cuisiniste. Montrez-lui une cuisine déjà posée, les matériaux et votre zone d’intervention. Il peut déjà préciser les dimensions de sa pièce quand il vous écrit.','AP Design · Agencement','/portfolio/ap-design.webp','/realisations/ap-design','Chiffrer mon site','/devis-site-internet-artisan#quote','artisan'],
 ['Commerçants','Du produit à la commande.','Pour un cadeau personnalisé, le client veut voir le résultat avant de commander. Une vue 3D lui permet de vérifier le prénom et la finition. Le paiement en ligne peut être prévu dans votre devis.','Yvette est unique · Médaillon 3D','/portfolio/yvette-est-unique.webp','/realisations/yvette-est-unique','Chiffrer ma boutique','/contact#besoin=E-commerce','commerce'],
 ['Restaurateurs','Une table pour huit, samedi ?','Sur son téléphone, votre client cherche la carte, le prix et une place pour son groupe. Rassemblez ces informations et donnez-lui un moyen simple de demander une réservation.','Amafolia · Concept indépendant','/concepts/amafolia-accueil.webp','/concept#amafolia','Parler de mon restaurant','/contact#besoin=Site%20vitrine&amp;metier=restaurant','restaurant'],
 ['Immobilier','De l’annonce à la visite.','Une famille repère un bien. Elle veut retrouver les photos, vérifier la surface et proposer un créneau sans recopier la référence. Le formulaire peut transmettre le bien choisi à votre agence.','DPC Immobilier · Portail immobilier','/portfolio/dpc-immobilier.webp','/realisations/dpc-immobilier','Préparer mon projet','/contact#besoin=Site%20vitrine&amp;metier=immobilier','immobilier'],
 ['Loisirs et accueil','Qui arrive, et quand ?','À l’accueil du bowling, les réservations se croisent avec les arrivées sans rendez-vous. J’ai conçu Lanevo pour suivre les pistes, les groupes et les scores depuis un même écran.','Lanevo · Logiciel de bowling','/lanevo/overview.webp','/#logiciel','Étudier mon logiciel','/logiciel-metier-sur-mesure','loisirs']
];
export function fieldGuide(ornament=''){return `<section class="wrap field" id="metiers" aria-labelledby="field-title">${ornament}
 <p class="kicker">Votre métier</p><h2 id="field-title">Une journée <em>sur le terrain.</em></h2>
 <div class="field-pick" role="group" aria-label="Choisir votre métier" hidden>${paths.map(([name],i)=>`<button type="button" aria-controls="cas-${i}" aria-pressed="${!i}">${name}</button>`).join('')}</div>
 ${paths.map(([name,title,copy,caseName,image,link,call,href,sector],i)=>`<article id="cas-${i}" class="field-view" data-field="${sector}">
 <div><p class="kicker">${name}</p><h3>${title}</h3><p>${copy}</p>
 <a class="button" data-intent href="${href}">${call}</a><a class="field-detail text-link" href="${business.find(b=>b[0]===sector)[2]}">Voir les solutions →</a><a href="/contact" class="ap-sector-link text-link" data-preview="${sampleJob[sector]}">Tester la maquette à mon nom ↗</a></div>
 <a class="field-shot" href="${link}"><img width="960" height="600" src="${image}" loading="lazy" decoding="async" alt=""><span>${caseName}<b aria-hidden="true">↗</b></span></a>
 </article>`).join('')}
 <div class="field-tail"><a class="text-link" href="/services">Toutes les prestations</a><a class="text-link" lang="en" href="/en/web-design-for-trades">Web design for tradespeople</a></div>
 </section>`}

export const software={
 title:'Logiciel métier sur mesure pour TPE et PME | Roseval Design',
 description:'Planning, réservations, interventions et suivi de dossiers. Identifiez les doubles saisies de votre équipe et préparez un devis de logiciel métier sur mesure.',
 schema:[{'@type':'Service',name:'Développement de logiciels métier sur mesure',provider:{'@id':'https://rosevaldesign.com/#organization'},areaServed:markets,url:'https://rosevaldesign.com/logiciel-metier-sur-mesure'}],
 body:`<article class="wrap section rv-soft">
 <p class="kicker">Développement sur mesure</p>
 <h1>Un logiciel métier pour <em>votre équipe.</em></h1>
 <p class="soft-lead">Une réservation prise au téléphone, recopiée dans un tableau, puis ressaisie à l’accueil. Si vous décrivez cette journée à deux collègues, à quel moment chacun perd-il le fil ? C’est par là que je commence.</p>
 <a class="button" href="/contact#besoin=Logiciel%20m%C3%A9tier">Décrire mon besoin</a>
 <section class="field-view"><div><h2>À l’accueil d’un <em>bowling.</em></h2>
 <p>Un groupe arrive en avance alors que deux pistes sont encore occupées. Dans Lanevo, le planning et l’état des pistes permettent de vérifier ce qui se libère avant d’installer le groupe.</p><a class="text-link" href="/#logiciel">Voir la démo de Lanevo</a></div>
 <a class="field-shot" href="/#logiciel"><img src="/lanevo/overview.webp" width="960" height="600" alt="Écran de suivi des pistes dans Lanevo"><span>Lanevo · Accueil et réservations ↗</span></a></section>
 <section class="soft-est" hidden><h2>Combien de temps prend <em>la ressaisie ?</em></h2>
 <p>Choisissez une tâche répétitive. Ajustez ces valeurs d’exemple pour estimer le temps que votre équipe y consacre.</p>
 <div class="soft-inputs"><label>Opérations par jour<input type="number" min="0" max="100000" value="12"></label><label>Minutes par opération<input type="number" min="0" max="1440" step="any" value="3"></label><label>Jours par mois<input type="number" min="1" max="31" value="20"></label></div>
 <output aria-live="polite"></output><p>Durée actuelle estimée. Le gain réel dépend des étapes qui peuvent être automatisées. Ces valeurs restent sur votre appareil.</p></section>
 <section><h2>Adapter un outil ou <em>en créer un ?</em></h2>
 <p>Si un réglage de votre agenda suffit, mieux vaut le conserver. Un développement spécifique devient intéressant lorsque vos règles de planning, vos droits d’accès ou vos échanges entre logiciels ne sont plus couverts.</p>
 <p>Pour préparer le devis, décrivez une opération de bout en bout, le nombre de postes et vos outils actuels. Je vérifie avec vous les possibilités de connexion avant de chiffrer un premier périmètre, la reprise des données et la maintenance.</p>
 <p>Je travaille à distance avec les équipes en France, en Belgique, en Suisse, au Québec, au Maroc et ailleurs. Un exemple fictif suffit pour démarrer, sans données de clients.</p>
 <div class="field-tail"><a class="button" href="/contact#besoin=Logiciel%20m%C3%A9tier">Demander un devis logiciel</a><a class="text-link" href="/applications">Voir les applications</a></div></section>
 </article>`
};

