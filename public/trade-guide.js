(()=>{
 const form=document.querySelector('#contact-form');
 if(!form)return;
 const en=document.documentElement.lang==='en';
 const tips=en?['What trade do you work in, where do you operate and what should visitors do first?','Include your current URL, the pages to keep and one issue you want to solve.','How many products, delivery areas and payment methods do you need?']:['Quel métier exercez-vous, dans quelle zone et quels chantiers souhaitez-vous recevoir ?','Précisez l’adresse actuelle, les pages à conserver et la difficulté que vous souhaitez résoudre.','Indiquez le nombre de produits, les zones de livraison et les moyens de paiement souhaités.'];
 const hint=document.createElement('p');hint.id='guide';hint.setAttribute('aria-live','polite');
 form.elements.message.closest('label').before(hint);form.elements.message.setAttribute('aria-describedby','guide');
 const update=()=>{hint.textContent=tips[form.elements.projectType.selectedIndex]||tips[0]};
 form.elements.projectType.addEventListener('change',update);form.addEventListener('reset',()=>setTimeout(update,0));update();
})();