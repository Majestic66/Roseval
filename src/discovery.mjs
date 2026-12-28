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
    next:'assistant',more:'Préparer le compte rendu avec Assistant'
  },
  assistant:{
    title:'Roseval Assistant | Assistant vocal et lecture de PDF',
    category:'ProductivityApplication',topic:'Préparer une réunion à partir d’un PDF',
    intro:'Transformez un document de travail en une série de questions à poser au prochain rendez-vous. Vous pouvez écrire votre consigne ou la dicter.',
    steps:['Ouvrez Assistant et laissez le modèle se charger. Pour une première utilisation, prévoyez une connexion stable.',
      'Importez le document et demandez un résumé des points validés, des dates et des informations encore manquantes.',
      'Dictez vos remarques et demandez une liste de questions, classées par priorité. Relisez-la avec le document ouvert.'],
    note:'Le microphone est utile pour la dictée. Vous pouvez aussi tout saisir au clavier. Vérifiez toujours les noms, les montants et les dates dans le PDF d’origine.',
    next:'architect',more:'Dessiner un plan dans Architect'
  }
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
  const title='Outils Roseval | Vidéo, design graphique, plans 3D et PDF';
  const description='Comparez les quatre applications de Roseval Design pour monter une vidéo, créer une affiche, aménager une pièce ou résumer un PDF. Découvrez aussi Lanevo.';
  await write('/outils',{title,description,schema:[{'@type':'ItemList','@id':origin+'/outils#list',name:title,
    itemListElement:all.map((a,i)=>({'@type':'ListItem',position:i+1,name:a.label,url:origin+a.path}))}],
    body:`<section class="wrap rd-guide"><p class="kicker">Roseval Design · Applications</p><h1>Quel outil choisir&nbsp;?</h1>
    <p>Quatre outils à ouvrir dans votre navigateur, selon ce que vous voulez créer.</p>
    <div class="rd-links">${products.map(a=>`<a href="${a.path}"><img width="1360" height="846" alt="${esc(a.alt)}" src="${a.image}"><div><span class="kicker">${a.field}</span><h2>${a.label} ↗</h2><p>${a.description}</p></div></a>`).join('')}</div>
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
      ${pro?'<a class="button" href="/#logiciel">Voir la démo</a> <a class="text-link" href="/contact?besoin=Logiciel%20m%C3%A9tier">Demander un rendez-vous</a>':`<a class="button" href="${a.url}">Ouvrir ${a.label} ↗</a>`}</div>
      <img fetchpriority="high" src="${a.image}" alt="${esc(a.alt)}"></div>
      <section><h2>${a.topic}</h2><p>${a.intro}</p><ol>${a.steps.map(s=>'<li>'+s+'</li>').join('')}</ol>
      <p>${a.note}</p><a class="text-link" href="${pro?'/logiciel-metier-sur-mesure':'/outils/roseval-'+a.next}">${a.more} →</a></section></article>`});
  }
}

export function improveSearch(url,html){
  const app=all.find(a=>a.path===url);
  const title=html.match(/<title>(.*?)<\/title>/s)[1];
  const desc=html.match(/<meta name="description" content="([^"]*)"/)[1];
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
    const en=url.startsWith('/en/');
    const trail=[['/',en?'Home':'Accueil']];
    for(const [path,name] of [['/outils','Outils'],['/realisations','Réalisations'],['/blog','Journal']]){
      if(url.startsWith(path+'/'))trail.push([path,name]);
    }
    trail.push([url,app?.label||page.name.split(' | ')[0]]);
    page.breadcrumb={'@id':origin+url+'#breadcrumb'};
    graph.push({'@type':'BreadcrumbList',...page.breadcrumb,itemListElement:trail.map(([path,name],i)=>({'@type':'ListItem',position:i+1,name,item:origin+path}))});
  }
  if(app)page.mainEntity={'@id':app.url+'#app'};
  if(url==='/outils')page.mainEntity={'@id':origin+'/outils#list'};
  const data=JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c');
  return html.replace('</head>',()=>extra+'<script type="application/ld+json">'+data+'</script></head>');
}
