import {suite} from './suite.mjs';
import {data,esc} from './templates.mjs';
const names=['Architect','Studio','Designer','Lanevo','Web','Jeux'];
const keys=names.map(n=>n.toLowerCase());
const icons=[
 'M3 9 12 4 21 9 12 14Z M3 9V17L12 22 21 17V9M12 14V22',
 'M4 3H20V21H4ZM9 8V16L16 12Z',
 'M12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9Z',
 'M8 3H5L2 21H22L19 3H16M12 2V7M12 11V14M12 18V21',
 'M2 4H22V18H2ZM12 18V21M8 21H16M2 8H22',
 'M7 6H17Q21 6 22 16Q22 21 16 16H8Q2 21 2 16Q3 6 7 6ZM6 11H10M8 9V13M16 12H16.1M18 10H18.1'
];
const tips=[
 ['Cuisine Rive','Choisissez la finition de l’îlot et faites varier la lumière sur le marbre et le bois.','Dessinez votre propre pièce, placez les meubles et comparez les fournitures dans Architect.'],
 ['Pulsar','Montez une boucle de six secondes en inversant les deux plans. Réglez la vitesse et la couleur.','Importez vos propres vidéos, ajoutez des titres et préparez votre export dans Studio.'],
 ['Édition libre','Composez une affiche, choisissez sa palette et téléchargez-la au format PNG.','Retrouvez les modèles, les outils de mise en page et les formats sociaux dans Designer.'],
 ['La soirée commence','Un groupe arrive au comptoir. Sélectionnez une piste libre pour l’installer, puis suivez la partie.','Cette simulation utilise des groupes fictifs. Découvrez le tableau des pistes et les écrans de Lanevo.'],
 ['Maison Amafolia','Passez du téléphone à l’ordinateur et faites glisser le séparateur pour découvrir la refonte.','Concept indépendant présenté à partir des captures du site et de la proposition Roseval.'],
 ['Dans le tempo','Touchez la cible au passage de la pulsation dans la couronne rose. Vous avez cinq essais.','Un mini-jeu de précision pour le showroom. Dans Beat Hunter, prenez la tête de votre label musical.']
];
const next=['Ouvrir Architect','Ouvrir Studio','Ouvrir Designer','Découvrir Lanevo','Explorer les concepts','Jouer à Beat Hunter'];
const destinations=[...keys.slice(0,3).map(k=>suite.find(s=>s.key===k).url),'/outils/lanevo','/concept#amafolia',data.projects.find(p=>p.title==='Beat Hunter').link];
const button=(label,action)=>'<button type="button" class="sx-b" data-do="'+action+'">'+label+'</button>';
const choices=(key,values,selected=0)=>'<div class="sx-choices">'+values.map((v,i)=>'<button type="button" data-'+key+'="'+i+'" aria-pressed="'+(i===selected)+'">'+v+'</button>').join('')+'</div>';
const range=(title,id,from,to,value)=>'<label class="sx-range">'+title+' <output for="'+id+'">'+value+' %</output><input type="range" min="'+from+'" max="'+to+'" value="'+value+'" id="'+id+'"></label>';
const visuals=[
 '<canvas width="1536" height="1024" aria-label="Cuisine en noyer, marbre et îlot personnalisable"></canvas><img class="sx-base" width="1536" height="1024" src="/showroom/cuisine.webp" loading="lazy" decoding="async" alt="Îlot en laque sauge, éclairé par deux suspensions ambrées" fetchpriority="high"><span class="sx-stamp">RIVE &nbsp; / &nbsp; 01</span>',
 '<video playsinline muted preload="none" data-poster="/showroom/pulsar.webp" aria-label="Film 3D sans son, deux sculptures en mouvement"></video><div class="sx-track"><button type="button" data-do="play">Lecture</button><input id="seek" type="range" min="0" max="599" value="0" aria-label="Position dans le montage"><output>0,0 s</output></div>',
 '<canvas width="1080" height="1350" aria-label="Aperçu de votre affiche au format quatre cinquièmes"></canvas>',
 '<div class="sx-floor"><header><b>LANEVO</b><span>Simulation · 19 h 30</span></header><div class="sx-lanes"></div><div class="sx-score"></div></div>',
 '<div class="sx-machine"><img alt="Proposition de refonte Amafolia"><img alt="Site original Amafolia"><i></i><input aria-label="Comparer les sites Amafolia" type="range" min="0" max="100" value="46"></div>',
 '<div class="sx-game"><span>Précision</span><strong>0 / 500</strong><button type="button" data-do="hit" aria-label="Frapper au bon moment"><i></i><b>Jouer</b></button><span class="sx-hint">5 pulsations</span></div>'
];
const controls=[
 '<div class="sx-colors" role="group" aria-label="Finition de l’îlot">'+['Sauge','Argile','Ivoire','Encre','Forêt'].map((v,i)=>'<button type="button" aria-label="'+v+'" title="'+v+'" data-color="'+i+'" aria-pressed="'+(!i)+'" style="--sw:'+['#a19873','#ae5941','#efdfbf','#28303f','#315e50'][i]+'"></button>').join('')+'</div><p class="sx-current" aria-live="polite">Laque mate · Sauge</p>'+range('Lumière','light',0,100,65)+button('Enregistrer la vue ↓','photo'),
 '<div class="sx-cuts"><span>01 &nbsp; Ruban</span><span>02 &nbsp; Onde</span></div>'+button('Inverser les plans ⇄','order')+choices('speed',['× 0,5','× 1','× 1,5'],1)+choices('tone',['Original','Solaire','Glacier']),
 '<label>Titre de l’affiche<input type="text" id="poster-title" value="AURA" maxlength="24" autocomplete="off"></label>'+choices('palette',['Prisme','Azur','Corail'])+choices('align',['Centré','À gauche'])+button('Télécharger le PNG ↓','poster'),
 '<div class="sx-queue" aria-live="polite"></div>'+button('Installer le groupe','assign')+button('Simuler une manche','round')+button('Recommencer','reset'),
 choices('device',['Ordinateur','Mobile'])+'<div class="sx-legend"><span>Avant</span><span>Après</span></div>'+range('Part de l’original','split',0,100,46),
 '<div class="sx-feedback" role="status">Prêt à jouer ?</div>'+button('Nouvelle partie','new')
];
const panels=keys.map((key,i)=>`<article class="sx-panel" data-room="${key}" style="--accent:${['#ffca99','#c6a9ff','#ffadde','#83dcff','#ffcc9a','#fb94d8'][i]}" ${i?'hidden':''}>
 <div class="sx-art">${visuals[i]}</div>
 <div class="sx-info"><p class="sx-id">0${i+1} &nbsp; / &nbsp; ${i<3?'Roseval ':''}${names[i]}</p>
 <h2>${tips[i][0]}</h2><p>${tips[i][1]}</p>
 <div class="sx-controls">${controls[i]}</div>
 <p class="sx-error" role="status" hidden></p>
 <a class="button" href="${esc(destinations[i])}" ${destinations[i].startsWith('https:')?'target="_blank" rel="noopener noreferrer"':''}>${next[i]} ↗</a>
 <p class="sx-fine">${tips[i][2]}</p></div>
 </article>`).join('');
