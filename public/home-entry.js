import {primeSurfaces} from '../src/surfaces.js';
import {projectBrowser} from './project-screen.js?v=studio3';
// Preserve bookmarks to the studio and its earlier pricing, FAQ and process sections.
const studioSections = new Set(['hero', 'services', 'portfolio', 'about', 'pricing', 'process', 'testimonials', 'faq', 'contact']);
function routeStudioBookmark() {
  if (location.pathname === '/' && studioSections.has(location.hash.slice(1))) {
    const routes = {services:'/services', portfolio:'/realisations', contact:'/contact'};
    location.replace(routes[location.hash.slice(1)] || '/web' + location.hash);
  }
}
routeStudioBookmark();
window.addEventListener('hashchange', routeStudioBookmark);
document.querySelectorAll('[data-cookie-settings]').forEach(button => {
  button.addEventListener('click', () => window.RosevalAnalytics?.preferences());
});
const serviceSelector = document.querySelector('#contact-form select');
if (serviceSelector) {
  const requested = new URLSearchParams(location.search).get('besoin');
  if (Array.from(serviceSelector.options).some(option => option.value === requested)) {
    serviceSelector.value = requested;
  }
}

const mast = document.querySelector('.mast');
if (mast) {
  const toggle = mast.querySelector('.nav-trigger');
  const menu = mast.querySelector('nav');
  toggle.hidden = false;
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', document.documentElement.lang==='en'?(open?'Close menu':'Open menu'):open ? 'Fermer le menu' : 'Ouvrir le menu');
  }
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', e => {
    if (!mast.contains(e.target) || e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('focusin', e => {
    if (!menu.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      toggle.focus();
    }
  });
  window.addEventListener('pageshow', () => setMenu(false));

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!reduced.matches && 'IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) if (isIntersecting) {
        reveal.unobserve(target);
        if (!reduced.matches) target.animate?.([
          {opacity:.04, transform:'translateY(25px)'}, {opacity:1,transform:'none'}
        ], {duration:670,easing:'cubic-bezier(.15,.65,.25,1)'});
      }
    }, {rootMargin:'0px 0px -2% 0px'});
    document.querySelectorAll('[data-in]').forEach(item => reveal.observe(item));
  }

  for (const item of document.querySelectorAll('details')) {
    item.addEventListener('toggle', () => {
      if (!reduced.matches && item.open) item.lastElementChild.animate?.(
        [{opacity:.1,transform:'translateY(-8px)'},{opacity:1,transform:'none'}],
        {duration:340,easing:'ease-out'});
    });
  }
  const projects = document.getElementById('autres-projets');
  if (projects && location.hash === '#autres-projets') projects.open = true;

  if (window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.featured .card').forEach(card => {
      const area = card.querySelector('.card-img');
      card.addEventListener('pointermove', e => {
        if (reduced.matches) return;
        const b = area.getBoundingClientRect();
        area.style.setProperty('--tilt-x', (0.5-(e.clientY-b.top)/b.height)*8+'deg');
        area.style.setProperty('--tilt-y', ((e.clientX-b.left)/b.width-0.5)*9+'deg');
      });
      card.addEventListener('pointerleave', () => {
        area.style.removeProperty('--tilt-x');
        area.style.removeProperty('--tilt-y');
      });
    });
  }
  const scene = document.querySelector('.scene');
  if (scene) animateRose(scene,reduced);
}

