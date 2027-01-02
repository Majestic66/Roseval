(()=>{
 const picker=document.querySelector('.field-pick');
 if(picker){
  const buttons=[...picker.querySelectorAll('button')];
  const panels=buttons.map(b=>document.getElementById(b.getAttribute('aria-controls')));
  const show=i=>{panels.forEach((v,j)=>{v.hidden=i!==j;buttons[j].setAttribute('aria-pressed',String(i===j))})};
  show(0);picker.hidden=false;
  buttons.forEach((b,i)=>b.addEventListener('click',()=>{
   show(i);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)panels[i].animate?.([{opacity:.3,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'});
   window.RosevalAnalytics?.track('sector_select',{sector:panels[i].dataset.field});
  }));
  panels.forEach(v=>v.querySelector('[data-intent]').addEventListener('click',()=>window.RosevalAnalytics?.track('sector_cta_click',{sector:v.dataset.field})));
 }
 const estimator=document.querySelector('.soft-est');
 if(estimator){
  const inputs=[...estimator.querySelectorAll('input')],output=estimator.querySelector('output');
  const update=()=>{
   const [count,minutes,days]=inputs.map(i=>i.valueAsNumber);
   const total=Math.round(count*minutes*days);
   output.textContent=inputs.every(i=>i.value!==''&&i.validity.valid)?Math.floor(total/60).toLocaleString('fr-FR')+' h '+String(total%60).padStart(2,'0')+' min par mois':'Vérifiez les valeurs, dont le nombre de jours entre 1 et 31.';
  };
  estimator.addEventListener('input',update);update();estimator.hidden=false;
 }
 const form=document.querySelector('#contact-form');
 if(form&&location.pathname==='/contact'){
  const select=form.elements.projectType;
  const hints=new Map([['Site vitrine','Quelles prestations et réalisations souhaitez-vous montrer ?'],['E-commerce','Quels produits vendez-vous et comment les livrez-vous ?'],['Logiciel métier','Quelle tâche répétez-vous et quels outils utilisez-vous déjà ?'],['SEO et GEO','Indiquez votre site et les recherches sur lesquelles vous aimeriez apparaître.'],['Refonte','Indiquez votre site actuel et le premier point à améliorer.']]);
  // Preserve old bookmarked query links as well as clean in-site links.
  const params=new URLSearchParams(location.hash.startsWith('#besoin=')?location.hash.slice(1):location.search);
  const sector=params.get('metier');
  const context=new Map([['restaurant','Précisez comment vous gérez la carte et les réservations.'],['immobilier','Comment publiez-vous les biens et organisez-vous les visites ?']]);
  const help=document.createElement('p');help.id='brief-help';help.setAttribute('aria-live','polite');
  form.elements.message.closest('label').before(help);form.elements.message.setAttribute('aria-describedby',help.id);
  const update=()=>{help.textContent=(select.value==='Site vitrine'&&context.get(sector))||hints.get(select.value)||'Que souhaitez-vous faciliter pour vos clients ou votre équipe ?'};
  if([...select.options].some(o=>o.value===params.get('besoin')))select.value=params.get('besoin');
  select.addEventListener('change',update);form.addEventListener('reset',()=>setTimeout(update,0));update();
 }
})();