export const showroom={
 title:'Showroom interactif | Cuisine, vidéo et design | Roseval Design',
 description:'Personnalisez une cuisine, montez une vidéo et créez une affiche. Découvrez aussi Lanevo, une refonte avant et après et un jeu de précision.',
 body:`<section class="wrap sx" data-showroom>
  <div class="sx-heading"><h1>Le <em>showroom.</em></h1><a class="text-link" href="/configurateur">Préparer mon projet →</a></div>
  <nav class="sx-nav" aria-label="Choisir une expérience">${keys.map((k,i)=>`<a href="#${k}" id="${k}" ${!i?'aria-current="true"':''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${icons[i]}"/></svg>${names[i]}</a>`).join('')}</nav>
  <noscript>Activez JavaScript pour manipuler les démos ou <a href="/outils">découvrez les outils</a>.</noscript>
  ${panels}
  <p class="sx-bottom">Les essais restent sur votre appareil. Les logiciels complets s’ouvrent avec un projet distinct. <a href="/outils">Voir les guides</a></p>
 </section>
 <section class="wrap rd-guide"><h2>Trois essais à faire dans le showroom</h2>
  <p>Dans Architect, changez la finition de l’îlot en gardant la même lumière. Déplacez ensuite le curseur pour observer son effet sur la teinte choisie. Dans Studio, inversez les deux plans de Pulsar et regardez le raccord à mi-parcours. Quel ordre raconte le mieux la scène ?</p>
  <p>Pour une affiche, ouvrez Designer et remplacez le titre par le nom de votre événement. Passez du texte centré à l’alignement à gauche. Téléchargez le visuel puis regardez-le sur votre téléphone pour juger de la lisibilité.</p>
  <h2>Une soirée avec Lanevo</h2>
  <p>Dans <a class="text-link" href="#lanevo">la démo du bowling</a>, sélectionnez la piste 02 et installez le groupe Iris. Simulez une manche, puis choisissez la piste 04 pour accueillir Luna. Revenez sur la piste 02 pour vérifier le score d’Iris. La file d’attente indique quel groupe installer ensuite. Vous pouvez recommencer la simulation pour essayer un ordre différent.</p>
  <a class="text-link" href="/outils">Retrouver les étapes dans les guides →</a></section>`,
 schema:[{'@type':'ItemList',name:'Showroom Roseval',itemListElement:keys.map((k,i)=>({'@type':'ListItem',position:i+1,name:tips[i][0],url:'https://rosevaldesign.com/showroom#'+k}))}]
};
