// Preserve bookmarks to the studio and its earlier pricing, FAQ and process sections.
const studioSections = new Set(['hero', 'services', 'portfolio', 'about', 'pricing', 'process', 'testimonials', 'faq', 'contact']);
function routeStudioBookmark() {
  if (location.pathname === '/' && location.hash === '#assistant') {
    location.replace((location.search || '') + '#univers');
    return;
  }
  if (location.pathname === '/' && studioSections.has(location.hash.slice(1))) {
    const routes = {services:'/services', portfolio:'/realisations', contact:'/contact'};
    location.replace(routes[location.hash.slice(1)] || '/web' + location.hash);
  }
}
routeStudioBookmark();
window.addEventListener('hashchange', routeStudioBookmark);
const serviceSelector = document.querySelector('#contact-form select');
if (serviceSelector) {
  const requested = new URLSearchParams(location.hash.startsWith('#besoin=') ? location.hash.slice(1) : location.search).get('besoin');
  if (Array.from(serviceSelector.options).some(option => option.value === requested)) {
    serviceSelector.value = requested;
  }
}

const mast = document.querySelector('.mast');
if (mast) {
  const toggle = mast.querySelector('.nav-trigger');
  const menu = mast.querySelector('nav');
  const map = menu.querySelector('.universe-menu');
  function closeMap() { if (map) map.open = false; }
  toggle.hidden = false;
  function setMenu(open) {
    if (!open) closeMap();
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
    if (e.key === 'Escape' && map?.open) {
      closeMap();
      map.querySelector('summary').focus();
      return;
    }
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      toggle.focus();
    }
  });
  window.addEventListener('pageshow', () => setMenu(false));
  menu.addEventListener('focusin', e => { if (!map?.contains(e.target)) closeMap(); });
  mast.addEventListener('click', e => { if (!map?.contains(e.target)) closeMap(); });
  matchMedia('(max-width:760px)').addEventListener('change', () => setMenu(false));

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
  // Touch devices use the studio's pre-rendered rose. A slow or suspended GPU
  // must never hold the welcome screen or blank the canvas on history restores.
  const touchRose = matchMedia('(max-width: 760px), (pointer: coarse)').matches || navigator.maxTouchPoints > 1;
  let previewOpen=false;
  let canvas = bloom.querySelector('canvas');
  const switcher = scene.querySelector('.motion');
  const buttons = scene.querySelectorAll('[data-tone]');
  const root = document.documentElement;
  let still = reduced.matches, visible = true, frame = 0, last = 0, time = 0;
  let targetTone = 0, tone = 0, targetSpin = 0, spin = 0;
  let tiltX = 0, tiltY = 0, x = 0, y = 0, drag = null, gpu = null;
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
  const clamp=v=>Math.max(0,Math.min(1,v));
  function smooth(v){v=clamp(v);return v*v*(3-2*v)}
  let turn=0, lastTurn=0, basePose=null;
  let frames=[], plate, lastImage;
  // For touch devices and browsers without WebGL2. These views use exactly the same vertices,
  // normals, illumination and camera as the real-time renderer.
  function cacheViews(){
    if(gpu||frames.filter(f=>f&&!f.complete).length>=4)return;
    // Prioritise a complete opening over individual intermediate frames
    // on low-throughput connections, then fill every gap in order.
    for(const i of [20,0,10,5,15,2,7,12,17,1,3,4,6,8,9,11,13,14,16,18,19]){
      if(frames[i] || (i!==20 && (still||navigator.connection?.saveData)))continue;
      const frame=new Image();
      frame.decoding='async';
      frame.fetchPriority=i===20?'auto':'low';
      frame.onload=frame.onerror=()=>{if(opened)request();if(opened&&!gpu&&!still)cacheViews()};
      frame.src='/assets/iris/'+i+'.webp';
      frames[i]=frame;
      if(frames.filter(f=>f&&!f.complete).length>=4)break;
    }
  }
  function showView(f){
    if(!f || gpu){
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
      if(!ctx){showView(0);return;}
      ctx.clearRect(0,0,plate.width,plate.height);
      ctx.drawImage(frame,0,0);
      lastImage=frame;
    }
    const initial=spin*180/Math.PI;
    const step=turn-initial;
    plate.style.rotate=(initial+f*(step-360*Math.round(step/360)))+'deg';
  }
  const idle=fn=>'requestIdleCallback' in window?requestIdleCallback(fn,{timeout:850}):setTimeout(fn,40);
  function select(i){
    const n=petals.length;
    i=(i+n)%n;
    let steps=i-index;
    if(Math.abs(steps)>n/2) steps-=Math.sign(steps)*n;
    angle-=steps*360/n;
    request();
    index=i;
    scene.dataset.world=i;
    scene.style.setProperty('--petal-halo',['#ed70cc','#ef9872','#56c9ff','#ab78fd','#eece8e'][i]);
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
  // The chosen petal expands into the destination while native links still
  // handle navigation, browser history and keyboard activation.
  chapters.addEventListener('click',e=>{
    if(!e.target.closest('.enter')||still||e.metaKey||e.altKey||e.ctrlKey||e.shiftKey)return;
    const box=petals[index].getBoundingClientRect();
    const glow=document.createElement('i');
    glow.className='petal-wipe';
    glow.setAttribute('aria-hidden','true');
    Object.assign(glow.style,{left:box.x+box.width/2+'px',top:box.y+box.height/2+'px',
      backgroundColor:scene.style.getPropertyValue('--petal-halo')});
    document.body.append(glow);
    const cleanup=()=>glow.remove();
    glow.addEventListener('animationend',cleanup,{once:true});
    setTimeout(cleanup,920);
  });
  let openedAt=0, fromAperture=0;
  function toggleWorld(){
    finish();
    openedAt=performance.now();
    fromAperture=aperture;
    opened=!opened;
    if(opened && ready)cacheViews();
    if(opened&&!still&&gpu&&!navigator.connection?.saveData){
      const texture=new Image();
      texture.decoding='async';texture.fetchPriority='low';texture.src='/assets/iris/20.webp';
    }

    scene.classList.toggle('exploring',opened);
    chapters.hidden=!opened;
    wheel.inert=!opened;
    explore.setAttribute('aria-expanded',String(opened));
    discover.setAttribute('aria-expanded',String(opened));
    bloom.setAttribute('aria-expanded',String(opened));
    bloom.setAttribute('aria-label',opened?'Refermer la rose':'Ouvrir la rose pour explorer les cinq univers. Faites glisser pour tourner.');
    explore.querySelector('.explore-name').textContent=opened?'Refermer':'Ouvrir la rose';
    if(opened) select(index);
    if(opened){
      petals[index].focus({preventScroll:true});
      const box=art.getBoundingClientRect();
      if(box.top<0||box.bottom>innerHeight)art.scrollIntoView({block:'center',behavior:still?'instant':'smooth'});
    }else discover.focus({preventScroll:true});
    request();
  }
  petals.forEach((p,i)=>p.addEventListener('click',()=>select(i)));
  prev.addEventListener('click',()=>select(index-1));
  next.addEventListener('click',()=>select(index+1));
  explore.addEventListener('click',toggleWorld);
  const discover=scene.querySelector('.discover');
  discover.setAttribute('aria-controls','corolla');
  discover.setAttribute('aria-expanded','false');
  discover.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
    e.preventDefault();
    toggleWorld();
  });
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
  art.addEventListener('pointercancel',e=>{
    if(touch?.id===e.pointerId)touch=null;
    if(drag?.id===e.pointerId)drag=null;
    suppress=false;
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
  function resetOpening(){
    // Also called when pageshow restores a document halfway through a flight.
    finish();
    delete root.dataset.opening;
    bloom.style.removeProperty('opacity');
    bloom.style.removeProperty('transform');
  }
  // For touch devices and browsers without WebGL2. These 48 frames are rendered from
  // the same mesh and camera, in six-frame strips at increasing resolutions.
  let film, strips = [], lastCell = -1, bounds, openingFallback=false;
  function loadFilm() {
    if (strips.length||navigator.connection?.saveData) return;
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
    const sheet = strips[Math.floor(cell/6)];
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
  let flights,flightBox;
  function stopFlight(){
    flights?.forEach(animation=>animation.cancel());
    flights=null;
  }
  function flightPose(ms,[box,source,vw,vh]){
    const rise = smooth((ms-560)/1290);
    const settle = smooth((ms-1500)/1420);
    // In the favicon, the ellipse group is centred at (50,36) in a 100-unit square.
    // 1.39 is its scale and .9 the projection in rose.js.
    const start = source.width * 1.39 * 40 / (.9*100);
    const peak = Math.min(vw*.98,vh*.81,box.width*1.14);
    const size = start + (peak-start)*rise + (box.width-peak)*settle;
    const dx = (source.left + source.width/2 - box.left - box.width/2)*(1-settle);
    const dy = (source.top + source.height*(.36+.14*rise) - box.top - box.height/2)*(1-settle)
      - Math.sin(settle*Math.PI)*Math.min(box.width*.045,30);
    return 'translate3d('+dx+'px,'+dy+'px,0) scale('+size/box.width+')';
  }
  function finish() {
    if (!active) return;
    active = false;
    stopFlight();
    listeners.abort();
    film?.canvas.remove();
    film = null;
    for(const strip of strips)if(!strip.complete)strip.removeAttribute('src');
    strips = [];
    bloom.style.removeProperty('--still');
    bloom.classList.add('arrived');
    scene.querySelector('.orbit').classList.add('arrived-orbit');
    delete root.dataset.opening;
    bloom.style.removeProperty('transform');
    intro.style.removeProperty('opacity');
    intro.style.removeProperty('--glass');
    bloom.style.removeProperty('opacity');
    logo.style.removeProperty('--letters');
    art.style.removeProperty('--reveal');
    last = 0;
    request();
  }
  if (active) {
    // Cleanup is independent of requestAnimationFrame (background tab / frozen WebView).
    const deadline=setTimeout(resetOpening,4100);
    listeners.signal.addEventListener('abort',()=>clearTimeout(deadline),{once:true});
    const options = {signal:listeners.signal,passive:true};
    scene.querySelector('.opening-skip').addEventListener('click',finish,options);
    for (const event of ['scroll','wheel','pagehide','hashchange']) window.addEventListener(event,finish,options);
    document.addEventListener('visibilitychange',finish,options);
    document.addEventListener('keydown',e => {
      if (['Escape','Tab',' ','PageDown','ArrowDown'].includes(e.key)) finish();
    },options);
    reduced.addEventListener('change',finish,options);
    if (document.hidden || still) finish();
  }
  function openingFrame(now) {
    if (!root.dataset.opening) { finish(); return false; }
    if (!ready) return true;
    // Read geometry together, before changing any opening styles.
    if(!bounds)bounds=[art.getBoundingClientRect(),logo.getBoundingClientRect(),innerWidth,innerHeight];
    if(!bounds[0].width || !bounds[1].width){ finish(); return false; }
    if (started === undefined) {
      started = now;
      root.dataset.opening = 'bloom';
    }
    const ms = now - started;
    if (ms >= 2920) { finish(); return false; }
    const ramp = (a,b) => Math.min(1,Math.max(0,(ms-a)/(b-a)));
    const smooth = (a,b) => {const t = ramp(a,b); return t*t*(3-2*t);};
    const box=bounds[0];
    const phase = ramp(240,2390);
    const live=gpu&&!openingFallback;
    if (!live) showFilm(phase,ms);
    const turn = smooth(240,2390);
    // Leave the flight to the compositor. Resizing reprojects the same path
    // at the original time instead of restarting the flower.
    if(!flights || flightBox!==bounds) {
      stopFlight();
      flightBox=bounds;
      if(live && bloom.animate && box.width>0){
        try {
          flights=[];
          const cue=(target,keys,delay,duration,easing='cubic-bezier(.33333,0,.66667,1)')=>{
            const animation=target.animate(keys,{delay,duration,fill:'both',easing});
            flights.push(animation);
            animation.currentTime=ms;
          };
          const keys=Array.from({length:74},(_,i)=>({transform:flightPose(i*40,bounds)}));
          cue(bloom,keys,0,2920,'linear');
          cue(logo.querySelector(':scope > g > g:last-child'),[{opacity:1,translate:'0px 0px'},{opacity:0,translate:'0px 5px'}],450,390);
          cue(intro,[{opacity:1},{opacity:0}],1640,960);
        } catch {stopFlight();flights=[];}
      }else flights=[];
    }
    if(!flights.length){
      bloom.style.transform=flightPose(ms,bounds);
      if(ms>450)logo.style.setProperty('--letters',1-smooth(450,840));
      if(ms>1640)intro.style.opacity=1-smooth(1640,2600);
    }
    const glass=live||film?1:smooth(640,1280);
    intro.style.setProperty('--glass',glass);
    bloom.style.opacity=glass;
    if(ms>1990)art.style.setProperty('--reveal',smooth(1990,2880));
    if (ms>=2030 && root.dataset.opening !== 'landing') root.dataset.opening = 'landing';
    if (live) {
      gpu.draw(-.31*turn-.49*Math.sin(turn*Math.PI), .26*turn-.28*Math.sin(turn*2*Math.PI),
        -.42*turn+Math.PI/2*(1-turn),0,0,phase,0,0,0,0,true);
      if(!bloom.classList.contains('rendering'))bloom.classList.add('rendering');
    }
    request();
    return true;
  }

  function request() {
    if (!previewOpen && !frame && visible && !document.hidden) frame = requestAnimationFrame(paint);
  }
  function paint(now) {
    frame = 0;
    if (previewOpen || document.hidden || !visible) return;
    if(active){
      try{if(openingFrame(now))return}
      catch{finish()}
    }
    const interactive=drag||turn!==angle||aperture!==Number(opened)||Math.abs(targetTone-tone)>.001;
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
    if(still || Math.abs(angle-turn)<.055)turn=angle;
    else turn+=(angle-turn)*(1-Math.exp(-elapsed*6.8));
    if(turn!==lastTurn){
      wheel.style.setProperty('--turn',turn+'deg');
      lastTurn=turn;
    }
    art.classList.toggle('spread',aperture>.86);
    const z=basePose[2];
    const end=-turn*Math.PI/180;
    const delta=Math.atan2(Math.sin(end-z),Math.cos(end-z));
    if(gpu){
      if(plate)showView(0);
      gpu.draw(basePose[0]*(1-f),basePose[1]*(1-f),z+delta*f,
        .5*Math.sin(time*.65)*(1-f),tone,1,aperture,0,0,0,!still&&!opened&&!aperture);
      if(!bloom.classList.contains('rendering'))bloom.classList.add('rendering');
    }else{
      bloom.style.setProperty('--angle',spin+'rad');
      showView(aperture);
    }
    if (!still && ((gpu&&!opened)||turn!==angle||aperture!==Number(opened)||Math.abs(targetSpin-spin)>.001||Math.abs(targetTone-tone)>.001)) request();
    else last = 0;
  }
  // Use compositor transforms for the two lights. Space the keyframes by
  // distance along the ellipse to preserve the original constant speed.
  const path = scene.querySelector('.orbit .path');
  let lights = [];
  function syncLights() {
    for (const light of lights) {
      if (previewOpen || still || !visible || document.hidden) light.pause();
      else light.play();
    }
  }
  if (path.animate && window.ResizeObserver && window.KeyframeEffect) {
    new ResizeObserver(([entry]) => {
      const rx = entry.contentRect.width/2 + 1, ry = entry.contentRect.height/2 + 1;
      if (rx <= 1 || ry <= 1) return;
      const keys = [];
      let distance = 0, x = rx, y = 0;
      for (let i=0; i<=192; i++) {
        const a = i * Math.PI / 96;
        const dx = rx*Math.cos(a), dy = ry*Math.sin(a);
        distance += Math.hypot(dx-x,dy-y);
        x=dx; y=dy;
        keys.push({transform:'translate3d('+x.toFixed(3)+'px,'+y.toFixed(3)+'px,0)',offset:distance});
      }
      for (const key of keys) key.offset /= distance;
      if (lights.length) {
        for (const light of lights) light.effect.setKeyframes(keys);
      } else {
        path.classList.add('orbit-transform');
        lights = [...path.children].map((dot,i) => dot.animate(keys,{
          duration:30000, iterations:Infinity, delay:i ? -28600 : -13600
        }));
        syncLights();
      }
    }).observe(path);
  } else path.classList.add('orbit-legacy');
  function motion(value) {
    if (value) finish();
    still = value;
    syncLights();
    if(ready && opened && !still && !gpu)cacheViews();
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
  function resume() {
    if (frame) cancelAnimationFrame(frame);
    frame=0; last=0;
    drag=touch=null; suppress=false;
    syncLights();
    request();
  }
  document.addEventListener('visibilitychange',resume);
  document.addEventListener('roseval-preview',e=>{
    previewOpen=e.detail===true;
    if(previewOpen)finish();
    resume();
  });
  window.addEventListener('pageshow',e=>{
    if (!e.persisted) return;
    resetOpening();
    previewOpen=!!document.querySelector('#apercu[open]');
    bounds=null;
    if(!gpu)bloom.classList.remove('rendering');
    gpu?.resize();
    resume();
  });
  let initialized = false;
  function startRose(){
    if(initialized)return;
    initialized=true;
    if(touchRose){
      ready=true;
      if(active)loadFilm();
      if(opened)cacheViews();
      request();
      return;
    }
    // Keep a slow graphics driver from skipping the entire opening. If the
    // renderer arrives late, switch to it once, after the last film frame.
    if(active)setTimeout(()=>{
      if(!active||!root.dataset.opening||ready||gpu)return;
      openingFallback=true;
      loadFilm();
      ready=true;
      request();
    },920);
    load();
  }
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if(active && (!visible || window.scrollY))finish();
    syncLights();
    if(visible)startRose();
    scene.classList.toggle('away', !visible);
    last = 0;
    request();
  }).observe(bloom);
  const resizeArt=()=>{bounds=null;gpu?.resize();request();};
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
      // A slow worker must not trigger a second compile on the UI thread.
      const timer=setTimeout(()=>{workerTimedOut=true;stop()},8000);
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
  let attempted=false, workerTimedOut=false;
  async function load() {
    try {
      if(!attempted && canvas.transferControlToOffscreen && window.Worker){
        attempted=true;
        gpu=await offscreen().catch(()=>null);
      }
      if(!gpu && !workerTimedOut){
        canvas.addEventListener('webglcontextlost',lost);
        canvas.addEventListener('webglcontextrestored',load);
        const {renderer}=await import('/assets/rose.js?v=worker1');
        gpu=renderer(canvas);
      }
    } catch { gpu=null; }
    if(gpu){
      const current=gpu;
      // Do not compile the second shader at the same time as the opening.
      const warmSpread=()=>idle(()=>{if(gpu===current)current.prepareSpread()});
      if(active)setTimeout(warmSpread,2900);else warmSpread();
    }else{
      if(active && root.dataset.opening)loadFilm();
      if(opened)cacheViews();
    }
    ready = true;
    request();
  }
  function lost(e){
    e.preventDefault();
    finish();
    gpu=null;
    if(opened)cacheViews();
    request();
    bloom.classList.remove('rendering');
  }
  // Paint the original monogram before starting GPU initialization.
  if(active)requestAnimationFrame(()=>{if(visible)setTimeout(startRose,0)});
  else if(!('IntersectionObserver' in window))startRose();
}
