import {contactForm} from './templates.mjs';
export const tradeFR='/devis-site-internet-artisan',tradeEN='/en/web-design-for-trades';
export const isTrade=u=>u===tradeFR||u===tradeEN;
const base='https://rosevaldesign.com';
export function trades(en,css){
 const t=(fr,english)=>en?english:fr;
 const url=en?tradeEN:tradeFR;
 const title=t('Devis création de site internet artisan dès 399 € HT | Roseval','Web design for tradespeople & contractors | Roseval Design');
 const description=t('Artisans du bâtiment, comparez création et refonte. Découvrez un site de cuisiniste, choisissez vos priorités et demandez un devis gratuit partout en France.','Get a website quote for your trade business. See a real kitchen design project, compare a new site with a redesign and request a remote quote from France.');
 const options=en?['New website','Website redesign','Online store']:['Création de site artisan','Refonte de site artisan','Boutique en ligne'];
 let form=contactForm(options.map(o=>'<option>'+o+'</option>').join(''));
 if(en)form=form.replace('Nom / Entreprise','Name or business').replace('Votre nom','Your name').replace('vous@entreprise.fr','you@example.com').replace('Votre besoin','Your project').replace('Détails du projet','Project details').replace(/Je suis artisan[^"]+/,'Your trade, country, service area and preferred timeline').replace('Pas besoin d’un cahier des charges complet pour commencer.','A short description is enough. Prices are in euros and exclude tax.').replace('Vos informations servent à répondre à votre demande.','We use your details to respond to your enquiry.').replace('Politique de confidentialité','Privacy policy (French)').replace('Demander mon devis gratuit','Request my free quote');
 const body=`${css}
 <style>
 .trade{overflow-wrap:anywhere}.trade .topline,.trade .project{display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap}
 .trade .topline{font-size:.9rem;color:#ffc3ea;margin-bottom:26px}.trade h1{max-width:22ch;letter-spacing:-.043em}
 .trade .project{margin-block:36px;border-block:1px solid #ffffff2b;padding-block:26px}.trade .project img{display:block;width:100%;border-radius:16px;aspect-ratio:16/10;object-fit:cover;object-position:top}
 .trade .project>*{flex:1 1 310px;min-width:0}.trade .project h2,.trade .search-card h3{margin:0 0 12px}.trade .search-card{background:linear-gradient(135deg,#40203e88,#151122)}.trade .search-card h3{font-size:1.35rem;line-height:1.25;color:#ffbfe9}
 .trade .button,.trade #contact-form button{white-space:normal;max-width:100%;height:auto;min-height:48px;line-height:1.3;padding:15px 20px;text-align:center;margin-right:0}
 .trade p{margin:12px 0}.trade #quote{scroll-margin-top:100px}.trade #contact-form{margin-top:22px;max-width:830px}.trade #contact-form :is(input,select,textarea){font-size:16px;box-sizing:border-box}.trade #guide{border-left:2px solid #f59bdc;padding-left:14px;color:#ffdbf4}
 </style>
 <article class="search-content trade">
 <div class="topline"><span>ROSEVAL DESIGN · ${t('ARTISANS & BÂTIMENT','TRADES & CONSTRUCTION')}</span><a href="${en?tradeFR:tradeEN}" hreflang="${en?'fr':'en'}">${en?'Français':'English'}</a></div>
 <h1>${t('Quel devis pour créer un site internet d’artisan ?','Web design for tradespeople and contractors')}</h1>
 <p class="search-lead">${t('Site vitrine sur mesure dès 399 € HT. Vous posez des cuisines, rénovez des maisons ou dépannez des chaudières ? Le bon site permet à votre client de vérifier votre zone d’intervention et de vous expliquer son besoin dès le premier contact.','Custom business websites from €399 before tax. Help homeowners see the work you do, check whether you cover their area and request an estimate with the right details.')}</p>
 <a href="#quote" class="button primary">${t('Demander mon devis gratuit','Get a free website quote')}</a>
 <div class="project"><a href="/realisations/ap-design"><img src="/portfolio/ap-design.webp" alt="${t('Site vitrine AP Design, cuisines et agencement','AP Design kitchen and interior design website')}"></a>
 <div><h2>${t('Du chantier au premier contact','From a kitchen project to an enquiry')}</h2>
 <p>${t('Pour AP Design, Roseval a réuni les cuisines réalisées et les prestations d’agencement sur un site vitrine. Un particulier peut ainsi repérer un style proche de son projet avant de prendre contact.','Roseval built a portfolio website for AP Design that brings fitted kitchens and interior renovation services together. Prospective clients can find a project similar to theirs before making contact.')}</p>
 <a href="/realisations/ap-design">${t('Voir le projet AP Design','Explore the case study in French')}</a></div></div>
 <h2>${t('Que prévoir selon votre métier ?','What should your site help a customer do?')}</h2>
 <div class="search-grid">${(en?[
 ['Plumbers and heating engineers','Put your call button and working hours first. For planned work, ask for the heating system and postcode.'],
 ['Joiners and kitchen fitters','Show a completed installation with its dimensions and materials. Ask customers for the space available and their preferred finish.'],
 ['Builders and renovators','Pair before and after shots with the scope of work. Ask for the type of property, floor area and target start date.']
 ]:[
 ['Plombier et chauffagiste','Pour une fuite, affichez le téléphone et les horaires dès le premier écran. Pour un remplacement de chaudière, demandez le type d’installation et la commune.'],
 ['Menuisier et cuisiniste','Associez une photo de pose aux dimensions et aux matériaux. Pour chiffrer un placard, demandez la largeur disponible et la finition souhaitée.'],
 ['Maçon et entreprise de rénovation','Montrez le chantier avant et après en précisant les travaux réalisés. Pour le premier échange, demandez la surface, la commune et la période souhaitée.']
 ]).map(([h,p])=>'<section class="search-card"><h3>'+h+'</h3><p>'+p+'</p></section>').join('')}</div>
 <h2>${t('Création, abonnement ou refonte : quel budget ?','New website, monthly plan or redesign?')}</h2>
 <p>${t('La formule simple de 3 à 5 pages démarre à 39 € HT par mois, avec 12 mois d’engagement minimum, soit 468 € HT sur un an au tarif de départ. Le sur-mesure dès 399 € HT fait l’objet d’un devis distinct. Pour vendre des produits avec paiement en ligne, la boutique démarre à 900 € HT.','A simple three to five page website starts at €39 per month with a 12-month minimum (€468 for the first year at the starting rate). Custom builds start at €399 and online stores at €900. These are separate options. All prices exclude tax.')}</p>
 <p>${t('Pour une refonte, indiquez l’adresse de votre site et ce qui vous fait perdre du temps. Le devis peut distinguer la reprise des photos et textes, les redirections des anciennes pages, le formulaire, le domaine, l’hébergement et la maintenance.','For a redesign, include your current website and the biggest issue you want to fix. Ask for separate costs for content migration, URL redirects, enquiry forms, domain registration, hosting and maintenance.')}</p>
 <p>${t('Basé près de Toulouse, je travaille à distance partout en France et étudie les projets à l’étranger. Précisez votre pays et votre fuseau horaire.','I’m Antonny Freval Ros, an independent web developer based near Toulouse, France. For international projects, send your country, time zone and preferred launch date. We can review the scope and mockups remotely by email.')}</p>
 <h2 id="quote">${t('Préparez votre demande de devis','Tell me about your project')}</h2>
 ${form}
 <nav class="search-links" aria-label="${t('Pour aller plus loin','Related pages in French')}"><a href="/creer-site-web">${t('Comparer les offres web','Website packages (FR)')}</a><a href="/blog/refonte-site-internet-artisan-occitanie">${t('Tester votre site avant une refonte','Redesign checklist (FR)')}</a></nav></article>`;
 return {title,description,body,schema:[{'@type':'Service','@id':base+url+'#service',name:t('Création et refonte de sites pour artisans','Website design and redesign for tradespeople'),description,provider:{'@id':base+'/#organization'},url:base+url}]};
}
export function localize(html,url){
 if(!isTrade(url))return html;
 const tags=['fr','en','x-default'].map(lang=>'<link rel="alternate" hreflang="'+lang+'" href="'+base+(lang==='en'?tradeEN:tradeFR)+'">').join('');
 html=html.replace('</head>',tags+'<script type="module" src="/assets/main.js?v=contacts-4"></script><script defer src="/trade-guide.js"></script></head>');
 if(url===tradeFR)return html;
 return html.replace('lang="fr"','lang="en"').replace('fr_FR','en_GB').replace('Aller au contenu','Skip to content').replaceAll('Roseval Design, accueil','Roseval Design home').replace('Ouvrir le menu','Open menu').replace('Navigation principale','Main navigation').replace(/<nav id="primary"[^]*?<\/nav>/,'<nav id="primary" aria-label="Main navigation"><a href="#quote">Get a quote</a><a href="/realisations/ap-design">Portfolio (FR)</a><a href="'+tradeFR+'">Français</a></nav>').replace('href="/contact"','href="#quote"').replace('>Contact</a>','>Quote</a>').replace('Retour en haut de page','Back to top').replace('>Réalisations</a>','>Portfolio (FR)</a>').replace('>Outils</a>','>Tools (FR)</a>').replace('>Journal</a>','>Blog (FR)</a>').replace('Mentions légales','Legal (FR)').replace('Confidentialité','Privacy (FR)').replace('Cookies</a>','Cookies (FR)</a>').replace('Préférences statistiques','Analytics preferences').replace('src="/measurement.js"','src="/measurement.js?v=trade3"');
}
