/* Each provider requires its own current choice. No form fields in measurement calls. */
(function(){
 if(window.RosevalAnalytics)return;
 const id='G-QDJWCJT2G6',key='roseval-consent';
 const production=['rosevaldesign.com','www.rosevaldesign.com'].includes(location.hostname);
 const publicPage=production && window.top===window.self;
 const valid=value=>value==='granted'||value==='denied';
 let loaded=false,storageBlocked=false;
 const allowed={sector_select:['sector'],sector_cta_click:['sector'],contact_click:['method'],quote_success:[],quote_start:[],kit_open:['pack'],kit_export:['pack','format']};
 function choices(){
  if(storageBlocked)return {};
  try{
   const saved=JSON.parse(localStorage.getItem(key));
   if(!valid(saved?.value)||!Number.isFinite(saved.time)||saved.time>Date.now()||Date.now()-saved.time>=180*864e5)return {};
   // A previous choice concerned Google Analytics alone. It never grants ad measurement.
   return {value:saved.value,ads:valid(saved.ads)?saved.ads:undefined};
  }catch{return {}}
 }
 function consent(){return choices().value}
 function clearCookies(matches){
  let cookies;
  try{cookies=document.cookie.split(';')}catch{return}
  for(const cookie of cookies){
   const name=cookie.split('=')[0].trim();
   if(matches(name))for(const domain of ['',location.hostname,'.rosevaldesign.com']){
    document.cookie=name+'=; Max-Age=0; path=/'+(domain?'; domain='+domain:'');
   }
  }
 }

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
 function enable(){if(consent()!=='granted'||!production)return;window['ga-disable-'+id]=false;if(loaded)return;loaded=true;window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments)};window.gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});window.gtag('js',new Date());const campaign=attribution(),ai=!campaign.campaign_source&&sourceIA();window.gtag('config',id,{...campaign,page_referrer:cleanReferrer(),...(ai?{campaign_source:ai,campaign_medium:'referral',campaign_name:'assistants'}:{}),page_location:location.origin+location.pathname,allow_google_signals:false,allow_ad_personalization_signals:false,cookie_expires:15552000,send_page_view:false});window.gtag('event','page_view',{page_location:location.origin+location.pathname,page_title:document.title});const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+id;document.head.append(script)}

 // ChatGPT Ads. The SDK and its attribution cookies are optional, even when GA is on.
 let pixelStarted=false, pixelAllowed=false, pageMeasured=false, pending;
 function setPixel(allowed){
  if(!publicPage||pixelAllowed===allowed)return;
  if(!allowed){
   pixelAllowed=false;
   // If the download is still in flight, discard queued events before it finishes.
   if(pending && window.oaiq===pending){
    if(pending.q.some(args=>args[1]==='page_viewed'))pageMeasured=false;
    // Collapse every queued choice to the latest refusal. A second grant
    // followed by a withdrawal must not survive ahead of the SDK load.
    pending.q=pending.q.filter((args,i)=>args[0]!=='measure'&&(i===0||args[0]!=='consent'));
    if(pending.q[0]?.[0]==='consent')pending.q[0][1]=false;
   }
   window.oaiq?.('consent',false);
   return;
  }
  if(!pixelStarted){
   !function(w,d,s,u){
    if(w.oaiq)return;
    var q=function(){q.q.push(arguments)};q.q=[];w.oaiq=q;pending=q;
    var j=d.createElement(s);j.async=1;j.src=u;
    j.onload=()=>{pending=undefined};
    var f=d.getElementsByTagName(s)[0];f.parentNode.insertBefore(j,f);
   }(window,document,"script","https://bzrcdn.openai.com/sdk/oaiq.min.js");
   window.oaiq("consent",true);
   window.oaiq("init",{pixelId:"Czr4nbxWu8GA4fnu6FCJdm",debug:true});
   pixelStarted=true;
  }else window.oaiq('consent',true);
  pixelAllowed=true;
  if(!pageMeasured){
   // Only the static canonical path, never the query string or a URL supplied by a visitor.
   const canonical=document.querySelector('link[rel="canonical"]')?.href;
   const data={type:'contents'};
   if(canonical)data.contents=[{id:new URL(canonical).pathname,content_type:'page'}];
   window.oaiq('measure','page_viewed',data,{opt_out:true});
   pageMeasured=true;
  }
 }
 function sync(){
  if(!production)return;
  const {value,ads}=choices();
  if(value!=='granted')clearJourney();
  if(value==='granted'){
   if(loaded && window['ga-disable-'+id])window.gtag?.('consent','update',{analytics_storage:'granted'});
   enable();
  }else if(loaded||value==='denied'){
   if(loaded && !window['ga-disable-'+id])window.gtag?.('consent','update',{analytics_storage:'denied'});
   window['ga-disable-'+id]=true;
   clearCookies(name=>name.startsWith('_ga')||name==='_gid');
  }
  try{setPixel(ads==='granted')}catch{}
  if(publicPage && ads!=='granted')clearCookies(name=>name==='__oppref'||name==='__obref');
 }
 function choose(value,ads=choices().ads||'denied'){
  if(!valid(value)||!valid(ads))return false;
  try{localStorage.setItem(key,JSON.stringify({value,ads,time:Date.now()}))}
  catch{
   storageBlocked=true;
   // Keep the site usable with tracking off when storage is disabled.
   document.getElementById('rv-choice')?.remove();
   sync();
   return false;
  }
  storageBlocked=false;
  sync();
  document.getElementById('rv-choice')?.remove();
  return true;
 }
 // Each distinct configuration is counted once per page until a confirmed quote.
 // Only public catalog keys are injected at build time. Fail closed on raw sources.
 const jobs=new Set(/* catalog.keys */[]);
 const paths={
  preview:['open','picker','job','style','color','demo','recap','prepare','edit','close'],
  plan:['open','job','project','options','styles','style','prepare','back','preview']
 };
 const sectors=['artisan','commerce','restaurant','immobilier','loisirs','autre'];
 const styles={preview:['maison','pure','cinema','pulse'],plan:['pure','immersif','colore','institutionnel','indefini']};
 let seen=new Map(),pendingForms=new WeakMap();
 function clearJourney(){
  seen=new Map();
  pendingForms=new WeakMap();
 }
 function context(path,job,style){
  if(!publicPage||consent()!=='granted'){clearJourney();return}
  if(typeof path!=='string'||!Object.hasOwn(paths,path)||!styles[path].includes(style))return;
  const sector=path==='plan'&&sectors.some(s=>job==='secteur-'+s);
  if(!jobs.has(job)&&job!=='non-precise'&&!sector)return;
  return {rv_path:path,rv_job:job,rv_style:style};
 }
 function emit(step,data){
  if(!publicPage||consent()!=='granted')return;
  enable();
  if(loaded)window.gtag('event','rv_'+step,{...data});
 }
 function mark(step,data){
  const key=JSON.stringify(data);
  if(!seen.has(key))seen.set(key,new Set());
  const steps=seen.get(key);
  for(const name of ['engage',step]){
   if(steps.has(name))continue;
   steps.add(name);
   emit(name,data);
  }
 }
 function journey(form,path,step,job,style){
  try{
   const data=context(path,job,style);
   if(!data||!paths[path].includes(step))return;
   if(step==='prepare')pendingForms.set(form,data);
   if(step==='edit'||step==='back'||step==='job'||step==='style')pendingForms.delete(form);
   if(['open','close','picker'].includes(step))emit(step,data);
   else mark(step,data);
  }catch{} // A measurement failure must never interrupt the preview.
 }
 // Snapshot before fetch. Neither a changed draft nor a later consent can
 // reattribute the response. The token stays in memory and is never exported.
 const tickets=new WeakMap();
 function beginQuote(form){
  const data=pendingForms.get(form);
  if(!data||!context(data.rv_path,data.rv_job,data.rv_style))return;
  const token={};
  tickets.set(token,{data,epoch:seen});
  emit('submit',data);
  return token;
 }
 function finishQuote(token){
  const ticket=tickets.get(token);
  tickets.delete(token);
  if(ticket?.epoch===seen&&consent()==='granted')return ticket.data;
 }
 function quoteError(token){
  const data=finishQuote(token);
  if(data)emit('error',data);
 }
 function track(name,params={}){
  // main.js calls this only after a successful response for the contact form.
  if(name==='quote_success' && pixelAllowed && choices().ads==='granted'){
   try{window.oaiq('measure','lead_created',{type:'customer_action'},{opt_out:true})}catch{}
  }
  if(consent()!=='granted'||!Object.hasOwn(allowed,name))return;
  enable();
  if(!loaded)return;
  const attribution=name==='quote_success'?finishQuote(params):undefined;
  if(attribution)clearJourney();
  const safe=attribution?{...attribution}:{};
  for(const k of allowed[name])if(k==='sector'?['artisan','commerce','restaurant','immobilier','loisirs'].includes(params[k]):['cuisinistes','menuisiers','renovateurs','square','portrait','tall','story','wide','social','multiple','phone','email'].includes(params[k]))safe[k]=params[k];
  window.gtag('event',name,safe);
 }
 const en=document.documentElement.lang==='en';
 const t=(fr,english)=>en?english:fr;
 const title=t('Vos choix de cookies','Cookie settings');
 const summary=t(
  'Avec votre accord, Google Analytics mesure les visites et les étapes du configurateur (métier et style). Le pixel ChatGPT Ads d’OpenAI relie les pages vues et les demandes de devis envoyées à nos annonces.',
  'With your permission, Google Analytics measures visits and configurator steps (business and style). The OpenAI ChatGPT Ads pixel links page views and submitted quote requests to our ads.'
 );
 const duration=t('Choix valable 6 mois, modifiable en bas de page.','You can change your choice in the footer. It lasts six months.');
 const policy='<a style="color:#ffbfe4;text-decoration:underline" href="/politique-cookies">'+t('Détails','Details (FR)')+'</a>';
 const actions='<div style="display:flex;gap:8px"><button type="button" data-answer="denied">'+t('Tout refuser','Reject all')+'</button><button type="button" data-answer="granted">'+t('Tout accepter','Accept all')+'</button></div>';
 function wire(node){
  for(const button of node.querySelectorAll('[data-answer]')){
   button.style.cssText='flex:1;cursor:pointer;background:#fff0fa;color:#291327;font:600 14px system-ui;border:0;border-radius:24px;padding:12px 8px;min-height:44px;margin:0';
   button.onclick=()=>{
    choose(button.dataset.answer,button.dataset.answer);
    if(node.open)node.close();
   };
  }
 }
 function preferences(){
  let d=document.getElementById('kit-consent');
  if(d?.open)return;
  if(!d){
   d=document.createElement('dialog');
   d.id='kit-consent';
   d.setAttribute('aria-labelledby','rv-settings-title');
   d.style.cssText='box-sizing:border-box;width:min(456px,calc(100% - 24px));max-height:90dvh;overflow:auto;margin:auto;padding:22px;border:1px solid #79536e;border-radius:20px;background:#191420;color:white;font:15px/1.45 Outfit,system-ui,sans-serif;text-align:left';
   const option=(name,label,body)=>
    '<label style="display:flex;align-items:flex-start;gap:12px;padding:14px 0;border-top:1px solid #ffffff29;font:inherit;color:inherit;cursor:pointer;margin:0">'+
    '<input type="checkbox" name="'+name+'" style="appearance:auto;flex:none;width:20px;height:20px;margin:1px 0;padding:0;accent-color:#ffb1d6"><span><strong>'+label+'</strong><br>'+body+'</span></label>';
   d.innerHTML='<h2 id="rv-settings-title" style="font:600 23px/1.2 Outfit,system-ui,sans-serif;margin:0 0 10px">'+title+'</h2>'+
    '<p style="font:inherit;margin:0 0 14px">'+duration+' '+policy+'</p>'+
    option('analytics',t('Statistiques · Google Analytics','Analytics · Google Analytics'),t('Mesurer les visites et les étapes des maquettes et du configurateur, avec le métier et le style affichés, sans les textes saisis.','Measure visits, preview and configurator steps, including business and style, without free text.'))+
    option('ads',t('Publicité · ChatGPT Ads (OpenAI)','Advertising · ChatGPT Ads (OpenAI)'),t('Relier les pages vues et les demandes de devis envoyées à nos annonces sur ChatGPT.','Link page views and submitted quote requests to our ads on ChatGPT.'))+
    actions+'<button type="button" data-save style="width:100%;margin:12px 0 0;background:#ffb1d6;color:#201628;border:0;border-radius:24px;padding:12px 4px;font:600 14px system-ui">'+t('Enregistrer mes choix','Save my choices')+'</button>'+
    '<button type="button" data-close style="display:block;margin:8px auto 0;border:none;text-decoration:underline;padding:8px;color:inherit;background:transparent">'+t('Fermer sans modifier','Close without saving')+'</button>';
   document.body.append(d);
   wire(d);
   d.querySelector('[data-save]').onclick=()=>{
    const choice=name=>d.querySelector('[name="'+name+'"]').checked?'granted':'denied';
    choose(choice('analytics'),choice('ads'));
    d.close();
   };
   d.querySelector('[data-close]').onclick=()=>d.close();
  }
  const {value,ads}=choices();
  d.querySelector('[name="analytics"]').checked=value==='granted';
  d.querySelector('[name="ads"]').checked=ads==='granted';
  d.showModal();
 }
 function showChoice(){
  if(!publicPage)return;
  const {value,ads}=choices();
  const existing=document.getElementById('rv-choice');
  if(valid(ads)||value==='denied'){existing?.remove();return}
  if(existing)return;
  const panel=document.createElement('aside');
  panel.id='rv-choice';
  panel.setAttribute('aria-label',title);
  panel.style.cssText='position:fixed;inset:auto auto max(12px,env(safe-area-inset-bottom)) 12px;z-index:10001;box-sizing:border-box;width:min(390px,calc(100vw - 24px));max-height:60dvh;overflow:auto;background:#201628;color:white;border:1px solid #79536e;border-radius:20px;padding:17px;box-shadow:0 12px 48px #12041740;font:14px/1.45 system-ui;text-align:left';
  panel.innerHTML='<strong>'+title+'</strong><p style="font:inherit;margin:6px 0 12px;color:inherit">'+summary+' '+duration+' '+policy+
   ' <button type="button" data-cookie-settings style="font:inherit;background:none!important;border:0;padding:4px 0;color:#ffbfe4;cursor:pointer;text-decoration:underline">'+t('Personnaliser','Customize')+'</button></p>'+actions;
  wire(panel);
  (document.getElementById('audience-notice') || document.body).append(panel);
 }
 function refresh(){sync();showChoice()}
 window.addEventListener('storage',e=>{if(e.key===key||e.key===null)refresh()});
 window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
 document.addEventListener('click',e=>{if(e.target.closest?.('[data-cookie-settings]'))preferences()});
 // Shared by the studio, journal, tools and the legacy web pages.
 document.addEventListener('click',event=>{
  const href=event.target.closest?.('a[href]')?.getAttribute('href')||'';
  if(/^tel:/i.test(href))track('contact_click',{method:'phone'});
  else if(/^mailto:/i.test(href))track('contact_click',{method:'email'});
 });
 const started=new WeakSet();
 document.addEventListener('input',event=>{
  const form=event.target.closest?.('#contact-form');
  if(!form||event.target.name==='_gotcha'||consent()!=='granted')return;
  const data=pendingForms.get(form);
  if(data)try{mark('form',data)}catch{}
  if(started.has(form))return;
  started.add(form);track('quote_start');
 });
 document.addEventListener('reset',event=>started.delete(event.target));
 window.RosevalAnalytics={track,choose,preferences,enable,journey,beginQuote,quoteError};
 sync();
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',showChoice,{once:true});
 else showChoice();
})();
