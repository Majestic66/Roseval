import {suite} from './suite.mjs';
import {esc} from './templates.mjs';

const origin='https://rosevaldesign.com';
const guides={
  studio:{
    title:'Roseval Studio | Montage vidéo et sous-titres en ligne',
    category:'MultimediaApplication',topic:'Monter une vidéo de chantier',
    intro:'Filmez la pièce au même endroit avant et après les travaux. Dans Studio, alignez les deux plans pour que la transformation soit visible dès la première seconde.',
    steps:['Importez les deux séquences et choisissez le format vertical pour un Reel ou horizontal pour votre site.',
      'Recoupez les plans sur un repère fixe, comme l’angle d’une porte. Ajoutez un titre et des sous-titres pour une lecture sans son.',
      'Relisez le montage en plein écran avant l’export. Vérifiez que le texte reste lisible sur les zones claires.'],
    note:'Pour une longue vidéo, faites d’abord un essai d’export avec quelques secondes. La durée du rendu dépend de la machine et de la définition des fichiers.',
    next:'designer',more:'Créer la couverture dans Designer'
  },
  designer:{
    title:'Roseval Designer | Créer des affiches et visuels en ligne',
    category:'DesignApplication',topic:'Décliner une affiche pour les réseaux',
    intro:'Une nouvelle carte, une soirée, une ouverture de boutique… Partez d’une seule composition et gardez les mêmes couleurs et les mêmes caractères sur les différents formats.',
    steps:['Choisissez un format d’affiche ou une publication et importez une photo que vous avez le droit d’utiliser.',
      'Posez le titre sur une partie calme de l’image. Pour une invitation, mettez la date et le lieu en évidence.',
      'Dupliquez la composition pour le format vertical. Recadrez la photo, déplacez les textes et exportez les deux versions.'],
    note:'Regardez chaque visuel à la taille d’un écran de téléphone. Si le lieu ou la date deviennent difficiles à lire, réduisez le texte secondaire.',
    next:'studio',more:'Passer au montage vidéo avec Studio'
  },
  architect:{
    title:'Roseval Architect | Plan 2D et aménagement intérieur 3D',
    category:'DesignApplication',topic:'Préparer un projet de cuisine en 3D',
    intro:'Avant de choisir une finition, comparez deux implantations à partir des dimensions de votre pièce. Le plan permet de contrôler les passages et la vue 3D aide à apprécier les volumes.',
    steps:['Relevez les longueurs des murs, la hauteur sous plafond et les dimensions des portes et fenêtres.',
      'Tracez le plan, placez les ouvertures puis ajoutez les meubles du catalogue. Contrôlez le dégagement devant les tiroirs.',
      'Passez en 3D pour examiner les perspectives. Comparez les références et le coût des fournitures pour chaque implantation.'],
    note:'Les prix du catalogue sont des repères. Vérifiez les cotes sur place, les stocks et les tarifs de l’enseigne avant toute commande.',
    next:'designer',more:'Présenter le projet dans Designer'
  }
};
const tutorials={
  architect:['Comparer deux façades','Dans le showroom, choisissez Argile puis enregistrez la vue. Passez à la finition Encre sans déplacer le curseur de lumière. Vous pouvez maintenant comparer les deux teintes dans les mêmes conditions avant de préparer votre plan.'],
  designer:['Décliner une affiche','Saisissez le nom de votre événement et exportez une version centrée. Essayez la palette Azur avec le titre à gauche et téléchargez la seconde proposition pour comparer leur lisibilité.'],
  studio:['Changer le rythme d’une boucle','Lancez les deux plans de Pulsar, inversez-les et passez à demi-vitesse. Déplacez le curseur près de la troisième seconde pour examiner le raccord. Les exports de vos propres montages se font dans Studio.'],
  lanevo:['Installer le groupe Iris','Choisissez la piste 02, installez Iris puis simulez une manche. Pour le groupe suivant, choisissez une autre piste marquée libre. Revenez sur la piste 02 pour retrouver le score de la première équipe.']
};
const products=suite.map(a=>({...a,...guides[a.key],label:'Roseval '+a.name,
  path:'/outils/roseval-'+a.key,image:'/suite/'+a.key+'-ui.webp'}));
