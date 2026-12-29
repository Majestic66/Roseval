const plan=document.querySelector('[data-plan]');
const $=s=>plan.querySelector(s),all=s=>[...plan.querySelectorAll(s)];
const stages=all('[data-stage]'),tabs=all('[data-step]'),industry=$('#industry');
const form=$('#contact-form'),message=form.elements.message;
const options=all('input[type=checkbox]'),kinds=all('[name=kind]');
const label=el=>el.closest('label').querySelector('b').textContent;
const money=n=>n.toLocaleString('fr-FR')+' € HT';
const params=new URLSearchParams(location.search);
if([...industry.options].some(o=>o.value===params.get('metier')))industry.value=params.get('metier');
const preset=kinds.find(k=>label(k)===params.get('projet'));
if(preset)preset.checked=true;
const examples=[['fl-renovation','FL Rénovation'],['yvette-est-unique','Yvette est unique'],['ap-design','AP Design'],['immo-inspect-express','ImmoInspectExpress'],['dpc-immobilier','DPC Immobilier']];
let step=0,previous='',intro='';
function update(){
 const type=$('[name=kind]:checked'),kind=label(type),index=kinds.indexOf(type);
 const base=+type.value;
 for(const el of options){
  el.disabled=index===4;
  el.closest('label').hidden=el.disabled;
 }
 $('.plan-empty').hidden=index!==4;
 const chosen=options.filter(c=>c.checked&&!c.disabled);
 const fixed=chosen.filter(c=>c.name!=='care').reduce((n,c)=>n+Number(c.value),base);
 const recurring=chosen.find(c=>c.name==='care');
 const extra=chosen.filter(c=>!Number(c.value));
 const amount='Dès '+money(fixed)+(recurring?' + '+money(+recurring.value)+'/mois':'');
 const time=type.dataset.min+' à '+type.dataset.max+' semaines pour la base, après réception des contenus.';
 $('.plan-budget').textContent=amount;
 $('.plan-time').textContent=time;
 $('.plan-extra').textContent=extra.length?'À chiffrer en plus · '+extra.map(label).join(', '):'';
 all('[data-sample]').forEach(a=>a.hidden=a.dataset.sample!==industry.value);
 const sample=$('[data-sample]:not([hidden])');
 const [path,name]=examples[index];
 const second=$('[data-second]');
 second.href='/realisations/'+path;second.textContent=name+' ↗';
 if(second.href===sample.href){second.href='/realisations';second.textContent='Toutes les réalisations ↗'}
 const list=chosen.map(c=>label(c)+(!Number(c.value)?' (sur devis)':'')).join(', ')||'aucune';
 intro=['Bonjour Antonny,','Je souhaite un devis pour mon projet « '+kind+' ».','Activité — '+industry.selectedOptions[0].textContent,'Options — '+list,'Style — '+label($('[name=style]:checked')),amount+' (estimation à confirmer).','Délai indicatif de '+time,'','Mes précisions — '].join('\n');
 if(step===3){
  form.elements.projectType.value=kind;
  const draft=previous&&message.value.startsWith(previous)?message.value.slice(previous.length):message.value;
  if(!draft||draft!==message.value||!previous){
   message.value=intro+draft;previous=intro;refresh.hidden=true;
  }else if(previous!==intro){
   // A manually revised summary is never replaced without an explicit action.
   refresh.hidden=false;
  }
 }
}
const refresh=document.createElement('button');
refresh.type='button';refresh.className='text-link';refresh.textContent='Ajouter le récapitulatif actualisé au message';refresh.hidden=true;
refresh.onclick=()=>{message.value=intro+message.value;previous=intro;refresh.hidden=true;message.focus()};
message.closest('label').after(refresh);
function show(index,move=true){
 step=index;
 stages.forEach((s,i)=>{s.hidden=i!==index;tabs[i].disabled=i>index;
 if(i===index)tabs[i].setAttribute('aria-current','step');else tabs[i].removeAttribute('aria-current')});
 $('[data-back]').hidden=!index;
 $('[data-next]').hidden=index===3;
 $('[data-next]').textContent=index===2?'Préparer le devis →':'Continuer →';
 update();
 if(move){
  stages[index].querySelector('h2').focus({preventScroll:true});
  $('.plan-left').scrollIntoView({block:'start',behavior:'instant'});
 }
}
plan.addEventListener('change',e=>{if(!form.contains(e.target))update()});
tabs.forEach((b,i)=>b.onclick=()=>show(i));
$('[data-next]').onclick=()=>show(step===0&&kinds[4].checked?2:step+1);
$('[data-back]').onclick=()=>show(step===2&&kinds[4].checked?0:step-1);
form.elements.projectType.addEventListener('change',()=>{
 kinds[form.elements.projectType.selectedIndex].checked=true;update();
});
form.addEventListener('reset',()=>{previous='';refresh.hidden=true;setTimeout(()=>{form.elements.projectType.value=label($('[name=kind]:checked'))},0)});
$('.plan-grid').hidden=false;show(0,false);
window.addEventListener('pageshow',update);
