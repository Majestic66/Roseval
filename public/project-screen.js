// One on-demand browsing context per active project. Never inspect a client's
// document, intercept its form submissions, or give it access to the top window.
export function projectBrowser(portal,getStage,reduced){
 const shell=portal.querySelector('#project-browser'),panel=shell.querySelector('.monitor');
 const exit=shell.querySelector('.screen-exit'),home=shell.querySelector('.screen-home');
 const content=shell.querySelector('.screen-body'),busy=shell.querySelector('.screen-busy');
 const retry=busy.querySelector('button'),passage=portal.querySelector('.passage');
 const shortcut=portal.querySelector('.screen-go');
 const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));
 let open=false,leaving=false,progress=0,raf=0,timeout=0,flight,source,link,cached,box,landing;
 function clearLoading(){
  clearTimeout(timeout);content.style.backgroundImage='';busy.hidden=true;retry.hidden=true;panel.classList.remove("loading")
 }
 function lanevo(){
  const tabs=document.createElement('div'),page=document.createElement('div'),photo=document.createElement('img');
  const area=document.createElement('div'),note=document.createElement('span');
  note.setAttribute('role','status');area.className='demo-area';area.append(photo,note);
  photo.tabIndex=0;photo.setAttribute('role','button');photo.setAttribute('aria-label','Agrandir ou réduire la capture');
  photo.onclick=()=>{
   const large=area.classList.toggle('magnified');
   area.scrollTop=area.scrollLeft=0;photo.setAttribute('aria-pressed',String(large));zoom.textContent=large?'Réduire':'Agrandir'
  };
  photo.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();photo.click()}};
  photo.onload=()=>{note.hidden=true;photo.style.visibility='visible'};
  photo.onerror=()=>{note.hidden=false;note.textContent='Capture indisponible. Choisissez une autre vue.'};
  const caption=document.createElement('div'),label=document.createElement('p'),zoom=document.createElement('button');
  caption.className='demo-caption';caption.append(label,zoom);
  zoom.type='button';zoom.onclick=()=>photo.click();
  const film=document.querySelector('#logiciel video').cloneNode(true);
  film.removeAttribute('aria-describedby');film.controls=true;film.preload='none';
  tabs.className='demo-nav';page.className='demo-page';
  const choices=[...document.querySelectorAll('#logiciel .lv-views a')];
  for(const a of [...choices,null]){
   const b=document.createElement('button');b.type='button';
   b.textContent=a?a.querySelector('span').textContent:'Vidéo';
   b.onclick=()=>{
    for(const child of tabs.children)child.setAttribute('aria-pressed',String(child===b));
    film.pause();film.hidden=!!a;area.hidden=caption.hidden=!a;
    if(!a&&!film.poster&&film.dataset.poster)film.poster=film.dataset.poster;
    if(a){
     area.classList.remove('magnified');photo.setAttribute('aria-pressed','false');
     area.scrollTop=area.scrollLeft=0;photo.alt=a.querySelector('img').alt;label.textContent=photo.alt;zoom.textContent='Agrandir';
     if(photo.src!==a.href||!photo.naturalWidth){
      photo.style.visibility='hidden';note.textContent='Chargement…';note.hidden=false;photo.src=a.href
     }
    }
   };
   tabs.append(b)
  }
  page.append(tabs,area,film,caption);content.replaceChildren(page);tabs.firstElementChild.click()
 }
 function load(){
  clearLoading();
  if(link.origin===location.origin){lanevo();return}
  const frame=document.createElement('iframe');
  frame.title='Site de '+shell.querySelector('b').textContent;
  frame.referrerPolicy='strict-origin-when-cross-origin';
  frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-forms');
  frame.setAttribute('allow','camera \'none\'; microphone \'none\'; geolocation \'none\'; autoplay \'none\'');
  panel.classList.add('loading');busy.querySelector('span').textContent='Chargement du site…';busy.hidden=false;
  content.style.backgroundImage=busy.style.backgroundImage='linear-gradient(#08051165,#080511be),url("'+link.querySelector('img').src+'")';
  timeout=setTimeout(()=>{
   busy.querySelector('span').textContent='Chargement lent';
   retry.hidden=false
  },12000);
  frame.addEventListener('load',()=>{
   if(frame.parentNode===content)clearLoading()
  },{once:true});
  frame.src=link.href;
  content.replaceChildren(frame)
 }
 function measure(){
  box={left:panel.offsetLeft,top:panel.offsetTop,width:panel.offsetWidth,height:panel.offsetHeight};
  landing=flight?.inRoom?flight.bounds():link.querySelector('img').getBoundingClientRect();
  if(!landing.width||!landing.height)landing=box
 }
 function paint(){
  const phase=progress,room=flight?.inRoom;
  // Keep the new site's scripts off the camera's critical path.
  if(!leaving&&cached!==link&&phase>=(room ? .72 : .55)){load();cached=link}
  const camera=smooth(phase/(room ? .72 : 1));
  if(flight&&flight.progress!==camera)flight.paint(camera);
  const t=smooth(room?(phase-.56)/.44:phase);
  const alpha=smooth(room?(phase-.57)/.25:phase/.33);
  shell.style.setProperty('--shade',String(smooth((phase-.16)/.84)));
  const x=(landing.left-box.left)*(1-t),y=(landing.top-box.top)*(1-t);
  const sx=1+(landing.width/box.width-1)*(1-t),sy=1+(landing.height/box.height-1)*(1-t);
  panel.style.transform=phase===1?'none':'translate3d('+x+'px,'+y+'px,0) scale('+sx+','+sy+')';
  panel.style.opacity=String(alpha)
 }
 function animate(out){
  cancelAnimationFrame(raf);leaving=out;panel.classList.add('in-flight');
  const from=progress,to=out?0:1,begin=performance.now();
  const duration=reduced()?0:(flight?.inRoom?1140:680)*Math.abs(to-from)*(out ? .81 : 1);
  content.inert=true;
  function step(now){
   const t=duration?clamp((now-begin)/duration):1;
   progress=from+(to-from)*t;paint();
   if(t<1){raf=requestAnimationFrame(step);return}
   panel.classList.remove('in-flight');
   if(out)finish();else {content.inert=false;exit.focus({preventScroll:true})}
  }
  step(begin)
 }
 function show(target,trigger){
  if(open||!portal.open||!target)return;
  link=target;source=trigger;open=true;
  const title=link.closest('article').querySelector('h2').textContent.replace(/\.$/,'');
  shell.querySelector('b').textContent=title;
  shell.querySelector('small').textContent=link.origin===location.origin?'Démonstration · Données fictives':link.hostname;
  flight=getStage()?.focusScreen();
  portal.classList.add('browsing');passage.inert=true;shell.hidden=false;
  panel.dataset.project=link.hostname;
  if(cached!==link){
   busy.style.backgroundImage='url("'+link.querySelector('img').src+'")';
   busy.querySelector('span').textContent='Chargement du site…';busy.hidden=false
  }
  measure();animate(false)
 }
 function finish(){
  if(cached!==link)clearLoading();
  content.inert=false;shell.hidden=true;passage.inert=false;portal.classList.remove('browsing');
  open=false;leaving=false;progress=0;flight?.release();flight=null;
  if(portal.open&&source?.isConnected)source.focus({preventScroll:true})
 }
 function close(){
  if(!open||leaving)return;
  content.querySelector('video')?.pause();
  exit.focus({preventScroll:true});animate(true)
 }
 function reset(){
  cancelAnimationFrame(raf);clearLoading();if(open)finish();
  content.replaceChildren();cached=source=link=null;busy.style.backgroundImage=''
 }
 for(const a of portal.querySelectorAll('.webview')){
  a.addEventListener('click',event=>{event.preventDefault();show(a,a)})
 }
 shortcut.onclick=()=>show(portal.querySelector('article:not([hidden]) .webview'),shortcut);
 exit.onclick=close;home.onclick=retry.onclick=load;
 portal.addEventListener('close',reset);
 const reframe=()=>{if(open&&panel.offsetWidth){measure();paint()}};
 new ResizeObserver(reframe).observe(panel);
 window.addEventListener('resize',reframe);
 return {get open(){return open},reset,close}
}
