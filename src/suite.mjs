import {readFileSync} from 'node:fs';

export const suite = [
  {
    key:'studio', id:'studio-video', name:'Studio', field:'Montage vidéo',
    description:'Assemblez vos plans, ajoutez des sous-titres et exportez votre film depuis le navigateur.',
    alt:'Roseval Studio, modèle Éclipse et outils de montage vidéo',
    size:[2098,749]
  },
  {
    key:'designer', id:'designer', name:'Designer', field:'Création graphique',
    description:'Composez une affiche, retouchez une photo et déclinez votre identité sur les réseaux sociaux.',
    alt:'Roseval Designer, formats de publication et collection de modèles à personnaliser',
    size:[2243,701]
  },
  {
    key:'architect', id:'architect', name:'Architect', field:'Aménagement 3D',
    description:'Dessinez votre plan, agencez la pièce en 3D et comparez les prix des fournitures.',
    alt:'Roseval Architect, cuisine Atelier Rive et outils de conception de plans',
    size:[1696,1280]
  },
  {
    key:'assistant', id:'assistant', name:'Assistant', field:'Voix et documents',
    description:'Dictez une idée, résumez un PDF ou posez une question à voix haute. Le modèle se télécharge au premier usage.',
    alt:'Roseval Assistant, conversation locale, documents et mode vocal'
  }
].map(app => ({
  ...app, url:'https://roseval-'+app.key+'.vercel.app/',
  // Small inline marks use local IDs so they work on every route.
  mark:readFileSync(new URL('../public/suite/'+app.key+'.svg',import.meta.url),'utf8')
    .replace(/<svg /, '<svg class="suite-mark" aria-hidden="true" ')
    .replace(/(id="|href="#|url\(#)(\w+)/g,'$1rv-'+app.key+'-$2')
}));

const mark = (app,place) => app.mark.replaceAll('rv-'+app.key+'-',place+'-'+app.key+'-');
const svg = d => `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const launch = svg('M5 19 19 5M6 5h13v13');
const expand = svg('M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5');
const down = svg('m6 9 6 6 6-6');
const close = svg('M5 5l14 14M5 19 19 5');

export function navigation(url) {
  const link = ([href,label]) => `<a href="${href}"${url===href||url.startsWith(href+'/')?' aria-current="page"':''}>${label}</a>`;
  return `<details class="universe-menu">
    <summary>Univers ${down}</summary>
    <div class="universe-map">
      <div><p>La suite Roseval</p>
        ${suite.map(a=>`<a href="/#${a.id}">${mark(a,'map')}<span>${a.name}<small>${a.field}</small></span></a>`).join('')}
      </div>
      <div><p>Découvrir</p>
        ${[['/#sites','Sites et boutiques'],['/applications','Applications'],['/#jeux','Jeux'],['/concept','Concepts'],['/#logiciel','Lanevo'],['/#metiers','Votre métier']].map(link).join('')}
      </div>
    </div>
  </details>` + [['/realisations','Réalisations'],['/services','Services'],['/#studio','Le studio'],['/blog','Journal']].map(link).join('');
}
export const shortcuts = `<div class="suite-shortcuts"><a href="#univers">La suite ${down}</a>
  ${suite.map(a=>`<a href="#${a.id}" aria-label="Découvrir Roseval ${a.name}">${mark(a,'deck')}<span>${a.name}</span></a>`).join('')}
</div>`;

// A single active panel, with a different motion signature for each product.
function stage(a) {
  if(a.key==='assistant') return `<div class="suite-voice">
    <svg viewBox="0 0 640 420" fill="none">
      <defs><linearGradient id="wave-light"><stop stop-color="#777bff" stop-opacity="0"/><stop offset=".37" stop-color="#a8e8ff"/><stop offset=".58" stop-color="#efaeff"/><stop offset="1" stop-color="#e653ff" stop-opacity="0"/></linearGradient></defs>
      <g stroke="url(#wave-light)">${Array.from({length:22},(_,i)=>`<path opacity="${i===8?1:.27}" d="M0 210C170 ${140+i*6} 167 ${358-i*5} 299 ${152-i*2}S450 ${283+i*4} 640 186"/>`).join('')}</g>
    </svg>
    <div class="suite-orb"><i></i><i></i><i></i></div>
  </div>`;
  // Embedded first paint, generated from the same artwork at 128px wide.
  const tiny=readFileSync(new URL('./suite-previews/'+a.key+'.webp',import.meta.url)).toString('base64');
  const detail = {
    studio:`<div class="suite-film"><div></div><i></i><i></i><i></i><b></b></div>`,
    designer:`<div class="suite-selection"><i></i><i></i><i></i><i></i>${svg('M3 2 21 13l-8 1.5L9 22Z')}</div>`,
    architect:'<div class="suite-plan"></div>'
  };
  return `<img loading="lazy" decoding="async" fetchpriority="low" src="/suite/${a.key}.webp" width="${a.size[0]}" height="${a.size[1]}" alt="" draggable="false">
    <img class="suite-tiny" width="${a.size[0]}" height="${a.size[1]}" alt="" draggable="false" src="data:image/webp;base64,${tiny}">${detail[a.key]}`;
}

export const suiteSection = `<section class="suite wrap" id="univers" aria-labelledby="suite-title">
  ${suite.map(a=>`<span class="suite-target" id="${a.id}"></span>`).join('')}
  <div class="suite-heading">
    <h2 id="suite-title">La suite <em>Roseval.</em></h2>
    <div class="suite-pick" role="group" aria-label="Choisir un outil Roseval">
      ${suite.map((a,i)=>`<a href="#${a.id}" aria-controls="panel-${a.key}"${i===0?' aria-current="true"':''}>${mark(a,'tabs')}${a.name}</a>`).join('')}
    </div>
  </div>
  <div class="suite-panels">
    ${suite.map(a=>`<article id="panel-${a.key}" class="suite-panel" data-app="${a.key}" aria-labelledby="title-${a.key}">
      <div class="suite-visual" aria-hidden="true">${stage(a)}</div>
      <div class="suite-info">
        <p class="kicker">${a.field}</p>
        <h3 id="title-${a.key}">Roseval <span>${a.name}</span></h3>
        <p class="suite-desc">${a.description}</p>
        <div class="suite-links">
          <a class="button" target="_blank" rel="noopener noreferrer" href="${a.url}">Ouvrir ${a.name} ${launch}<span class="sr-only"> (nouvel onglet)</span></a>
          <a class="suite-preview" href="/suite/${a.key}-ui.webp" data-alt="${a.alt}">${expand} Voir l’interface</a>
        </div>
      </div>
    </article>`).join('')}
  </div>
  <div class="suite-more">
    <a href="/roseval-plus"><strong>Roseval +</strong><span>Identité, carrousels et maquettes</span>${launch}</a>
    <a href="/kits"><strong>Roseval Kits</strong><span>Modèles pour artisans</span>${launch}</a>
  </div>
  <dialog class="suite-dialog" aria-labelledby="suite-caption">
    <div><h3 id="suite-caption"></h3><button type="button" autofocus aria-label="Fermer l’aperçu">${close}</button></div>
    <img width="1360" height="846" alt="">
    <a target="_blank" rel="noopener noreferrer">Ouvrir l’application ${launch}</a>
  </dialog>
</section>`;