const lanevo={
  key:'lanevo',label:'Lanevo',path:'/outils/lanevo',image:'/lanevo/overview.webp',
  title:'Lanevo | Logiciel de gestion de bowling pour l’accueil',
  category:'BusinessApplication',field:'Logiciel métier',alt:'Tableau des pistes de bowling dans Lanevo',
  description:'Découvrez Lanevo, le logiciel de Roseval Design qui réunit réservations, file d’attente, suivi des pistes de bowling et scores à l’accueil.',
  topic:'Suivre une soirée depuis le comptoir',
  intro:'Un groupe arrive en avance, deux pistes se libèrent et une autre est en intervention. Lanevo rapproche les informations dont l’accueil a besoin pour décider qui passe ensuite.',
  steps:['Retrouvez les réservations et vérifiez le nombre de joueurs à l’arrivée du groupe.',
    'Consultez le tableau des pistes et la file d’attente pour choisir les pistes disponibles.',
    'Suivez les parties et les scores. En fin de session, consultez les résultats du groupe avant de préparer la rotation suivante.'],
  note:'La compatibilité avec les équipements du centre se vérifie au cas par cas. Pour préparer une démo, indiquez le nombre de pistes et le système que vous utilisez.',
  url:origin+'/outils/lanevo',more:'Étudier un logiciel sur mesure'
};
const all=[...products,lanevo];

export async function writeProducts(write){
  const title='Outils Roseval | Montage vidéo, design graphique et plans 3D';
  const description='Comparez les trois applications de Roseval Design pour monter une vidéo, créer une affiche ou aménager une pièce en 3D. Découvrez aussi Lanevo.';
  await write('/outils',{title,description,schema:[{'@type':'ItemList','@id':origin+'/outils#list',name:title,
    itemListElement:all.map((a,i)=>({'@type':'ListItem',position:i+1,name:a.label,url:origin+a.path}))}],
    body:`<section class="wrap rd-guide"><p class="kicker">Roseval Design · Applications</p><h1>Quel outil choisir&nbsp;?</h1>
    <p>Vous préparez une présentation de chantier ? Tracez la pièce dans Architect, composez une planche avec vos vues dans Designer, puis montez les séquences du chantier dans Studio. Pour un simple avant-après, deux photos prises du même angle et une légende suffisent. Ouvrez chaque fiche pour retrouver les étapes et un exemple à tester.</p>
    <a class="text-link" href="/showroom">Essayer les outils dans le showroom →</a><div class="rd-links">${products.map(a=>`<a href="${a.path}"><img width="1360" height="846" alt="${esc(a.alt)}" src="${a.image}"><div><span class="kicker">${a.field}</span><h2>${a.label} ↗</h2><p>${a.description}</p></div></a>`).join('')}</div>
    <h2>Pour les professionnels du bowling</h2><p>${lanevo.description}</p><a class="button" href="${lanevo.path}">Découvrir Lanevo</a></section>`});
  for(const a of all){
    const pro=a===lanevo;
    const entity={'@type':pro?'SoftwareApplication':'WebApplication','@id':a.url+'#app',url:a.url,
      name:a.label,description:a.description,applicationCategory:a.category,inLanguage:'fr-FR',
      screenshot:origin+a.image,mainEntityOfPage:{'@id':origin+a.path+'#webpage'},publisher:{'@id':origin+'/#organization'}};
    if(!pro)entity.browserRequirements='Navigateur moderne avec JavaScript';
    await write(a.path,{title:a.title,description:a.description,schema:[entity],
      body:`<article class="wrap rd-guide"><nav aria-label="Fil d’Ariane"><a href="/">Accueil</a> / <a href="/outils">Outils</a> / ${a.label}</nav>
      <div class="rd-first"><div><p class="kicker">${a.field}</p><h1>${a.label}</h1><p>${a.description}</p>
      ${pro?'<a class="button" href="/#logiciel">Voir la démo</a> <a class="text-link" href="/contact#besoin=Logiciel%20m%C3%A9tier">Demander un rendez-vous</a>':`<a class="button" href="${a.url}">Ouvrir ${a.label} ↗</a>`}</div>
      <img fetchpriority="high" src="${a.image}" alt="${esc(a.alt)}"></div>
      <section><h2>${tutorials[a.key][0]}</h2><p>${tutorials[a.key][1]}</p><a class="button" href="/showroom#${a.key}">Essayer la démo interactive →</a><h2>${a.topic}</h2><p>${a.intro}</p><ol>${a.steps.map(s=>'<li>'+s+'</li>').join('')}</ol>
      <p>${a.note}</p><a class="text-link" href="${pro?'/logiciel-metier-sur-mesure':'/outils/roseval-'+a.next}">${a.more} →</a></section></article>`});
  }
}

