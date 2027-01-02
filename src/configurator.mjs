import {catalog} from '../public/assets/metiers.js';
import {contactForm,esc} from './templates.mjs';
export const categories=[
 ['Site vitrine',1,3,'Présenter votre activité et recevoir des demandes.'],
 ['E-commerce',3,6,'Vendre en ligne et gérer un catalogue.'],
 ['Refonte de site',2,5,'Moderniser un site existant et ses parcours.'],
 ['Application web',5,10,'Concevoir un outil adapté à votre équipe.'],
 ['Identité visuelle',1,2,'Définir un logo et un univers graphique.']
];
export const sectors=[
 ['artisan','Artisanat','ap-design','AP Design'],
 ['commerce','Commerce','yvette-est-unique','Yvette est unique'],
 ['restaurant','Restauration','amafolia','Amafolia'],
 ['immobilier','Immobilier','dpc-immobilier','DPC Immobilier'],
 ['loisirs','Loisirs','lanevo','Lanevo'],
 ['autre','Autre activité','fl-renovation','FL Rénovation']
];
// The interactive selector loads its own compact list, without the mockup media.
export const jobGroups=Object.entries(Object.groupBy(catalog.filter(d=>d.key!=='autre-activite'),d=>d.group))
 .map(([group,items])=>[group,items.map(d=>['job-'+d.key,d.label,d.ref])]);
const opts=[
 ['seo','SEO et visibilité','Aider vos clients à vous trouver.'],
 ['brand','Identité visuelle','Créer un logo et une charte graphique.'],
 ['care','Maintenance','Suivre les mises à jour et les sauvegardes.'],
 ['booking','Réservation en ligne','Choisir une date ou un créneau.'],
 ['visual','Configurateur ou scène 3D','Visualiser les options avant de choisir.'],
 ['sync','Connexion à un outil métier','Éviter de recopier les informations.']
];
const styles=[['Épuré','ap-design'],['Immersif','beat-hunter'],['Coloré','helpy-express'],['Institutionnel','dpc-immobilier']];
const steps=['Projet','Options','Style','Récapitulatif'];
export const configurator={
 title:'Préparer un projet web ou logiciel | Roseval Design',
 description:'Choisissez votre activité, vos fonctionnalités et votre style. Préparez un message personnalisé avec un délai indicatif pour demander un devis gratuit.',
 body:`<section class="wrap plan" data-plan>
  <div class="sx-heading"><h1 class="sx-title">Votre <em>projet.</em></h1><a class="text-link" href="/contact">Contacter directement le studio →</a></div>
  <p>Choisissez ce qui vous plaît. Votre message se prépare au fil de vos réponses, sans inscription.</p>
  <noscript>Le configurateur nécessite JavaScript. <a href="/contact">Écrire au studio.</a></noscript>
  <div class="plan-grid" hidden><div class="plan-left">
   <nav aria-label="Étapes du projet">${steps.map((s,i)=>'<button type="button" data-step="'+i+'"><span>0'+(i+1)+'</span> '+s+'</button>').join('')}</nav>
   <div data-stage><h2 tabindex="-1">De quoi avez-vous besoin ?</h2>
    <label class="plan-sector">Votre activité<select id="industry">${sectors.map(([key,label])=>'<option value="'+key+'">'+label+'</option>').join('')}</select></label><a class="text-link" data-view-job href="/#apercu">Essayer une maquette interactive →</a>
    <div class="plan-pick">${categories.map(([name,min,max,note],i)=>`<label><input type="radio" name="kind" value="${esc(name)}" data-min="${min}" data-max="${max}" ${!i?'checked':''}><span><b>${name}</b><small>${note}</small></span></label>`).join('')}</div>
   </div>
   <div data-stage hidden><h2 tabindex="-1">Quelles fonctionnalités ?</h2>
    <p>Vous pouvez passer directement à l’étape suivante.</p>
    <div class="plan-pick">${opts.map(([key,name,note])=>`<label><input type="checkbox" name="${key}" value="${key}"><span><b>${name}</b><small>${note}</small></span></label>`).join('')}</div>
    <p class="plan-empty" hidden>L’identité visuelle est déjà incluse. Passez au choix de la direction graphique.</p>
   </div>
   <div data-stage hidden><h2 tabindex="-1">Quel style vous attire ?</h2>
    <div class="plan-style">${styles.map(([name,slug])=>`<label><img loading="lazy" src="/portfolio/${slug}.webp" width="1600" height="900" alt=""><input type="radio" name="style"><b>${name}</b></label>`).join('')}</div>
    <label><input type="radio" name="style" checked><b>À définir ensemble</b></label>
   </div>
   <div data-stage hidden><h2 tabindex="-1">Votre demande de devis</h2>
    <p>Relisez et complétez le message avant de l’envoyer. Aucun engagement à ce stade.</p>
    ${contactForm(categories.map(([name])=>'<option>'+esc(name)+'</option>').join(''))}
   </div>
   <div class="plan-actions"><button data-back class="text-link" type="button">← Retour</button><button type="button" class="button" data-next>Continuer →</button></div>
  </div>
  <aside><div role="status"><p class="kicker">Votre sélection</p><p class="plan-kind"></p><p class="plan-time"></p><p class="plan-extra"></p></div>
   <p class="plan-note">Ce délai reste indicatif. Je confirme avec vous le calendrier et les prestations avant de préparer le devis.</p>
   <div class="plan-sample"><p>Projets à découvrir</p>${sectors.map(([key,name,slug,label])=>`<a data-sample="${key}" href="${slug==='amafolia'?'/concept#amafolia':slug==='lanevo'?'/outils/lanevo':'/realisations/'+slug}" target="_blank" rel="noopener" hidden>${label} ↗</a>`).join('')}
   <a data-second target="_blank" rel="noopener" href="/realisations">Toutes les réalisations ↗</a></div>
  </aside></div>
  <p class="plan-note">Pour une refonte, gardez le lien de votre site sous la main. À la dernière étape, indiquez ce que vos clients ont du mal à trouver et ce que vous souhaitez conserver. Vous pourrez relire et modifier votre demande avant de l’envoyer.</p>
 </section>
 <section class="wrap rd-guide">
  <h2>Que préciser dans votre demande ?</h2>
  <p>Pour un site vitrine, partez du dernier appel reçu. Si les clients demandent souvent si vous intervenez chez eux, indiquez les communes que vous couvrez. Si votre équipe perd du temps à réclamer les mêmes photos, décrivez celles qui permettent de préparer un devis.</p>
  <p>Pour une boutique, choisissez un produit et racontez une commande complète. Un acheteur sélectionne une taille, ajoute un prénom puis retire son colis en magasin. À quel moment vérifiez-vous le stock ? Qui valide la personnalisation ? Ces réponses permettent de distinguer les options indispensables de celles qui peuvent attendre.</p>
  <p>Pour un logiciel métier, donnez un exemple de changement de dernière minute. Qui déplace le rendez-vous, qui doit être prévenu et où le nouvel horaire doit-il apparaître ? Utilisez des noms fictifs et précisez quels outils vous voulez conserver.</p>
 </section>`
};
