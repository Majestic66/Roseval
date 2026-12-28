/* Only anonymous, allowlisted product events, after an explicit current consent. */
(function(){
 const id='G-QDJWCJT2G6',key='roseval-consent';let loaded=false;
 const allowed={sector_select:['sector'],sector_cta_click:['sector'],contact_click:['method'],quote_success:[],quote_start:[],kit_open:['pack'],kit_export:['pack','format']};
 function consent(){try{const value=JSON.parse(localStorage.getItem(key));return value&&Date.now()>=value.time&&Date.now()-value.time<180*864e5?value.value:null}catch{return null}}
 function attribution(){
  const q=new URLSearchParams(location.search);
  const source=(q.get('utm_source')||'').toLowerCase();
  if(!['instagram','linkedin','facebook','newsletter','ig','lnkd'].includes(source))return {};
  const data={campaign_source:({ig:'instagram',lnkd:'linkedin'})[source]||source,campaign_medium:source==='newsletter'?'email':'social'};
  for(const [key,field] of [['utm_campaign','campaign_name'],['utm_content','campaign_content']]){
   const value=q.get(key);
   if(value && /^(roseval|local|studio|toulouse|bio|reel|carrousel|post|journal|portfolio|profil|decembre)(?:[-_][a-z0-9]{1,16}){0,5}$/i.test(value))data[field]=value;
  }
  return data;
 }
 function sourceIA(){
  try{
   const host=document.referrer ? new URL(document.referrer).hostname : '';
   const tag=new URLSearchParams(location.search).get('utm_source');
   return ['chatgpt.com','perplexity.ai','claude.ai','gemini.google.com','copilot.microsoft.com','chat.openai.com','grok.com'].find(domain=>host===domain || host.endsWith('.'+domain) || tag===domain);
  }catch{return undefined}
 }
 function cleanReferrer(){try{return new URL(document.referrer).origin+'/'}catch{return ''}}
 function enable(){if(consent()!=='granted'||!['rosevaldesign.com','www.rosevaldesign.com'].includes(location.hostname))return;window['ga-disable-'+id]=false;if(loaded)return;loaded=true;window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments)};window.gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});window.gtag('js',new Date());const campaign=attribution(),ai=!campaign.campaign_source&&sourceIA();window.gtag('config',id,{...campaign,page_referrer:cleanReferrer(),...(ai?{campaign_source:ai,campaign_medium:'referral',campaign_name:'assistants'}:{}),page_location:location.origin+location.pathname,allow_google_signals:false,allow_ad_personalization_signals:false,cookie_expires:15552000,send_page_view:false});window.gtag('event','page_view',{page_location:location.origin+location.pathname,page_title:document.title});const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+id;document.head.append(script)}
 function choose(value){if(!['granted','denied'].includes(value))return;try{localStorage.setItem(key,JSON.stringify({value,time:Date.now()}))}catch{return false}document.getElementById('rv-choice')?.remove();if(value==='granted'){if(loaded)window.gtag?.('consent','update',{analytics_storage:'granted'});enable();}else{window['ga-disable-'+id]=true;window.gtag?.('consent','update',{analytics_storage:'denied'});for(const cookie of document.cookie.split(';')){const name=cookie.split('=')[0].trim();if(name.startsWith('_ga')||name==='_gid')for(const domain of ['',location.hostname,'.rosevaldesign.com'])document.cookie=name+'=; Max-Age=0; path=/'+(domain?'; domain='+domain:'')}}return true}
 function track(name,params={}){if(consent()!=='granted'||!Object.hasOwn(allowed,name))return;enable();if(!loaded)return;const safe={};for(const k of allowed[name])if(k==='sector'?['artisan','commerce','restaurant','immobilier','loisirs'].includes(params[k]):['cuisinistes','menuisiers','renovateurs','square','portrait','tall','story','wide','social','multiple','phone','email'].includes(params[k]))safe[k]=params[k];window.gtag('event',name,safe)}
 function translate(node){
  if(document.documentElement.lang!=='en')return;
  const dialog=node.tagName==='DIALOG';
  node.setAttribute('aria-label','Optional analytics');
  node.querySelector('strong,h2').textContent='Optional analytics';
  node.querySelector('p').textContent='With your consent, Google Analytics measures visits, campaigns and quote requests. Your choice lasts six months. Change it in the footer.';
  const link=document.createElement('a');link.href='/politique-cookies';link.textContent=' Cookie policy (FR)';link.style.color='inherit';
  if(dialog)node.querySelector('a').textContent='Cookie policy (FR)';else node.querySelector('p').append(link);
  node.querySelectorAll('button').forEach((b,i)=>b.textContent=['Decline','Accept','Close'][i]);
 }
 function preferences(){let d=document.getElementById('kit-consent');if(!d){d=document.createElement('dialog');d.id='kit-consent';d.style.cssText='max-width:450px;width:calc(100% - 40px);padding:28px;border:1px solid #ddd;border-radius:16px;background:#fff;color:#24202f';d.innerHTML='<h2>Vos préférences statistiques</h2><p>Avec votre accord, Google Analytics mesure les visites, les campagnes, les demandes de devis et l’utilisation des outils pendant six mois. Vos photos, vos textes et vos coordonnées ne sont pas transmis.</p><p><a href="https://rosevaldesign.com/politique-cookies">En savoir plus</a></p><button data-choice="denied">Refuser</button> <button data-choice="granted">Accepter</button> <button data-close>Fermer</button>';translate(d);document.body.appendChild(d);d.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{if(choose(b.dataset.choice))d.close()});d.querySelector('[data-close]').onclick=()=>d.close()}d.showModal()}
 function showChoice(){
  if(['granted','denied'].includes(consent())||!['rosevaldesign.com','www.rosevaldesign.com'].includes(location.hostname)||document.getElementById('rv-choice')||window.top!==window.self)return;
  const panel=document.createElement('aside');
  panel.id='rv-choice';
  panel.setAttribute('aria-label','Mesure d’audience');
  panel.style.cssText='position:fixed;inset:auto auto max(12px,env(safe-area-inset-bottom)) 12px;z-index:10001;box-sizing:border-box;width:min(380px,calc(100vw - 24px));max-height:50dvh;overflow:auto;background:#201628;color:white;border:1px solid #79536e;border-radius:20px;padding:17px;box-shadow:0 12px 48px #12041740;font:14px/1.45 system-ui;text-align:left';
  panel.innerHTML='<strong>Statistiques facultatives</strong><p style="font:inherit;margin:6px 0 12px;color:inherit">Avec votre accord, Google Analytics mesure les visites, les campagnes et les demandes de devis. Choix valable 6 mois, modifiable en bas de page. <a style="color:#ffbfe4;text-decoration:underline" href="/politique-cookies">Détails</a></p><div style="display:flex;gap:10px"><button type="button" data-answer="denied">Refuser</button><button type="button" data-answer="granted">Accepter</button></div>';
  for(const b of panel.querySelectorAll('button')){
   b.style.cssText='flex:1;cursor:pointer;background:#fff0fa;color:#291327;font:600 14px system-ui;border:0;border-radius:24px;padding:12px';
   b.onclick=()=>{if(!choose(b.dataset.answer))panel.remove()};
  }
  translate(panel);(document.getElementById('audience-notice') || document.body).append(panel);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',showChoice,{once:true});else showChoice();
 // Shared by the studio, journal, tools and the legacy web pages.
 document.addEventListener('click',event=>{
  const href=event.target.closest?.('a[href]')?.getAttribute('href')||'';
  if(/^tel:/i.test(href))track('contact_click',{method:'phone'});
  else if(/^mailto:/i.test(href))track('contact_click',{method:'email'});
 });
 const started=new WeakSet();
 document.addEventListener('input',event=>{
  const form=event.target.closest?.('#contact-form');
  if(!form||event.target.name==='_gotcha'||started.has(form)||consent()!=='granted')return;
  started.add(form);track('quote_start');
 });
 document.addEventListener('reset',event=>started.delete(event.target));
 window.RosevalAnalytics={track,choose,preferences,enable};enable();
})();