function animateRose(scene,reduced) {
  const bloom = scene.querySelector('.bloom');
  let canvas = bloom.querySelector('canvas');
  const switcher = scene.querySelector('.motion');
  const buttons = scene.querySelectorAll('[data-tone]');
  const root = document.documentElement;
  let still = reduced.matches, visible = true, frame = 0, last = 0, time = 0;
  let targetTone = 0, tone = 0, targetSpin = 0, spin = 0;
  let tiltX = 0, tiltY = 0, x = 0, y = 0, drag = null, gpu = null;
  const appleTouch=/iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  // A killed tab cannot handle contextlost. Avoid repeating a failed GPU
  // start on immediate recovery. Ordinary navigation clears the marker.
  const key='roseval:graphics:active';
  let skipIntro=false,startedGPU=false,roseUnavailable=false;
  function markGraphics(on){
    if(!appleTouch)return;
    try{
      if(on)sessionStorage.setItem(key,String(Date.now()));
      else sessionStorage.removeItem(key);
    }catch{}
  }
  if(appleTouch){
    try{skipIntro=Date.now()-Number(sessionStorage.getItem(key))<300000}catch{}
    markGraphics(!document.hidden);
    window.addEventListener('pagehide',()=>markGraphics(false));
    window.addEventListener('pageshow',()=>markGraphics(!document.hidden));
    document.addEventListener('visibilitychange',()=>markGraphics(!document.hidden));
  }
  let slowFrames = 0;
  // Drive the opening and the interactive rose on one clock and one canvas.
  const intro = scene.querySelector('.opening');
  const logo = scene.querySelector('.opening-logo');
  const art = scene.querySelector('.art');
  const petals=[...art.querySelectorAll('.leaf')];
  const wheel=art.querySelector('#corolla');
  const explore=scene.querySelector('.explore');
  const chapters=scene.querySelector('.chapters');
  const pages=Array.from(chapters.querySelectorAll('.chapter'));
  const [prev,next]=chapters.querySelectorAll('.turns button');
  let opened=false, index=0, angle=0, touch=null, aperture=0;
  const portal=document.querySelector('.portal');
  const destinations=portal.querySelectorAll('.destination');
  const roomIds=petals.map((petal,i)=>Number(petal.dataset.room??i));
  const rooms=roomIds.map(id=>destinations[id]);
  const back=portal.querySelector('.return-rose');
  const nav=portal.querySelectorAll('.passage-nav button');
  const clamp=v=>Math.max(0,Math.min(1,v));
  function smooth(v){v=clamp(v);return v*v*(3-2*v)}
  let camera=0, aimX=0, aimY=0, turn=0, moving=false, basePose=null;
  let frames=[], plate, lastImage, currentRoom=0;
  // Only for browsers without WebGL2. These views use exactly the same vertices,
  // normals, illumination and camera as the real-time renderer.
  function cacheViews(){
    if(gpu||(appleTouch&&(!roseUnavailable||!opened||portal.open))||frames.filter(f=>f&&!f.complete).length>=4)return;
    // Prioritise a complete opening over individual intermediate frames
    // on low-throughput connections, then fill every gap in order.
    for(const i of [20,0,10,5,15,2,7,12,17,1,3,4,6,8,9,11,13,14,16,18,19]){
      if(frames[i] || (i!==20 && (still||navigator.connection?.saveData)))continue;
      const frame=new Image();
      frame.decoding='async';
      frame.fetchPriority=i===20?'auto':'low';
      frame.onload=frame.onerror=()=>{if(opened)request();if(!gpu&&!still)cacheViews()};
      frame.src='/assets/iris/'+i+'.webp';
      frames[i]=frame;
      if(frames.filter(f=>f&&!f.complete).length>=4)break;
    }
  }
  function showView(f){
    if(!f || gpu){
      if(plate)plate.width=plate.height=1;
      plate?.remove();plate=null;lastImage=null;
      bloom.classList.remove('printed');return;
    }
    const idx=Math.round(20*f);
    const frame=frames[idx]?.naturalWidth?frames[idx]:f>.5?frames[20]:null;
    if(!frame?.naturalWidth)return;
    if(!plate){
      plate=document.createElement('canvas');
      plate.className='iris-film';
      plate.setAttribute('aria-hidden','true');
      bloom.append(plate);bloom.classList.add('printed');
    }
    if(frame!==lastImage){
      if(plate.width!==frame.naturalWidth||plate.height!==frame.naturalHeight){
        plate.width=frame.naturalWidth;plate.height=frame.naturalHeight;
      }
      const ctx=plate.getContext('2d');
      if(!ctx){bloom.classList.remove('printed');return}
      ctx.clearRect(0,0,plate.width,plate.height);
      ctx.drawImage(frame,0,0);
      lastImage=frame;
    }
    const initial=spin*180/Math.PI;
    const step=turn-initial;
    plate.style.rotate=(initial+f*(step-360*Math.round(step/360)))+'deg';
  }
  let loaded,engine,stage,pendingWarm,covered=false,returning=false;
  function showRoom(){
    if(!engine||returning)return;
    stage??=engine.theatre(portal,surfaces,{appleTouch});
    stage.show(roomIds[currentRoom]);
  }
  const surfaces=new Map();
  const universe=portal.querySelector('.universe');
  // A capture of the first frame from the same mobile camera covers shader startup.
  const entry=new Image();
  entry.alt='';entry.className='kitchen-entry';entry.decoding='async';
  function primeEntry(){
    if(entry.parentNode||!matchMedia('(max-aspect-ratio: 4/5)').matches)return;
    entry.src='/assets/atelier/ap-design-entry.webp';
    universe.append(entry);
  }
  const idle=fn=>'requestIdleCallback' in window?requestIdleCallback(fn,{timeout:850}):setTimeout(fn,40);
  const allowAhead=()=>!navigator.connection?.saveData&&!/2g/.test(navigator.connection?.effectiveType||'');
  function warm(i){
    if(!opened||portal.open||!allowAhead())return;
    const shot=rooms[i].querySelector('.webview img');
    if(!shot.hasAttribute('src')){
      shot.fetchPriority='low';
      shot.src=shot.dataset.source;
    }
    const id=roomIds[i];
    if(id===1||id===0)primeEntry();
    if(!stage||appleTouch||id===1)primeSurfaces(id,true,surfaces,id===1);
    if(stage&&!appleTouch)stage.warm(id);
  }
  const viewer=projectBrowser(portal,()=>stage,()=>still);
  function prepare(i){
    clearTimeout(pendingWarm);
    if(i!=null){
      if(!loaded)warm(i);
      else pendingWarm=setTimeout(()=>warm(i),120);
    }
    loaded??=import('/assets/worlds.js?v=return1').then(module=>{
      engine=module;
      if(portal.open)showRoom();
      else if(!appleTouch){
        stage=module.theatre(portal,surfaces);
        warm(index);
      }
    }).catch(()=>{
      loaded=null;
      portal.querySelector('.world-status').textContent='La scène ne se charge pas. Le projet reste accessible en haut.';
    });
  }
  function room(i){
    viewer.reset();
    currentRoom=(i+rooms.length)%rooms.length;
    rooms.forEach((item,j)=>item.hidden=j!==currentRoom);
    const kitchen=roomIds[currentRoom]===0;
    if(kitchen)primeEntry();
    universe.classList.toggle('kitchen-loading',kitchen&&entry.isConnected&&
      rooms[currentRoom].querySelector('.actions3d button').getAttribute('aria-pressed')==='true');
    const shot=rooms[currentRoom].querySelector('.webview img');
    shot.fetchPriority='auto';
    if(!shot.hasAttribute('src'))shot.src=shot.dataset.source;
    portal.style.setProperty('--light',rooms[currentRoom].style.getPropertyValue('--shine'));
    portal.querySelector('.passage-nav span').textContent='0'+(currentRoom+1)+' / 05';
    portal.scrollTop=0;
    if(!stage){
      const id=roomIds[currentRoom];
      primeSurfaces(id,true,surfaces,id===1&&allowAhead());
      portal.querySelector('.world-status').textContent='Ouverture de l’univers…';
    }
    prepare();
    if(portal.open)showRoom();
  }
  function animateRoom(){
    if(!still)rooms[currentRoom].querySelector('.vista').animate([{opacity:0,translate:'0 14px'},{opacity:1,translate:'0 0'}],{duration:500,easing:'ease-out'});
  }
  // One reversible shot. Track a point on the selected outer sheet, then
  // open the project from that projected position rather than screen centre.
  function travel(inward){
    moving=true;covered=false;
    const box=art.getBoundingClientRect();
    const ox=box.left+box.width*(.5+.45*aimX);
    const oy=box.top+box.height*(.5-.45*aimY);
    const radius=Math.hypot(innerWidth+box.width,innerHeight+box.height);
    const start=performance.now();
    const duration=still?0:inward?1160:880;
    const appleReturn=!inward&&appleTouch;
    let resumeRose=appleReturn,releaseView=appleReturn;
    function tick(now){
      if(!portal.open)return;
      const fraction=duration?clamp((now-start)/duration):1;
      const t=inward?fraction:1-fraction;
      // Give WebKit a frame to retire the scene's textures before
      // restoring the rose. The screen is still fully covered here.
      if(resumeRose&&fraction>0){resumeRose=false;last=0;gpu?.resize()}
      if(releaseView&&t<=.36){
        // The portal is now fully transparent, including the project card.
        // This also runs when the visitor left before the viewer loaded.
        releaseView=false;
        stage?.endReturn();
        universe.classList.remove('kitchen-loading');
        portal.querySelector('.world-status').textContent='';
        entry.remove();entry.removeAttribute('src');
        for(const room of rooms)room.querySelector('.webview img').removeAttribute('src');
      }
      const u=smooth((t-.05)/.84);
      camera=.7*u;
      const scale=1+(gpu||appleTouch?1.14:3.4)*u*u;
      const cx=ox+(innerWidth*.5-ox)*u,cy=oy+(innerHeight*.5-oy)*u;
      const shift=gpu?(1-camera)*(1+3.7*camera):1;
      const dx=cx-box.left-box.width*.5-aimX*.45*box.width*scale*shift;
      const dy=cy-box.top-box.height*.5+aimY*.45*box.height*scale*shift;
      bloom.style.transform='translate3d('+dx+'px,'+dy+'px,0) scale('+scale+')';
      scene.style.setProperty('--fade',1-smooth(t/.35));
      wheel.style.opacity=String(1-smooth(t/.23));
      const opening=smooth((t-.37)/.61);
      // Avoid drawing two full-resolution scenes when the mask covers the rose.
      covered=t>=.66&&radius*opening>=Math.hypot(Math.max(cx,innerWidth-cx),Math.max(cy,innerHeight-cy));
      portal.style.clipPath=covered?'none':'circle('+radius*opening+'px at '+cx+'px '+cy+'px)';
      portal.style.opacity=String(smooth((t-.36)/.3));
      // After resizing, paint the live rose in the same frame that reveals
      // it. A second RAF would expose a cleared WebGL buffer for one frame.
      if(!covered){
        if(appleReturn&&fraction<1)paint(now);
        else request();
      }
      if(fraction<1){requestAnimationFrame(tick);return}
      moving=false;
      if(inward){
        portal.style.clipPath='none';
        if(appleTouch)gpu?.resize(1,1);
        if(!viewer.open)back.focus({preventScroll:true});
      }else{
        portal.close();
        returning=false;portal.querySelector('.passage').inert=false;
        if(!gpu)cacheViews();
        camera=0;
        bloom.style.removeProperty('transform');
        wheel.style.removeProperty('opacity');
        scene.style.removeProperty('--fade');
        scene.classList.remove('diving');
        select(currentRoom,!appleTouch);
        petals[currentRoom].focus({preventScroll:true});
        request();
      }
    }
    tick(start);
  }
  document.addEventListener('pointerdown',e=>portal.classList.toggle('touch-entry',e.pointerType==='touch'),{passive:true});
  document.addEventListener('keydown',()=>portal.classList.remove('touch-entry'));
  function enter(i){
    if(!opened||portal.open||moving)return;
    const a=(72*i+turn)*Math.PI/180;
    aimX=.755*Math.sin(a);aimY=.755*Math.cos(a);
    scene.classList.add('diving');
    room(i);
    portal.style.opacity='0';
    portal.showModal();
    travel(true);
    showRoom();
    if(!still)setTimeout(()=>{if(portal.open&&currentRoom===i)animateRoom()},410);
  }
  function leave(){
    if(!moving&&portal.open){
      const theta=(72*currentRoom+turn)*Math.PI/180;
      aimX=.755*Math.sin(theta);aimY=.755*Math.cos(theta);
      returning=true;
      clearTimeout(pendingWarm);
      if(appleTouch){
        cancelAnimationFrame(frame);frame=0;
        viewer.reset();
        portal.querySelector('.passage').inert=true;
        stage?.beginReturn(!still);
        surfaces.clear();
      }
      travel(false);
    }
  }
  function cycle(step){
    if(moving)return;
    room(currentRoom+step);
    animateRoom();
  }
  nav[0].addEventListener('click',()=>cycle(-1));
  nav[1].addEventListener('click',()=>cycle(1));
  back.addEventListener('click',leave);
  portal.addEventListener('cancel',e=>{e.preventDefault();if(viewer.open)viewer.close();else leave()});
  portal.addEventListener('keydown',e=>{
    if(viewer.open||e.target.matches('input'))return;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();cycle(e.key==='ArrowRight'?1:-1);
    }
  });
  portal.querySelectorAll('a:not(.webview)').forEach(a=>a.addEventListener('click',()=>{
    if(a.target==='_blank')return;
    if(portal.open){
      if(appleTouch)stage?.beginReturn(false);
      portal.close();moving=returning=false;camera=0;bloom.style.removeProperty('transform');
      portal.querySelector('.passage').inert=false;
      if(appleTouch)gpu?.resize();
      scene.classList.remove('diving');scene.style.removeProperty('--fade');
      wheel.style.removeProperty('opacity');request();}
  }));
  pages.forEach((p,i)=>p.querySelector('.enter').addEventListener('click',()=>enter(i)));
  petals.forEach((p,i)=>p.addEventListener('pointerenter',()=>prepare(i)));
  function select(i,preload=true){
    const n=petals.length;
    i=(i+n)%n;
    let steps=i-index;
    if(Math.abs(steps)>n/2) steps-=Math.sign(steps)*n;
    angle-=steps*360/n;
    if(preload)prepare(i);
    request();index=i;

    scene.style.setProperty('--world-hue',petals[i].parentNode.style.getPropertyValue('--tint-shift'));
    chapters.querySelector('b').textContent='0'+(i+1)+' / 05';
    petals.forEach((p,j)=>{
      p.setAttribute('aria-pressed',String(i===j));
      pages[j].hidden=i!==j;
    });
    if(!still){
      for(const part of pages[i].children){
        part.animate([{opacity:0,translate:(steps<0?-14:14)+'px 5px'},{opacity:1,translate:'0px 0px'}],
          {duration:470,easing:'cubic-bezier(.15,.8,.25,1)'});
      }
    }
  }
  let openedAt=0, fromAperture=0;
  // Share the viewer module across all five projects. Do not fetch any
  // textures until the user actually opens the rose.
  let primed=false;
  function primeEngine(early=false){
    if(!opened&&visible&&!document.hidden&&allowAhead()&&!loaded&&!primed){
      primed=true;
      const pre=document.createElement('link');
      pre.rel='modulepreload';pre.href='/assets/worlds.js?v=return1';
      pre.fetchPriority=early?'low':'high';
      document.head.append(pre);
    }
  }
  for(const control of [bloom,explore])control.addEventListener('pointerdown',()=>primeEngine(),{once:true,passive:true});
  function toggleWorld(){
    finish();
    if(portal.open)return;
    openedAt=performance.now();
    fromAperture=aperture;
    opened=!opened;
    if(opened){activateRose();cacheViews()}

    scene.classList.toggle('exploring',opened);
    chapters.hidden=!opened;
    wheel.inert=!opened;
    explore.setAttribute('aria-expanded',String(opened));
    bloom.setAttribute('aria-expanded',String(opened));
    bloom.setAttribute('aria-label',opened?'Refermer la rose':'Ouvrir la rose pour explorer les cinq univers. Faites glisser pour tourner.');
    explore.querySelector('.explore-name').textContent=opened?'Refermer':'Ouvrir la rose';
    if(opened) select(index);
    if(opened){
      petals[index].focus({preventScroll:true});
      const box=art.getBoundingClientRect();
      if(box.top<0||box.bottom>innerHeight)art.scrollIntoView({block:'center',behavior:still?'instant':'smooth'});
    }else bloom.focus({preventScroll:true});
    request();
  }
  petals.forEach((p,i)=>p.addEventListener('click',()=>enter(i)));
  prev.addEventListener('click',()=>select(index-1));
  next.addEventListener('click',()=>select(index+1));
  explore.addEventListener('click',toggleWorld);
  scene.addEventListener('keydown',e=>{
    if(!opened)return;
    if(e.key==='Escape'){toggleWorld();return;}
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
    e.preventDefault();
    select(e.key==='Home'?0:e.key==='End'?4:index+(e.key==='ArrowRight'?1:-1));
    petals[index].focus({preventScroll:true});
  });
  let suppress=false;
  art.addEventListener('pointerdown',e=>{
    suppress=false;
    if(opened && e.isPrimary){
      touch={id:e.pointerId,x:e.clientX,y:e.clientY};
      e.target.setPointerCapture?.(e.pointerId);
    }
  });
  art.addEventListener('pointerup',e=>{
    if(!opened||touch?.id!==e.pointerId)return;
    const dx=e.clientX-touch.x;
    if(Math.abs(dx)>28 && Math.abs(dx)>Math.abs(e.clientY-touch.y)){
      select(index+(dx<0?1:-1));
      suppress=true;
    }
    touch=null;
  });
  art.addEventListener('click',e=>{
    if(suppress && e.detail){e.stopPropagation();suppress=false;}
  },true);
  bloom.addEventListener('click',()=>{
    if(!opened || aperture>=.86)toggleWorld();
  });
  const listeners = new AbortController();
  let active = !!root.dataset.opening, ready = false, started;
  // Only for browsers without WebGL2. These 48 frames are rendered from
  // the same mesh and camera, in six-frame strips at increasing resolutions.
  let film, strips = [], lastCell = -1, bounds;
  function loadFilm() {
    if (navigator.connection?.saveData) return;
    strips = Array.from({length:8},(_,i) => {
      const strip = new Image();
      strip.decoding = 'async';
      strip.fetchPriority=i<2?'high':'auto';
      strip.src = '/assets/opening/bloom'+i+'.webp';
      return strip;
    });
  }
  function showFilm(phase,ms) {
    const cell = Math.round(phase*47);
    const pos = Math.floor(cell/6);
    // Keep at most the current and upcoming sheets once playback starts.
    for(let i=0;i<pos;i++)strips[i]=null;
    const sheet = strips[pos];
    if (cell!==lastCell && sheet?.naturalWidth && sheet.complete) {
      if (!film) {
        const layer = document.createElement('canvas');
        film = layer.getContext('2d');
        if (!film) return;
        layer.className = 'rose-film';
        layer.setAttribute('aria-hidden','true');
        bloom.append(layer);
      }
      const n = sheet.naturalHeight;
      if (film.canvas.width!==n) film.canvas.width = film.canvas.height = n;
      film.clearRect(0,0,n,n);
      film.drawImage(sheet,(cell%6)*n,0,n,n,0,0,n,n);
      lastCell = cell;
    }
    const blend = film ? Math.max(0,Math.min(1,(ms-2360)/260)) : 1;
    if (film) film.canvas.style.opacity = 1-blend;
    bloom.style.setProperty('--still',blend);
  }
  function finish() {
    if (!active) return;
    active = false;
    listeners.abort();
    if(film)film.canvas.width=film.canvas.height=1;
    film?.canvas.remove();
    film = null;
    for(const strip of strips)if(strip&&!strip.complete)strip.removeAttribute('src');
    strips = [];
    bloom.style.removeProperty('--still');
    bloom.classList.add('arrived');
    scene.querySelector('.orbit').classList.add('arrived-orbit');
    delete root.dataset.opening;
    bloom.style.removeProperty('--flight');
    intro.style.removeProperty('--veil');
    intro.style.removeProperty('--glass');
    bloom.style.removeProperty('--glass');
    logo.style.removeProperty('--letters');
    art.style.removeProperty('--reveal');
    last = 0;
    request();
  }
  if (active) {
    const options = {signal:listeners.signal,passive:true};
    scene.querySelector('.opening-skip').addEventListener('click',finish,options);
    for (const event of ['scroll','wheel','pagehide','hashchange']) window.addEventListener(event,finish,options);
    document.addEventListener('visibilitychange',finish,options);
    document.addEventListener('keydown',e => {
      if (['Escape','Tab',' ','PageDown','ArrowDown'].includes(e.key)) finish();
    },options);
    reduced.addEventListener('change',finish,options);
    if (scrollY || document.hidden || still) finish();
  }
  function openingFrame(now) {
    if (!root.dataset.opening) { finish(); return false; }
    if (!ready) return true;
    if (started === undefined) {
      started = now;
      root.dataset.opening = 'bloom';
    }
    const ms = now - started;
    if (ms >= 2920) { finish(); return false; }
    const ramp = (a,b) => Math.min(1,Math.max(0,(ms-a)/(b-a)));
    const smooth = (a,b) => {const t = ramp(a,b); return t*t*(3-2*t);};
    if(!bounds)bounds=[art.getBoundingClientRect(),logo.getBoundingClientRect()];
    const [box,source]=bounds;
    const phase = ramp(240,2390);
    if (!gpu) showFilm(phase,ms);
    const turn = smooth(240,2390);
    const rise = smooth(560,1850);
    const settle = smooth(1500,2920);
    // In the favicon, the ellipse group is centred at (50,36) in a 100-unit square.
    // 1.39 is its scale and .9 the projection in rose.js.
    const start = source.width * 1.39 * 40 / (.9*100);
    const peak = Math.min(innerWidth*.98,innerHeight*.81,box.width*1.14);
    const size = start + (peak-start)*rise + (box.width-peak)*settle;
    const dx = (source.left + source.width/2 - box.left - box.width/2)*(1-settle);
    const dy = (source.top + source.height*(.36+.14*rise) - box.top - box.height/2)*(1-settle)
      - Math.sin(settle*Math.PI)*Math.min(box.width*.045,30);
    const flight = 'translate3d('+dx+'px,'+dy+'px,0) scale('+size/box.width+')';
    bloom.style.setProperty('--flight',flight);
    logo.style.setProperty('--letters',1-smooth(450,840));
    const glass=gpu||film?1:smooth(640,1280);
    intro.style.setProperty('--glass',glass);
    bloom.style.setProperty('--glass',glass);
    intro.style.setProperty('--veil',1-smooth(1640,2600));
    art.style.setProperty('--reveal',smooth(1990,2880));
    if (ms>=2030 && root.dataset.opening !== 'landing') root.dataset.opening = 'landing';
    if (gpu) {
      gpu.draw(-.31*turn-.49*Math.sin(turn*Math.PI), .26*turn-.28*Math.sin(turn*2*Math.PI),
        -.42*turn+Math.PI/2*(1-turn),0,0,phase,0,0,0,0,true);
      bloom.classList.add('rendering');
    }
    request();
    return true;
  }

  function request() {
    if (returning&&appleTouch) return;
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(paint);
  }
  function paint(now) {
    frame = 0;
    if (document.hidden || !visible || (portal.open&&(!moving||covered))) return;
    if (active && openingFrame(now)) return;
    const interactive=drag||moving||turn!==angle||aperture!==Number(opened)||Math.abs(targetTone-tone)>.001;
    if(last && now-last<(interactive?14:31) && !still)return request();
    const elapsed=last?Math.max(0,(now-last)/1000):.016;
    const dt=Math.min(.1,elapsed);
    last = now;
    if(!interactive&&gpu&&!still){
      slowFrames=dt>.062?slowFrames+1:Math.max(0,slowFrames-1);
      if(slowFrames===14)gpu.economize();
    }
    const ease = still ? 1 : 1 - Math.exp(-dt * (drag ? 20 : 6));
    if (!still && !drag && !opened && !aperture) time += dt;
    spin += (targetSpin-spin)*ease;
    x += (tiltX-x)*ease;
    y += (tiltY-y)*ease;
    tone += (targetTone-tone)*ease;
    const rest=[-.31+.115*Math.sin(time*.46)+y,.26+.145*Math.sin(time*.31)+x,-.42+spin+time*.061];
    if(!aperture || !basePose)basePose=rest;
    if(!opened&&aperture)basePose[2]+=Math.atan2(Math.sin(rest[2]-basePose[2]),Math.cos(rest[2]-basePose[2]))*ease;
    if(still) aperture=Number(opened);
    else if(aperture!==Number(opened)){
      const age=Math.max(0,performance.now()-openedAt);
      aperture=clamp(fromAperture+(opened?1:-1)*age/1120);
    }
    const f=smooth(aperture);
    if(!portal.open){
      if(still || Math.abs(angle-turn)<.055)turn=angle;
      else turn+=(angle-turn)*(1-Math.exp(-elapsed*6.8));
    }
    wheel.style.setProperty('--turn',turn+'deg');
    art.classList.toggle('spread',aperture>.86);
    const z=basePose[2];
    const end=-turn*Math.PI/180;
    const delta=Math.atan2(Math.sin(end-z),Math.cos(end-z));
    if(gpu){
      if(plate)showView(0);
      gpu.draw(basePose[0]*(1-f),basePose[1]*(1-f),z+delta*f,
        .5*Math.sin(time*.65)*(1-f),tone,1,aperture,aimX,aimY,camera,!still&&!opened&&!aperture&&!moving);
      bloom.classList.add('rendering');
    }else{
      bloom.style.setProperty('--angle',spin+'rad');
      showView(aperture);
    }
    if (!still && ((gpu&&!opened)||moving||turn!==angle||aperture!==Number(opened)||Math.abs(targetSpin-spin)>.001||Math.abs(targetTone-tone)>.001)) request();
    else last = 0;
  }
  function motion(value) {
    if (value) finish();
    still = value;
    if(ready && !still && !gpu)cacheViews();
    scene.classList.toggle('still', still);
    switcher.title = still ? 'Activer l’animation' : 'Mettre l’animation en pause';
    switcher.setAttribute('aria-label', switcher.title);
    if (still) { tiltX = x; tiltY = y; targetSpin = spin; }
    request();
  }
  scene.querySelector('.art-controls').hidden = false;
  motion(still);
  switcher.addEventListener('click', () => motion(!still));
  reduced.addEventListener('change', () => motion(reduced.matches));
  buttons.forEach((button,i) => button.addEventListener('click', () => {
    finish();
    targetTone = i;
    root.dataset.tone = String(i);
    buttons.forEach(b => b.setAttribute('aria-pressed',String(b===button)));
    request();
  }));
  bloom.tabIndex = 0;
  bloom.setAttribute('role','button');
  bloom.setAttribute('aria-expanded','false');
  bloom.setAttribute('aria-controls','corolla');
  bloom.setAttribute('aria-label','Ouvrir la rose pour explorer les cinq univers. Faites glisser pour tourner.');
  bloom.addEventListener('keydown',e => {
    if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)toggleWorld();return;}
    if(opened)return;
    if (!['ArrowLeft','ArrowRight','Home'].includes(e.key)) return;
    e.preventDefault();
    targetSpin = e.key==='Home' ? (gpu ? -time*.061 : 0) : targetSpin + (e.key==='ArrowRight' ? -.39 : .39);
    request();
  });
  bloom.addEventListener('pointerdown',e => {
    if (opened || !e.isPrimary || e.button !== 0) return;
    drag = {id:e.pointerId,x:e.clientX,angle:spin};
    bloom.setPointerCapture(e.pointerId);
  });
  bloom.addEventListener('lostpointercapture',() => {drag = null;});
  scene.addEventListener('pointermove',e => {
    if (active) return;
    if (drag && drag.id === e.pointerId) {
      if(Math.abs(e.clientX-drag.x)>7)suppress=true;
      targetSpin = drag.angle - (e.clientX-drag.x)*.012;
      request();
    } else if (!still && e.pointerType==='mouse') {
      tiltX = (.5 - e.clientX / innerWidth)*.38;
      tiltY = (e.clientY / innerHeight - .5)*.34;
    }
  });
  scene.addEventListener('pointerleave',() => { if (!still) tiltX = tiltY = 0; });
  document.addEventListener('visibilitychange',() => { last=0; request(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    scene.classList.toggle('away', !visible);
    last = 0;
    request();
  }).observe(bloom);
  const resizeArt=()=>{bounds=null;if(!(appleTouch&&portal.open&&covered))gpu?.resize();request();};
  document.fonts?.ready.then(()=>{bounds=null});
  window.addEventListener('resize',resizeArt,{passive:true});
  if('ResizeObserver' in window){
    const observer=new ResizeObserver(resizeArt);
    observer.observe(art);observer.observe(scene.querySelector('.stage'));
  }
  // At most one frame in transit. Replace stale poses, but always deliver
  // the last frame, even when motion is paused or a petal stops turning.
  function offscreen(){
    return new Promise(resolve=>{
      const worker=new Worker('/assets/rose.js?v=worker1',{type:'module',name:'Roseval'});
      let busy=false,next,running=false,dead=false;
      const timer=setTimeout(stop,3000);
      function send(pose){busy=true;worker.postMessage({draw:pose})}
      const proxy={
        draw(...pose){if(busy)next=pose;else send(pose)},
        resize(){worker.postMessage({size:[canvas.clientWidth,devicePixelRatio]})},
        prepareSpread(){worker.postMessage('spread')},
        economize(){worker.postMessage('economize')}
      };
      function stop(){
        if(dead)return;
        dead=true;clearTimeout(timer);worker.terminate();
        const local=canvas.cloneNode(false);
        canvas.replaceWith(local);canvas=local;
        if(!running)resolve(null);
        else {
          gpu=null;ready=false;
          bloom.classList.remove('rendering');
          load();
        }
      }
      worker.onerror=stop;
      worker.onmessage=({data})=>{
        if(dead)return;
        if(data==='ready'){
          clearTimeout(timer);running=true;proxy.resize();resolve(proxy);
        }else if(data==='drawn'){
          busy=false;
          if(next){send(next);next=null}
        }else stop();
      };
      try{
        const width=canvas.clientWidth,target=canvas.transferControlToOffscreen();
        worker.postMessage({canvas:target,width,dpr:devicePixelRatio},[target]);
      }catch{stop()}
    })
  }
  let attempted=false;
  async function load() {
    try {
      if(!appleTouch && !attempted && canvas.transferControlToOffscreen && window.Worker){
        attempted=true;
        gpu=await offscreen().catch(()=>null);
      }
      if(!gpu){
        canvas.addEventListener('webglcontextlost',lost);
        canvas.addEventListener('webglcontextrestored',load);
        const {renderer}=await import('/assets/rose.js?v=worker1');
        gpu=renderer(canvas);
      }
    } catch { gpu=null; }
    if(gpu){
      roseUnavailable=false;
      if(appleTouch&&portal.open&&covered)gpu.resize(1,1);
      const current=gpu;
      idle(()=>{if(gpu===current)current.prepareSpread()});
    }else{
      if(appleTouch){roseUnavailable=true;cacheViews()}
      if(active && root.dataset.opening&&!strips.length)loadFilm();
      if(!navigator.connection?.saveData)setTimeout(cacheViews,3100);
    }
    ready = true;
    request();
  }
  function lost(e){
    e.preventDefault();
    finish();
    gpu=null;
    if(appleTouch)roseUnavailable=true;
    cacheViews();request();
    bloom.classList.remove('rendering');
  }
  // Don't queue the viewer behind GPU driver startup on phones.
  if(!appleTouch&&matchMedia('(pointer:coarse)').matches&&(!navigator.connection?.effectiveType||navigator.connection.effectiveType==='4g')){
    setTimeout(()=>idle(()=>primeEngine(true)),950);
  }
  // Paint the original monogram before starting GPU initialization.
  function activateRose(){
    if(!appleTouch||startedGPU)return;
    startedGPU=true;
    markGraphics(true);
    load();
  }
  if(appleTouch){
    // Use the original opening frames. No worker, GL context or hidden 3D
    // room on first paint. Start the live mesh on explicit interaction.
    bloom.querySelector('img').loading='eager';
    if(active&&!skipIntro)loadFilm();
    if(skipIntro)finish();
    ready=true;
    request();
    for(const control of [bloom,explore,...buttons]){
      control.addEventListener('pointerdown',activateRose,{once:true,passive:true});
      control.addEventListener('keydown',activateRose,{once:true});
    }
  }else if(active)requestAnimationFrame(()=>setTimeout(load,0));
  else load();
}
