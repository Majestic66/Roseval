// Preserve older bookmarks that opened a section of the former homepage.
const oldHomeSections=new Set(['hero','services','portfolio','about','pricing','process','testimonials','faq','contact']);
function legacyHomeTarget(){return location.pathname==='/'&&oldHomeSections.has(location.hash.slice(1))}
if(legacyHomeTarget())location.replace('/web'+location.hash);
window.addEventListener('hashchange',()=>{if(legacyHomeTarget())location.replace('/web'+location.hash)});
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const intro=legacyHomeTarget()?null:document.querySelector('#roseval-intro');
if(intro){
  let seen=false;
  try{seen=sessionStorage.getItem('roseval-intro-seen')==='1'}catch{}
  if(seen||reduced.matches||typeof intro.showModal!=='function')intro.remove();
  else{
    const frame=intro.querySelector('iframe');
    const previousOverflow=document.documentElement.style.overflow;
    let timeout;
    const finish=()=>{
      clearTimeout(timeout);
      window.removeEventListener('message',receive);
      document.documentElement.style.overflow=previousOverflow;
      intro.close();intro.remove();
    };
    const receive=event=>{
      if(event.origin===location.origin&&event.source===frame.contentWindow&&event.data?.type==='roseval-intro-complete')finish();
    };
    window.addEventListener('message',receive);
    intro.addEventListener('cancel',event=>{event.preventDefault();finish()});
    intro.querySelector('[data-skip-intro]').addEventListener('click',finish);
    frame.addEventListener('error',finish,{once:true});
    frame.addEventListener('load',()=>{
      if(frame.contentDocument?.querySelector('#skip'))intro.querySelector('[data-skip-intro]').hidden=true;
    },{once:true});
    try{sessionStorage.setItem('roseval-intro-seen','1')}catch{}
    document.documentElement.style.overflow='hidden';
    intro.showModal();
    frame.src=frame.dataset.src;
    timeout=setTimeout(finish,15000);
  }
}
const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('#nav');
if(menu&&nav){
  function setOpen(open) {
    menu.setAttribute('aria-expanded',String(open));
    menu.setAttribute('aria-label',open?'Fermer le menu':'Ouvrir le menu');
    nav.classList.toggle('open',open);
  }
  menu.addEventListener('click',()=>setOpen(menu.getAttribute('aria-expanded')!=='true'));
  document.addEventListener('click',e=>{
    if(!menu.contains(e.target) && (!nav.contains(e.target)||e.target.closest('a')))setOpen(false);
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && nav.classList.contains('open')){setOpen(false);menu.focus({preventScroll:true});}
  });
  window.addEventListener('pageshow',()=>setOpen(false));
}
if(!reduced.matches&&'IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('pending');observer.unobserve(e.target)}}),{threshold:.08});document.querySelectorAll('.reveal').forEach(el=>{el.classList.add('pending');observer.observe(el)})}
let toastTimer;function toast(text){const el=document.querySelector('#toast');el.textContent=text;el.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),3500)}
const store={get(key){try{return localStorage.getItem(key)}catch{return null}},set(key,val){try{localStorage.setItem(key,val)}catch{}}};
function openDialog(id){const d=document.querySelector(id);if(d&&!d.open)d.showModal()}
document.querySelectorAll('[data-open-quote]').forEach(b=>b.addEventListener('click',()=>openDialog('#quote-dialog')));
document.querySelectorAll('[data-cookie-settings]').forEach(b=>b.addEventListener('click',()=>openDialog('#cookie-dialog')));
document.querySelectorAll('[data-close-dialog]').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close()}}));
document.querySelector('#copy-email')?.addEventListener('click',async()=>{try{await navigator.clipboard.writeText('roseval.design@gmail.com');toast('Adresse e-mail copiée')}catch{toast('roseval.design@gmail.com')}});
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));document.querySelectorAll('.post-card').forEach(c=>c.hidden=b.dataset.filter!=='Tous'&&c.dataset.category!==b.dataset.filter)}));
document.querySelectorAll('[data-offer]').forEach(b=>b.addEventListener('click',()=>{const s=document.querySelector('#contact-form select');const map={'Formule simple':'Formule simple (39€/mois)','Image de marque':'Image de marque (199€+)','Projet sur mesure':'Site Vitrine (399€)'};if(s)s.value=map[b.dataset.offer]}));
for (const id of ['contact-form','newsletter-form']) {
  const form=document.getElementById(id);
  if(!form)continue;
  const status=form.querySelector('.form-status');
  const submit=form.querySelector('[type=submit]');
  const en=document.documentElement.lang==='en';
  form.addEventListener('input',()=>{
    if(!submit.disabled){status.className='form-status';status.textContent='';}
  });
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(submit.disabled||!form.reportValidity())return;
    const values=Object.fromEntries(new FormData(form));
    if(values._gotcha)return;
    for(const key of ['name','message']){
      const field=form.elements.namedItem(key);
      if(!field)continue;
      const tooLong=field.maxLength>=0 && field.value.length>field.maxLength;
      if(tooLong || field.value.trim().length<Math.max(1,field.minLength)){
        const prompt=tooLong
          ? (en?'Maximum length is '+field.maxLength+' characters.':'La longueur maximale est de '+field.maxLength+' caractères.')
          : (en?'Please fill in this field with more detail.':'Merci de compléter ce champ avec plus de précisions.');
        field.setCustomValidity(prompt);
        field.reportValidity();
        field.setCustomValidity('');
        return;
      }
    }
    const data={...values};
    if(id==='newsletter-form'){
      data.projectType='Demande d’inscription newsletter';
      data.message='Demande d’inscription volontaire à la newsletter. Consentement explicite fourni via la case cochée.';
    }
    submit.disabled=true;
    status.className='form-status';
    status.textContent=en?'Sending…':'Envoi en cours…';
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),15000);
    try {
      const response=await fetch(form.action,{method:'POST',
        headers:{'Content-Type':'application/json','Accept':'application/json'},
        body:JSON.stringify(data),signal:controller.signal});
      if(!response.ok)throw Error('Submission rejected');
      if(response.headers.get('content-type')?.includes('application/json')){
        const result=await response.json();
        if(result?.ok===false||result?.errors?.length)throw Error('Submission rejected');
      }else if(response.status!==204)throw Error('Unexpected response');
      if(id==='contact-form') {
        try{window.RosevalAnalytics?.track('quote_success')}catch{}
      }
      const updated=Object.fromEntries(new FormData(form));
      if(JSON.stringify(values)===JSON.stringify(updated))form.reset();
      status.classList.add('success');
      status.textContent=en?'Thank you. Your request was sent successfully.':id==='newsletter-form'?'Votre demande d’inscription a été transmise à Antonny.':'Merci ! Votre demande a bien été envoyée. Je vous réponds sous 24h.';
    }catch{
      status.classList.add('error');
      status.textContent=en?'We could not confirm delivery. Your message is still here. Please email roseval.design@gmail.com.':'L’envoi n’a pas pu être confirmé. Vos informations restent dans le formulaire. Contactez-moi à roseval.design@gmail.com ou au 06 68 39 98 99.';
    }finally{
      clearTimeout(timeout);
      submit.disabled=false;
    }
  });
}
const quoteForm=document.querySelector('#quote-form');
if(quoteForm){
  const {kind,brand}=quoteForm.elements;
  const total=document.querySelector('#quote-total');
  const labels={seo:'SEO et visibilité',brand:'Identité visuelle',maintenance:'Maintenance'};
  const types={'Site vitrine':'Site Vitrine (399€)','E-commerce':'Site E-commerce (900€+)','Application web':'Application sur mesure','Refonte de site':'Refonte / Maintenance','Identité visuelle':'Image de marque (199€+)'};
  const refresh=()=>{
    const project=kind.selectedOptions[0].textContent;
    brand.disabled=project==='Identité visuelle';
    brand.closest('label').hidden=brand.disabled;
    const data=new FormData(quoteForm);
    const amount=Number(data.get('kind'))+Number(data.get('seo')||0)+Number(data.get('brand')||0);
    total.textContent='À partir de '+amount.toLocaleString('fr-FR')+' € HT'+(data.has('maintenance')?' + 50 €/mois de maintenance':'');
    return {project,options:Object.keys(labels).filter(k=>data.has(k)).map(k=>labels[k]).join(', ')||'aucune'};
  };
  refresh();
  window.addEventListener('pageshow',refresh);
  quoteForm.addEventListener('change',refresh);
  let previous='';
  quoteForm.addEventListener('submit',e=>{
    e.preventDefault();
    const {project,options}=refresh();
    const intro='Bonjour Antonny, voici ma demande de devis pour le projet « '+project+' ».\n'+total.textContent+' (estimation à confirmer).\nOptions choisies — '+options+'.\n\n';
    const target=document.querySelector('#contact-form');
    if(!target){
      try{sessionStorage.setItem('roseval-quote',intro)}catch{}
      location.href='/web#contact';return;
    }
    const field=target.elements.message;
    const details=previous && field.value.startsWith(previous)?field.value.slice(previous.length):field.value;
    document.querySelector('#quote-dialog').close();
    if(field.maxLength>=0 && (intro+details).length>field.maxLength){
      field.focus();
      field.setCustomValidity('Raccourcissez votre message de '+((intro+details).length-field.maxLength)+' caractères pour y ajouter l’estimation.');
      field.reportValidity();
      field.setCustomValidity('');
      return;
    }
    target.elements.projectType.value=types[project];
    field.value=intro+details;
    previous=intro;
    target.querySelector('.form-status').textContent='';
    if(location.hash!=='#contact')location.hash='contact';
    else target.scrollIntoView({block:'center'});
    target.elements.namedItem('name').focus({preventScroll:true});
  });
}
try{
  const message=sessionStorage.getItem('roseval-quote');
  const field=document.querySelector('#contact-form textarea');
  if(message&&field&&!field.value){field.value=message;sessionStorage.removeItem('roseval-quote')}
}catch{}
document.querySelectorAll('[data-consent]').forEach(b=>b.addEventListener('click',()=>{if(window.RosevalAnalytics?.choose(b.dataset.consent)){document.querySelector('#cookie-dialog').close();toast('Préférences enregistrées')}}));
document.querySelector('[data-share]')?.addEventListener('click',async()=>{try{if(navigator.share)await navigator.share({title:document.title,url:location.href});else{await navigator.clipboard.writeText(location.href);toast('Lien copié')}}catch{}});

// Small pointer parallax; links remain ordinary links and work without JavaScript.
if(!reduced.matches&&matchMedia('(pointer:fine)').matches){
 for(const card of document.querySelectorAll('.universe-card')){
  let raf=0;
  card.addEventListener('pointermove',event=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{const r=card.getBoundingClientRect(),x=(event.clientX-r.left)/r.width,y=(event.clientY-r.top)/r.height;card.style.setProperty('--tilt-x',((.5-y)*4)+'deg');card.style.setProperty('--tilt-y',((x-.5)*5)+'deg');card.style.setProperty('--pointer-x',(x*100)+'%');card.style.setProperty('--pointer-y',(y*100)+'%')})});
  card.addEventListener('pointerleave',()=>{cancelAnimationFrame(raf);card.style.setProperty('--tilt-x','0deg');card.style.setProperty('--tilt-y','0deg')});
 }
}
