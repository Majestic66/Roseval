// Free text, photos and simulation answers never enter the measurement API.
const box=document.querySelector('#apercu');
const $=s=>box.querySelector(s);
const editor=$('.ap-compose'),form=$('#contact-form'),message=form.elements.message;
const picker=$('.ap-selector'),sector=$('#ap-sector'),search=$('#ap-search'),group=$('#ap-group');
const brand=$('#ap-brand'),city=$('#ap-city'),screen=$('.ap-screen'),demo=$('.ap-demo');
const styles={maison:'Élégant',pure:'Épuré',cinema:'Cinéma',pulse:'Audacieux'};
const inks={Sable:'#ffdfa7',Corail:'#ff997c',Lilas:'#d5b9ff',Menthe:'#8df3cd',Azur:'#8cdeff',Citron:'#e0fc71',Rose:'#ffbedd'};
// Demo navigation, call to action, panel title, feature to include in the brief.
const flows={
 table:['Nos espaces','Réserver une table','Votre table','la réservation de table en ligne'],
 pickup:['La carte','Préparer ma commande','Retrait sur place','la commande en ligne avec retrait sur place'],
 shop:['Collection','Voir la sélection','Votre sélection','un catalogue avec panier interactif'],
 engrave:['Créations','Personnaliser un objet','Votre inscription','la personnalisation des produits en direct'],
 book:['Prestations','Prendre rendez-vous','Votre rendez-vous','la prise de rendez-vous en ligne'],
 event:['Formules','Imaginer mon événement','Votre événement','la préparation d’un événement sur mesure'],
 area:['Travaux','Décrire mon chantier','Votre chantier','une demande de devis avec surface et calendrier'],
 repair:['Services','Demander une intervention','Votre intervention','une demande d’intervention avec degré d’urgence'],
 project:['Solutions','Parler de mon projet','Votre projet','un formulaire guidé pour préciser le projet'],
 visit:['Sélection','Planifier une visite','Votre visite','la prise de rendez-vous pour une visite'],
 stay:['Séjours','Choisir mes dates','Votre séjour','la réservation de séjours par date et durée'],
 trip:['Trajets','Préparer mon trajet','Votre trajet','une demande de trajet avec départ et destination'],
 rent:['Locations','Choisir une durée','Votre location','la location par date et durée'],
 course:['Programme','Choisir une séance','Votre séance','la réservation d’une séance par créneau'],
 tickets:['Programme','Choisir mes places','Vos places','une billetterie en ligne']
};
let catalog,normalize,job,style,tone,choice,generated='',loadJobs;
const drafts=new Map();
let measuredJob='non-precise';
function measure(step){
 try{window.RosevalAnalytics?.journey?.(form,'preview',step,measuredJob,style)}catch{}
}
const el=(tag,cls='',text='')=>{
 const n=document.createElement(tag);n.className=cls;n.textContent=text;return n;
};
function button(label,fn,cls=''){
 const n=el('button',cls,label);n.type='button';n.onclick=fn;return n;
}
function pressed(n,state){n.setAttribute('aria-pressed',String(state))}
function focus(n){n.focus({preventScroll:true})}
function pane(mode){
 const writing=mode==='compose',choosing=mode==='picker';
 $('.ap-grid').hidden=choosing;
 picker.hidden=!choosing;
 editor.hidden=!writing;
 $('.ap-create').hidden=$('.ap-next').hidden=writing;
 box.classList.toggle('writing',writing);
 box.scrollTop=0;
 if(writing)focus($('.ap-compose h2'));
 if(choosing)focus(search);
}
function filter(){
 const terms=normalize(search.value).split(' ');
 const matches=catalog.filter(d=>(!group.value||d.group===group.value)&&terms.every(t=>d.terms.includes(t)));
 const nodes=document.createDocumentFragment();
 let last;
 for(const d of matches){
  if(last!==d.group){nodes.append(el('h3','',d.group));last=d.group}
  const link=button(d.label,()=>choose(d));
  pressed(link,d.key===job.key);
  nodes.append(link);
 }
 $('.ap-count').textContent=matches.length?matches.length+' métier'+(matches.length===1?'':'s'):'Ajoutez votre métier ci-dessous.';
 $('.ap-jobs').replaceChildren(nodes);
 $('.ap-jobs').scrollTop=0;
 $('[data-custom]').textContent=search.value.trim()?'Utiliser « '+search.value.trim()+' » →':'Autre activité →';
}
function choose(d,origin='job'){
 measuredJob=origin==='default'?'non-precise':d.key;
 job=d;
 choice={item:d.items[0]};
 style=d.look;
 tone=Object.keys(inks)[catalog.findIndex(x=>x.key===d.key)%7];
 if(d.key==='restaurant')tone='Sable';
 $('#ap-sector span').textContent=d.label;
 $('#ap-sector small').textContent=(catalog.length-1)+' métiers  ⌄';
 brand.placeholder=d.brand;
 $('#ap-line').value='';
 $('#ap-line').placeholder=d.title;
 updateTitle();
 showCover();
 identity();paint();home();
 pane('create');
 if(box.open){focus(sector);if(origin==='job')measure('job')}
}
function updateTitle(){
 $('.ap-title').textContent=$('#ap-line').value.trim()||job.title;
}
let customURL,uploadId=0;
function showCover(){
 const d=job;
 $('.ap-hero .ap-try').textContent=flows[d.flow][1]+'  ↗';
 const image=new Image();
 image.alt='';image.decoding='async';
 image.onload=()=>image.classList.add('visible');
 image.onerror=()=>image.remove();
 image.src=customURL||d.image;
 $('.ap-pic').replaceChildren(image);
}
function identity(){
 const name=brand.value.trim()||job.brand;
 $('.ap-logo span').textContent=name;
 $('.ap-logo b').textContent=name.split(/\s+/).slice(0,2).map(s=>Array.from(s)[0]).join('').toUpperCase();
 $('.ap-place').textContent=[job.label,city.value.trim()].filter(Boolean).join(' · ');
}
function paint(){
 screen.dataset.style=style;
 screen.style.setProperty('--accent',inks[tone]);
 for(const n of $('.ap-styles').children)pressed(n,n.textContent===styles[style]);
 for(const n of $('.ap-palette').querySelectorAll('button'))pressed(n,n.title===tone);
}
function home(){
 screen.classList.remove('testing');
 $('.ap-menu').textContent=flows[job.flow][0]+'  ↗';
 $('.ap-hero').hidden=false;
 demo.hidden=true;
 demo.replaceChildren();
}
function panel(title){
 screen.classList.add('testing');
 $('.ap-menu').textContent='← Accueil';
 $('.ap-hero').hidden=true;
 demo.hidden=false;
 const head=el('h3','',title);
 head.tabIndex=-1;
 demo.replaceChildren(head);
 focus(head);
}
function row(title,control){
 const label=el('label','ap-row',title);
 label.append(control);
 demo.append(label);
}
function options(key,values){
 const set=el('div','ap-options');
 choice[key]??=values[0];
 for(const value of values){
  const n=button(value,()=>{
   choice[key]=value;
   for(const option of set.children)pressed(option,option===n);
  });
  pressed(n,value===choice[key]);
  set.append(n);
 }
 demo.append(set);
}
function stepper(key,label,initial,max=50){
 choice[key]??=initial;
 const group=el('div','ap-step'),value=el('output');
 const minus=button('−',()=>move(-1)),plus=button('+',()=>move(1));
 minus.setAttribute('aria-label','Diminuer '+label.toLowerCase());
 plus.setAttribute('aria-label','Augmenter '+label.toLowerCase());
 function move(increment){
  choice[key]+=increment;value.textContent=String(choice[key]);
  minus.disabled=choice[key]<=1;plus.disabled=choice[key]>=max;
 }
 move(0);
 group.append(el('span','',label),minus,value,plus);demo.append(group);
}
function date(){
 const input=el('input');input.type='date';
 const now=new Date();
 const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 input.min=iso(now);
 now.setDate(now.getDate()+1);
 input.value=choice.date||iso(now);
 input.required=true;
 input.oninput=()=>choice.date=input.value;
 input.oninput();
 row(job.flow==='stay'?'Arrivée':'Date',input);
}
function field(key,label,initial){
 const input=el('input');
 input.type='text';input.autocomplete='off';input.maxLength=28;
 input.value=choice[key]??initial;input.required=true;
 input.oninput=()=>{choice[key]=input.value.trim();input.setCustomValidity(choice[key]?'':'Complétez ce champ')};
 input.oninput();row(label,input);
 return input;
}
function simulate(){
 measure('demo');
 const f=job.flow;
 panel(flows[f][2]);
 options('item',job.items);
 if(['table','book','event','visit','stay','trip','rent','course','tickets'].includes(f))date();
 if(['book','visit','course','pickup','table'].includes(f))options('time',f==='table'?['12:30','19:30','20:30']:f==='pickup'?['11:00','13:30','18:00']:['09:30','14:00','16:30']);
 if(f==='stay')stepper('nights','Nuits',2,90);
 if(f==='rent')stepper('days','Jours',1,365);
 if(['table','stay','tickets'].includes(f))stepper('people',f==='tickets'?'Places':'Personnes',2,20);
 if(f==='event')stepper('people','Invités',25,1000);
 if(f==='area'){
  const range=el('input');range.type='range';range.min=1;range.max=500;
  range.value=choice.area||75;
  const label=el('label','ap-range'),out=el('output');
  range.oninput=()=>{choice.area=range.value;out.textContent='Surface · '+choice.area+' m²'};
  range.oninput();label.append(out,range);demo.append(label);
 }
 if(['area','project'].includes(f))options('timing',['Dès que possible','Sous 3 mois','À définir']);
 if(f==='repair')options('timing',['Urgent','Cette semaine','À planifier']);
 if(f==='trip'){
  field('start','Départ',city.value.trim().slice(0,28)||'Centre-ville');
  field('end','Arrivée','Gare centrale');
 }
 if(f==='engrave'){
  const input=field('text','Inscription','Camille');
  const output=el('output','ap-engrave',input.value);
  input.addEventListener('input',()=>output.textContent=input.value);
  demo.append(output);
 }
 if(['shop','engrave','pickup'].includes(f))stepper('qty','Quantité',1,99);
 demo.append(button(f==='shop'?'Ajouter au panier →':'Voir le récapitulatif →',recap,'ap-try'));
}
function recap(){
 for(const input of demo.querySelectorAll('input'))if(!input.reportValidity())return;
 measure('recap');
 const c=choice;
 panel(job.flow==='shop'?'Votre panier':'Votre récapitulatif');
 const details=[c.item,c.date&&c.date.split('-').reverse().join('/'),c.time,c.timing,
  c.nights&&c.nights+(c.nights>1?' nuits':' nuit'),c.days&&c.days+(c.days>1?' jours':' jour'),c.area&&c.area+' m²',
  c.people&&c.people+(job.flow==='tickets'?(c.people>1?' places':' place'):' pers.'),c.text&&'« '+c.text+' »',
  c.qty&&'× '+c.qty,c.start&&c.start+' → '+c.end].filter(Boolean).join(' · ');
 demo.append(el('p','ap-summary',details),el('p','ap-disclaimer','Démonstration uniquement. Aucune demande envoyée.'),
  button('Modifier mes choix',simulate,'ap-try'));
}
const file=$('#ap-file'),info=$('#ap-info');
function resetCover(){
 uploadId++;
 if(customURL)URL.revokeObjectURL(customURL);
 customURL=null;
 file.value='';
 info.textContent='La photo reste sur cet appareil.';
 $('[data-reset-photo]').hidden=true;
 showCover();
}
file.onchange=()=>{
 const f=file.files[0];if(!f)return;
 const id=++uploadId,bad='Essayez une photo JPG, PNG ou WebP de moins de 5 Mo.';
 if(f.size>5e6||!['image/jpeg','image/webp','image/png'].includes(f.type)){
  info.textContent=bad;file.value='';return;
 }
 const url=URL.createObjectURL(f),img=new Image();
 img.onload=()=>{
  if(id!==uploadId){URL.revokeObjectURL(url);return}
  if(customURL)URL.revokeObjectURL(customURL);
  customURL=url;
  info.textContent='Photo locale, exclue du message.';
  $('[data-reset-photo]').hidden=false;
  showCover();home();
 };
 img.onerror=()=>{URL.revokeObjectURL(url);if(id===uploadId){info.textContent=bad;file.value=''}};
 img.src=url;
};
$('[data-reset-photo]').onclick=resetCover;
function prepare(){
 const who=brand.value.trim(),where=city.value.trim();
 generated=['Bonjour Antonny,',
  'J’ai essayé votre maquette « '+job.label+' »'+(who?' pour '+who:'')+(where?' ('+where+')':'')+'.',
  'J’aime le style '+styles[style]+' en '+tone.toLowerCase()+'. Je voudrais un site qui propose '+flows[job.flow][3]+'.',
  $('#ap-line').value.trim()?'Mon accroche serait « '+$('#ap-line').value.trim()+' ».':'',
  'Comment l’adapter à mon activité ?'].filter(Boolean).join('\n');
 message.value=drafts.get(job.label)??generated;
 form.elements.projectType.value='Aperçu web · '+job.label;
 const status=$('.form-status');
 status.className='form-status';status.textContent='';
 pane('compose');measure('prepare');
}
function setup(data){
 ({catalog,normalize}=data);
 group.add(new Option('Tous les secteurs',''));
 for(const name of new Set(catalog.map(d=>d.group)))group.add(new Option(name,name));
 for(const [key,name] of Object.entries(styles)){
  $('.ap-styles').append(button(name,()=>{if(style!==key){style=key;paint();measure('style')}}));
 }
 for(const [name,color] of Object.entries(inks)){
  const swatch=button('',()=>{if(tone!==name){tone=name;paint();measure('color')}});
  swatch.title=name;swatch.setAttribute('aria-label',name);
  swatch.style.setProperty('--swatch',color);
  $('.ap-palette').append(swatch);
 }
}
const direct=()=>location.hash.match(/^#apercu(?:\/([a-z0-9-]+))?$/);
const pauseRose=detail=>document.dispatchEvent(new CustomEvent('roseval-preview',{detail}));
async function openPreview(key){
 const opening=!box.open;
 if(opening){box.showModal();pauseRose(true)}
 try{
  loadJobs??=import('./metiers.js?v=1').then(setup);
  await loadJobs;
  if(!box.open)return;
  const directJob=catalog.find(d=>d.key===key);
  if(!job||key)choose(directJob||catalog[0],directJob?'direct':'default');
  if(opening)measure('open');
  if(directJob)measure('job');
  $('.ap-wait').hidden=true;
 }catch{
  loadJobs=null;
  $('.ap-wait').firstChild.textContent='L’aperçu est indisponible. ';
  $('.ap-wait').hidden=false;
 }
}
if(typeof box.showModal==='function'&&form.dataset.ready){
 for(const link of document.querySelectorAll('a[data-preview][href="/contact"]')){
  link.setAttribute('aria-haspopup','dialog');
  link.addEventListener('click',e=>{
   if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
   e.preventDefault();openPreview(link.dataset.preview);
  });
 }
 brand.oninput=city.oninput=identity;
 $('#ap-line').oninput=updateTitle;
 sector.onclick=()=>{search.value='';group.value='';filter();pane('picker');measure('picker')};
 search.oninput=group.onchange=filter;
 search.onkeydown=e=>{
  if(e.key==='Enter'&&!e.isComposing){
   e.preventDefault();
   ($('.ap-jobs button')||$('[data-custom]')).click();
  }
 };
 $('[data-custom]').onclick=()=>{
  const base=catalog.find(d=>d.key==='autre-activite');
  choose({...base,label:search.value.trim()||base.label});
 };
 $('[data-cancel]').onclick=()=>{pane('create');focus(sector)};
 $('.ap-logo').onclick=home;
 $('.ap-menu').onclick=()=>demo.hidden?simulate():home();
 $('.ap-hero .ap-try').onclick=simulate;
 $('[data-prepare]').onclick=prepare;
 $('[data-edit]').onclick=()=>{
  if(form.querySelector('[type=submit]').disabled)return;
  measure('edit');
  if(message.value!==generated)drafts.set(job.label,message.value);
  else drafts.delete(job.label);
  pane('create');focus(sector);
 };
 form.addEventListener('roseval-sent',()=>{
  drafts.clear();brand.value=city.value=$('#ap-line').value='';
  resetCover();identity();updateTitle();home();
  editor.classList.add('sent');
  $('.ap-compose h2 span').hidden=true;
  $('.ap-compose h2 span:last-child').hidden=false;
  focus($('.ap-compose h2'));box.scrollTop=0;
 });
 box.addEventListener('close',()=>{
  if(job)measure('close');
  pauseRose(false);
  if(direct())history.replaceState(history.state,'',location.pathname+location.search);
  if(editor.classList.contains('sent')){
   editor.classList.remove('sent');
   $('.ap-compose h2 span').hidden=false;
   $('.ap-compose h2 span:last-child').hidden=true;
   choose(catalog[0],'default');
  }
 });
 if(direct())openPreview(direct()[1]||new URLSearchParams(location.search).get('metier'));
 window.addEventListener('hashchange',()=>{if(direct())openPreview(direct()[1]||new URLSearchParams(location.search).get('metier'))});
}
