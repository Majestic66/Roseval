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
    toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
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
  let slowFrames = 0;
  function request() {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(paint);
  }
  function paint(now) {
    frame = 0;
    if (document.hidden || !visible) return;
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
    if (gpu) {
      gpu.draw(-.31 + .115*Math.sin(time*.46) + y, .26+.145*Math.sin(time*.31)+x,
        -.42 + spin + time*.061, .5*Math.sin(time*.65), tone);
      if (!bloom.classList.contains('rendering')) bloom.classList.add('rendering');
    } else {
      bloom.style.setProperty('--angle', spin+'rad');
    }
    if (!still && (gpu || Math.abs(targetSpin-spin)>.001)) request();
    else last = 0;
  }
  function motion(value) {
    still = value;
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
    targetTone = i;
    root.dataset.tone = String(i);
    buttons.forEach(b => b.setAttribute('aria-pressed',String(b===button)));
    request();
  }));
  bloom.tabIndex = 0;
  bloom.setAttribute('role','group');
  bloom.setAttribute('aria-label','Rose en trois dimensions. Faites glisser ou utilisez les flèches du clavier pour la tourner.');
  bloom.addEventListener('keydown',e => {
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
  window.addEventListener('resize', () => { gpu?.resize(); request(); }, {passive:true});
  async function load() {
    try {
      const {renderer} = await import('/assets/rose.js?v=cristal1');
      gpu = renderer(canvas);
      request();
    } catch { gpu=null; }
  }
  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    gpu=null;
    bloom.classList.remove('rendering');
  });
  canvas.addEventListener('webglcontextrestored', load);
  load();
}
