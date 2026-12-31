const designs={
 artisan:{
  label:'Artisanat', brand:'Atelier Sève', tag:'Agencement sur mesure', title:'Du bois,\ndu caractère.', action:'Décrire mon projet',
  example:'Bonjour, votre cuisine en chêne me plaît. Est-ce possible chez moi, sur un mur de 3,60 m ?',
  advice:'Je joindrais la photo choisie à la demande de devis. Vous sauriez tout de suite ce qui plaît à votre client.',
  goal:'montrer mes réalisations et recevoir des demandes de devis plus précises'
 },
 resto:{
  label:'Restaurant', brand:'Maison Alba', tag:'Table de saison', title:'On vous garde\nune table ?', action:'Réserver une table',
  example:'Bonsoir, avez-vous une table pour huit samedi à 20 h, si possible en terrasse ?',
  advice:'Je laisserais le bouton de réservation visible pendant que vos clients parcourent la carte.',
  goal:'présenter ma carte et faciliter les réservations de tables'
 },
 shop:{
  label:'Boutique', brand:'Maison Lune', tag:'Collection personnalisée', title:'Un prénom,\nune pièce unique.', action:'Personnaliser ma pièce',
  example:'Bonjour, est-ce que je peux faire graver deux prénoms et voir le résultat avant de commander ?',
  advice:'Je montrerais le prénom choisi sur l’objet avant le passage au panier.',
  goal:'vendre en ligne et aider mes clients à choisir leurs options avant la commande'
 },
 property:{
  label:'Immobilier', brand:'Rive Sud', tag:'Immobilier de quartier', title:'La ville,\nà votre fenêtre.', action:'Demander une visite',
  example:'Bonjour, le trois-pièces avec vue sur les quais est-il encore disponible pour une visite vendredi ?',
  advice:'Je joindrais la référence du bien à chaque demande pour organiser une visite dès le premier échange.',
  goal:'présenter mes biens et recevoir des demandes de visite avec la bonne référence'
 },
 service:{
  label:'Services', brand:'Studio Nova', tag:'Conseil sur mesure', title:'Un projet ?\nFaisons le point.', action:'Choisir un créneau',
  example:'Bonjour, je lance mon activité en mars. Pourrions-nous faire le point mardi matin en visio ?',
  advice:'Je proposerais un premier rendez-vous juste après un exemple concret de votre accompagnement.',
  goal:'expliquer mes services et simplifier la prise de rendez-vous'
 },
 other:{
  label:'Autre activité', brand:'Maison Horizon', tag:'Notre savoir-faire', title:'Tout commence\npar votre idée.', action:'Parlons-en',
  example:'Bonjour, je viens de découvrir votre travail. Pourriez-vous m’aider à adapter cette idée à mon projet ?',
  advice:'Je partirais de la question que vos clients posent le plus souvent pour construire votre première page.',
  goal:'faire découvrir mon activité et donner envie à mes visiteurs de me contacter'
 }
};
const box=document.querySelector('#apercu');
const $=s=>box.querySelector(s);
const sector=$('#ap-sector'), brand=$('#ap-brand'), form=$('form');
const editor=$('.ap-compose'), screen=$('.ap-screen'), sample=$('.ap-try');
const message=form.elements.message;
const drafts=new Map();
let generated='';
function showExample(active){
 sample.setAttribute('aria-expanded',String(active));
 $('.ap-tip').hidden=active;
 $('.ap-note').hidden=!active;
}
function identity(){
 const name=brand.value.trim()||designs[sector.value].brand;
 $('.ap-logo span').textContent=name;
 $('.ap-logo b').textContent=Array.from(name)[0].toLocaleUpperCase('fr');
}
function redraw(){
 const d=designs[sector.value];
 screen.dataset.sector=sector.value;
 brand.placeholder='Ex. '+d.brand;
 identity();
 $('.ap-headline small').textContent=d.tag;
 $('.ap-headline p').textContent=d.title;
 $('.ap-try span').textContent=d.action;
 $('.ap-note p').textContent=d.example;
 $('.ap-advice').textContent=d.advice;
 showExample(false);
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
  screen.animate?.([{opacity:.55,transform:'scale(1.015)'},{opacity:1,transform:'none'}],{duration:380,easing:'ease-out'});
}
function compose(active){
 editor.hidden=!active;
 $('.ap-create').hidden=active;
 $('.ap-next').hidden=active;
 box.classList.toggle('writing',active);
 box.scrollTop=0;
 $(active?'.ap-compose h2':'#apercu-title').focus({preventScroll:true});
}
function prepare(){
 const d=designs[sector.value],name=brand.value.trim();
 generated='Bonjour Antonny,\n'+(name?'Pour « '+name+' », je':'Je')+' souhaite '+d.goal+'. Pouvez-vous me proposer une première idée et un devis ?';
 message.value=drafts.get(sector.value)??generated;
 form.elements.projectType.value='Aperçu web · '+d.label;
 const status=$('.form-status');
 status.className='form-status';
 status.textContent='';
 compose(true);
}
function openPreview(){
 if(box.open)return;
 if(!screen.dataset.sector)redraw();
 box.showModal();
}
if(typeof box.showModal==='function' && form.dataset.ready){
 for(const [key,d] of Object.entries(designs))sector.add(new Option(d.label,key));
 for(const link of document.querySelectorAll('[data-preview]')){
  link.setAttribute('aria-haspopup','dialog');
  link.addEventListener('click',e=>{
   if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
   e.preventDefault();
   openPreview();
  });
 }
 brand.addEventListener('input',identity);
 sector.addEventListener('change',redraw);
 sample.addEventListener('click',()=>showExample($('.ap-note').hidden));
 $('[data-prepare]').addEventListener('click',prepare);
 $('[data-edit]').addEventListener('click',()=>{
  if(form.querySelector('[type=submit]').disabled)return;
  if(message.value!==generated)drafts.set(sector.value,message.value);
  else drafts.delete(sector.value);
  compose(false);
 });
 form.addEventListener('roseval-sent',()=>{
  drafts.clear();
  brand.value='';
  identity();
  $('.ap-compose').classList.add('sent');
  $('.ap-compose h2 span').hidden=true;
  $('.ap-compose h2 span:last-child').hidden=false;
  $('.ap-compose h2').focus({preventScroll:true});
  box.scrollTop=0;
 });
 box.addEventListener('close',()=>{
  if(location.hash==='#apercu')history.replaceState(history.state,'',location.pathname+location.search);
  if(editor.classList.contains('sent')){
   editor.classList.remove('sent');
   $('.ap-compose h2 span').hidden=false;
   $('.ap-compose h2 span:last-child').hidden=true;
   editor.hidden=true;
   $('.ap-create').hidden=$('.ap-next').hidden=false;
   box.classList.remove('writing');
   showExample(false);
  }
 });
 if(location.hash==='#apercu')openPreview();
 window.addEventListener('hashchange',()=>{if(location.hash==='#apercu')openPreview()});
}