// Keep editorial headlines intact while giving long articles a concise search title.
const titles = {
  'llms-txt-visibilite-reponses-ia':'Fichier llms.txt et visibilité dans les réponses IA',
  'securiser-agent-ia-no-code-approbation-humaine':'Sécuriser un agent IA no-code par validation humaine',
  'tri-naturel-javascript-references-produits':'Tri naturel en JavaScript avec Intl.Collator',
  'bouton-demander-devis-mobile-site-artisan':'Bouton de devis sur mobile pour un site artisan',
  'ia-web-design-revolution':'Comment tester une maquette web créée avec l’IA ?',
  'seo-local-toulouse-2026':'SEO local à Toulouse pour les artisans',
  'sortie-structuree-ia-json-gemini':'Vérifier une sortie JSON structurée de Gemini',
  'refonte-site-internet-artisan-occitanie':'Refonte de site artisan en Occitanie et budget',
  'menu-restaurant-en-ligne-qr-code':'Menu de restaurant en ligne avec un QR code durable',
  'creer-affiche-ia-identite-visuelle':'Créer une affiche avec l’IA en respectant sa charte',
  'definition-importance-seo':'Le SEO en trois vérifications pour votre site',
  'typescript-7-1-tester-mise-a-jour':'TypeScript 7.1 – Tester la mise à jour du projet',
  'passkey-recuperation-compte':'Passkeys et récupération de compte',
  'presenter-chantier-renovation':'Photos avant et après un chantier de rénovation',
  'eviter-doubles-reservations-planning':'Éviter les doubles réservations dans un planning',
  'tester-restauration-sauvegarde-logiciel-metier':'Tester la restauration d’un logiciel métier'
}
export const journalTitle=p=>(titles[p.slug]||p.title)+' | Roseval Design';

const reading={
  affiche:['creer-affiche-ia-identite-visuelle','Créer une affiche avec l’IA en gardant sa charte graphique'],
  seo:['definition-importance-seo','Comprendre le référencement avec trois vérifications simples'],
  planning:['eviter-doubles-reservations-planning','Éviter de confirmer deux réservations sur un même créneau'],
  site:['pourquoi-avoir-site-web-2026','À quoi sert un site web quand on a déjà Instagram ?'],
  video:['video-site-web-chargement-au-clic','Intégrer une vidéo sans ralentir la page'],
  chantier:['presenter-chantier-renovation','Photographier un chantier avant et après les travaux'],
  sauvegarde:['tester-restauration-sauvegarde-logiciel-metier','Vérifier qu’une sauvegarde peut être restaurée'],
  maquette:['ia-web-design-revolution','Tester une maquette web avant de la développer'],
  references:['tri-naturel-javascript-references-produits','Trier les références produits dans le bon ordre'],
  compte:['passkey-recuperation-compte','Prévoir la récupération d’un compte avec une passkey'],
  devis:['bouton-demander-devis-mobile-site-artisan','Placer le bouton de devis sur mobile'],
  donnees:['sortie-structuree-ia-json-gemini','Vérifier les données extraites d’un document'],
  menus:['menu-restaurant-en-ligne-qr-code','Publier un menu de restaurant accessible par QR code']
};
const related={
  '/outils/roseval-designer':'affiche','/outils/roseval-architect':'chantier',
  '/outils/roseval-studio':'video','/outils/lanevo':'planning',
  '/logiciel-metier-sur-mesure':'planning','/creer-site-web':'site','/creation-site-web-toulouse':'site',
  '/identite-visuelle-toulouse':'affiche','/referencement-local-toulouse':'seo','/concept':'menus',
  '/realisations/ap-design':'chantier','/realisations/fl-renovation':'devis',
  '/realisations/dpc-immobilier':'site','/realisations/cabinet-dentaire':'seo',
  '/realisations/yvette-est-unique':'affiche','/realisations/ljdc':'planning',
  '/realisations/beat-hunter':'maquette','/realisations/trading-bot':'donnees',
  '/realisations/helpy-express':'compte','/realisations/cv-genius':'donnees',
  '/realisations/immo-inspect-express':'sauvegarde','/realisations/prixfrance':'references',
  '/realisations/turf-predictor-pro':'maquette'
};
const appCases={
  'helpy-express':'helpy-express','immo-inspect-express':'immo-inspect-express',
  'beat-hunter':'beat-hunter','ljdc':'ljdc','cv-genius':'cvgeniuspro',
  'trading-bot':'tradingbotairosevaldesign','prixfrance':'prixfrance'
};
function linkArticle(html,url) {
  const match=reading[related[url]];
  if(!match)return html;
  const [slug,label]=match;
  const href='/blog/'+slug;
  if(html.includes('href="'+href+'"'))return html;
  const anchor='<a href="'+href+'">'+esc(label)+'</a>';
  if(url.startsWith('/realisations/'))return html.replace('Pour préparer votre projet</h2><ul>','Pour préparer votre projet</h2><ul><li>'+anchor+'</li>');
  const aside='<aside class="rd-reading" aria-label="À lire dans le Journal"><span>Dans le Journal</span>'+anchor+'</aside>';
  if(url.startsWith('/outils/'))return html.replace('</section></article>',aside+'</section></article>');
  if(html.includes('</article>'))return html.replace('</article>',aside+'</article>');
  return html.replace('</main>','<div class="wrap">'+aside+'</div></main>');
}

