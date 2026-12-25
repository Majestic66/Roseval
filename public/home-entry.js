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
  const canvas = bloom.querySelector('canvas');
  const switcher = scene.querySelector('.motion');
  const buttons = scene.querySelectorAll('[data-tone]');
  const root = document.documentElement;
  let still = reduced.matches, visible = true, frame = 0, last = 0, time = 0;
  let targetTone = 0, tone = 0, targetSpin = 0, spin = 0;
  let tiltX = 0, tiltY = 0, x = 0, y = 0, drag = null, gpu = null;
  let slowFrames = 0, scroll=0, burst=1;
  let arrival=still?1:0;
  const release = scene.querySelector('.scatter');
  release.addEventListener('click',scatter);
  let crystal;
  function fallbackGlass(){
    if(!crystal){
      const style=document.createElement('link');
      style.rel='stylesheet';
      style.href='/assets/crystal.css?v=1';
      document.head.append(style);
      crystal=document.createElement('div');
      crystal.className='crystal';
      crystal.setAttribute('aria-hidden','true');
      for(let i=0;i<8;i++) crystal.append(document.createElement('i'));
      scene.querySelector('.art').append(crystal);
    }
    crystal.hidden=false;
  }
  function scatter(){
    if(still || active) return;
    if(gpu){burst=0; request();return;}
    if(!crystal || !crystal.animate)return;
    for(const [i,p] of Array.from(crystal.children).entries()){
      const dx=crystal.clientWidth/2-p.offsetLeft,dy=crystal.clientHeight/2-p.offsetTop;
      p.getAnimations().filter(a=>a.id==='spray').forEach(a=>a.cancel());
      p.animate([
        {translate:(dx*.78-p.offsetWidth/2)+'px '+(dy*.78-p.offsetHeight/2)+'px',scale:.1,rotate:'0deg',opacity:0},
        {opacity:1,offset:.24},
        {translate:(-dx*.12-p.offsetWidth/2)+'px '+(-dy*.12-p.offsetHeight/2)+'px',scale:1.16,offset:.63},
        {translate:'-50% -50%',scale:1,rotate:getComputedStyle(p).rotate,opacity:1}
      ],{id:'spray',duration:1150+i*55,easing:'cubic-bezier(.16,.67,.22,1)'});
    }
  }
  // Drive the opening and the interactive rose on one clock and one canvas.
  const logo = scene.querySelector('.opening-logo');
  const art = scene.querySelector('.art');
  const listeners = new AbortController();
  let active = !!root.dataset.opening, ready = false, started;
  // Only for browsers without WebGL2. These 48 frames are rendered from
  // the same mesh and camera, in six-frame strips at increasing resolutions.
  let film, strips = [], lastCell = -1;
  function loadFilm() {
    if (navigator.connection?.saveData) return;
    strips = Array.from({length:8},(_,i) => {
      const strip = new Image();
      strip.decoding = 'async';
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
  function finish() {
    if (!active) return;
    active = false;
    listeners.abort();
    film?.canvas.remove();
    film = null;
    strips = [];
    bloom.style.removeProperty('--still');
    bloom.classList.add('arrived');
    scene.querySelector('.orbit').classList.add('arrived-orbit');
    delete root.dataset.opening;
    for (const key of ['flight','reveal','veil','letters','glass']) scene.style.removeProperty('--'+key);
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
    const phase = ramp(240,2390);
    if (!gpu) showFilm(phase,ms);
    const turn = smooth(240,2390);
    const rise = smooth(560,1850);
    const settle = smooth(1500,2920);
    const box = art.getBoundingClientRect();
    const source = logo.getBoundingClientRect();
    // In the favicon, the ellipse group is centred at (50,36) in a 100-unit square.
    // 1.39 is its scale and .9 the projection in rose.js.
    const start = source.width * 1.39 * 40 / (.9*100);
    const peak = Math.min(innerWidth*.98,innerHeight*.81,box.width*1.14);
    const size = start + (peak-start)*rise + (box.width-peak)*settle;
    const dx = (source.left + source.width/2 - box.left - box.width/2)*(1-settle);
    const dy = (source.top + source.height*(.36+.14*rise) - box.top - box.height/2)*(1-settle)
      - Math.sin(settle*Math.PI)*Math.min(box.width*.045,30);
    const flight = 'translate3d('+dx+'px,'+dy+'px,0) scale('+size/box.width+')';
    scene.style.setProperty('--flight',flight);
    scene.style.setProperty('--letters',1-smooth(450,840));
    scene.style.setProperty('--glass',gpu || film ? 1 : smooth(640,1280));
    scene.style.setProperty('--veil',1-smooth(1640,2600));
    scene.style.setProperty('--reveal',smooth(1990,2880));
    if (ms>=2030 && root.dataset.opening !== 'landing') root.dataset.opening = 'landing';
    if (gpu) {
      gpu.draw(-.31*turn-.49*Math.sin(turn*Math.PI), .26*turn-.28*Math.sin(turn*2*Math.PI),
        -.42*turn+Math.PI/2*(1-turn),0,0,phase);
      bloom.classList.add('rendering');
    }
    request();
    return true;
  }

  function request() {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(paint);
  }
  function paint(now) {
    frame = 0;
    if (document.hidden || !visible) return;
    if (active && openingFrame(now)) return;
    if (last && now-last < (drag ? 14 : 31) && !still) return request();
    const dt = last ? Math.min((now-last)/1000,.1) : .016;
    last = now;
    if (gpu && !still && dt > .062 && ++slowFrames === 14) gpu.economize();
    const ease = still ? 1 : 1 - Math.exp(-dt * (drag ? 20 : 6));
    if (!still && !drag) time += dt;
    spin += (targetSpin-spin)*ease;
    x += (tiltX-x)*ease;
    y += (tiltY-y)*ease;
    tone += (targetTone-tone)*ease;
    if(!still){
      burst=Math.min(1,burst+dt/1.76);
      arrival=Math.min(1,arrival+dt/1.3);
      scroll+=(Math.min(1,Math.max(0,scrollY/innerHeight))-scroll)*ease;
    }
    if (gpu) {
      gpu.draw(-.31 + .115*Math.sin(time*.46) + y, .26+.145*Math.sin(time*.31)+x,
        -.42 + spin + time*.061, .5*Math.sin(time*.65)+.32*Math.sin(Math.PI*burst), tone,1,time,spin,scroll,burst,arrival);
      if (!bloom.classList.contains('rendering')) bloom.classList.add('rendering');
    } else {
      bloom.style.setProperty('--angle', spin+'rad');
    }
    if (!still && (gpu || Math.abs(targetSpin-spin)>.001)) request();
    else last = 0;
  }
  function motion(value) {
    if (value) finish();
    still = value;
    if(still) crystal?.getAnimations({subtree:true}).filter(a=>a.id==='spray').forEach(a=>a.cancel());
    release.hidden=still || (!gpu && !crystal?.animate);
    scene.classList.toggle('still', still);
    switcher.title = still ? 'Activer l’animation' : 'Mettre l’animation en pause';
    switcher.setAttribute('aria-label', switcher.title);
    if (still) { arrival=1; burst=1; tiltX = x; tiltY = y; targetSpin = spin; }
    request();
  }
  scene.querySelector('.art-controls').hidden = false;
  motion(still);
  switcher.addEventListener('click', () => motion(!still));
  reduced.addEventListener('change', () => motion(reduced.matches));
  buttons.forEach((button,i) => button.addEventListener('click', () => {
    finish();
    targetTone = i;
    scatter();
    root.dataset.tone = String(i);
    buttons.forEach(b => b.setAttribute('aria-pressed',String(b===button)));
    request();
  }));
  bloom.tabIndex = 0;
  bloom.addEventListener('pointerup',e=>{
    if(drag?.id===e.pointerId && Math.abs(e.clientX-drag.x)<8) scatter();
  });
  bloom.setAttribute('role','group');
  bloom.setAttribute('aria-label','Rose en trois dimensions. Faites glisser ou utilisez les flèches du clavier pour la tourner. Touchez la rose ou appuyez sur Entrée pour disperser les pétales.');
  bloom.addEventListener('keydown',e => {
    if (e.key==='Enter'||e.key===' '){e.preventDefault();scatter();return;}
    if (!['ArrowLeft','ArrowRight','Home'].includes(e.key)) return;
    e.preventDefault();
    targetSpin = e.key==='Home' ? (gpu ? -time*.061 : 0) : targetSpin + (e.key==='ArrowRight' ? -.39 : .39);
    request();
  });
  bloom.addEventListener('pointerdown',e => {
    if (!e.isPrimary || e.button !== 0) return;
    drag = {id:e.pointerId,x:e.clientX,angle:spin};
    bloom.setPointerCapture(e.pointerId);
  });
  bloom.addEventListener('lostpointercapture',() => {drag = null;});
  scene.addEventListener('pointermove',e => {
    if (active) return;
    if (drag && drag.id === e.pointerId) {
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
  const resizeArt = () => { gpu?.resize(); request(); };
  window.addEventListener('resize', resizeArt, {passive:true});
  if ('ResizeObserver' in window) new ResizeObserver(resizeArt).observe(art);
  async function load() {
    try {
      const {renderer} = await import('/assets/rose.js?v=petales1');
      gpu = renderer(canvas);
    } catch { gpu=null; }
    if(!gpu) fallbackGlass();
    else if(crystal) crystal.hidden=true;
    if (!gpu && active && root.dataset.opening) loadFilm();
    release.hidden=still || (!gpu && !crystal?.animate);
    ready = true;
    request();
  }
  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    finish();
    gpu=null;
    bloom.classList.remove('rendering');
    fallbackGlass();
    release.hidden=still || !crystal.animate;
  });
  canvas.addEventListener('webglcontextrestored', load);
  load();
}