export function improveSearch(url,html){
  html=linkArticle(html,url);
  if(url.startsWith('/blog/')){
    const context=(url+' '+html.match(/<title>(.*?)<\/title>/)?.[1]).toLowerCase();
    const [href,label]=[
      [/restaurant|menu-/, '/site-internet-restaurant','Mettre en ligne la carte du restaurant'],
      [/affiche|identite-visuelle|graphique|image-generee/,'/showroom#designer','Composer une affiche avec Designer'],
      [/vid[eé]o/,'/showroom#studio','Essayer un montage dans Studio'],
      [/sauvegarde|n8n|planning|typescript|gemini|logiciel|agent-ia|passkey/,'/logiciel-metier-sur-mesure','Étudier un logiciel métier'],
      [/boutique|produits|ecommerce/,'/site-ecommerce-commercant','Préparer une boutique en ligne'],
      [/référencement|seo|llms/,'/services#service-3','Travailler la visibilité de mon site'],
      [/artisan|menuisier|chantier/,'/devis-site-internet-artisan','Préparer un site pour mon activité artisanale'],
      [/.*/,'/configurateur','Préparer ma demande de devis']
    ].find(([test])=>test.test(context)).slice(1);
    html=html.replace('</main>','<div class="wrap rd-more"><a class="text-link" href="'+href+'">'+label+' →</a></div></main>');
  }
  const app=all.find(a=>a.path===url);
  const title=html.match(/<title>(.*?)<\/title>/s)[1];
  const desc=html.match(/<meta name="description" content="([^"]*)"/)[1];
  if(url==='/showroom'){
    html=html.replace(/((?:name="twitter:image"|property="og:image") content=")[^"]*/g,'$1'+origin+'/showroom/cuisine.webp')
      .replace(/(property="og:image:alt" content=")[^"]*/,'$1Cuisine Rive, finition de l’îlot personnalisable');
  }
  const alt=app?esc(app.alt):html.match(/property="og:image:alt" content="([^"]*)"/)?.[1]||'Roseval Design';
  if(app)html=html.replace(/((?:name="twitter:image"|property="og:image") content=")[^"]*/g,'$1'+origin+app.image)
    .replace(/(property="og:image:alt" content=")[^"]*/,'$1'+alt);
  let extra='';
  for(const [key,val] of Object.entries({'og:image:alt':alt,'twitter:image:alt':alt,'twitter:title':title,'twitter:description':desc,'twitter:card':'summary_large_image'})){
    const attr=(key.startsWith('og:')?'property':'name')+'="'+key+'"';
    if(!html.includes(attr))extra+='<meta '+attr+' content="'+val+'">';
  }
  if(url==='/applications')html=html.replace('</main>','<div class="wrap rd-more"><a class="button" href="/outils">Comparer les outils Roseval</a></div></main>');
  const graph=[];
  html=html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,(tag,json)=>{
    const data=JSON.parse(json);
    if(!data['@graph'])return tag;
    graph.push(...data['@graph'].filter(n=>n['@type']!=='BreadcrumbList'));return '';
  });
  const page=graph.find(n=>n['@type']==='WebPage');
  if(url!=='/'){
    const en=url==='/en'||url.startsWith('/en/');
    const trail=[[en && url!=='/en'?'/en':'/',en?'Home':'Accueil']];
    for(const [path,name] of [['/outils','Outils'],['/realisations','Réalisations'],['/blog','Journal']]){
      if(url.startsWith(path+'/'))trail.push([path,name]);
    }
    trail.push([url,app?.label||page.name.split(' | ')[0]]);
    page.breadcrumb={'@id':origin+url+'#breadcrumb'};
    graph.push({'@type':'BreadcrumbList',...page.breadcrumb,itemListElement:trail.map(([path,name],i)=>({'@type':'ListItem',position:i+1,name,item:origin+path}))});
  }
  if(url.startsWith('/realisations/')){
    const work=graph.find(n=>n['@type']==='CreativeWork');
    const host=appCases[url.split('/').pop()];
    if(host && work){
      const base='https://'+host+'.vercel.app/';
      // These are portfolio studies. Identify the actual site shown in the study.
      work.about={'@type':'WebSite',url:base,name:work.name};
    }
  }
  const service=graph.find(n=>n['@type']==='Service');
  if(service){
    service['@id']=origin+url+'#service';
    page.mainEntity={'@id':service['@id']};
  }
  if(app)page.mainEntity={'@id':app.url+'#app'};
  if(url==='/outils')page.mainEntity={'@id':origin+'/outils#list'};
  const data=JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c');
  return html.replace('</head>',()=>extra+'<script type="application/ld+json">'+data+'</script></head>');
}
