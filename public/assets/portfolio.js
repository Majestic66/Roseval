const root = document.querySelector('.rv-work');
if (root) mount(root);

function mount(root) {
  const stage = root.querySelector('.rv-stage');
  const modes = root.querySelector('.rv-modes');
  const controls = stage.querySelector('.rv-controls');
  let slides = [...stage.querySelectorAll('.rv-slide')];
  let screens = slides.map(s => s.querySelector('.rv-screen'));
  let images = screens.map(s => s.querySelector("img"));
  let ticks = [...controls.querySelectorAll('.rv-track button')];
  const status = stage.querySelector('[aria-live]');
  let total = slides.length;
  const filters = root.querySelector('.rv-choices');
  const choices = filters ? [...filters.querySelectorAll('a[href^="#"]')] : [];
  const all = slides.map((slide,i)=>({slide,screen:screens[i],image:images[i],tick:ticks[i]}));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const wrap = n => (n % total + total) % total;
  const distance = n => wrap(n + total / 2) - total / 2;
  let index = 0, position = 0, frame = 0, width = 0, active = false;
  let drag = null, blockClick = false, dragFrame = 0;

  // One short local clip at a time, never in the initial resource queue.
  let playing=null, hoverTimer;
  const fine=matchMedia('(hover:hover) and (pointer:fine)');
  function stopFilm(){
    clearTimeout(hoverTimer);
    if(!playing)return;
    const {media,button}=playing;
    playing=null;
    media.pause();
    media.removeAttribute('src');
    media.load();
    media.remove();
    button.textContent='▶ Aperçu';
    button.setAttribute('aria-pressed','false');
  }
  for(const {screen,slide} of all){
    const button=slide.querySelector('[data-movie]');
    if(!button)continue;
    const start=manual=>{
      if(active && !slide.classList.contains('is-current'))return;
      if(playing?.button===button){if(manual)stopFilm();return}
      stopFilm();
      const media=document.createElement('video');
      media.muted=true;
      media.playsInline=true;
      media.setAttribute('aria-hidden','true');
      media.src=button.dataset.movie;
      screen.append(media);
      playing={button,media,manual};
      button.textContent='Ⅱ Arrêter';
      button.setAttribute('aria-pressed','true');
      media.onplaying=()=>media.classList.add('visible');
      media.onended=()=>{if(playing?.media===media)stopFilm()};
      media.play().catch(()=>{
        if(playing?.media!==media)return;
        stopFilm();
        if(manual)button.textContent='Réessayer ▶';
      });
    };
    button.hidden=false;
    button.onclick=()=>start(true);
    screen.addEventListener('pointerenter',()=>{
      if(!fine.matches||constrained||reduced.matches||playing?.manual)return;
      clearTimeout(hoverTimer);
      hoverTimer=setTimeout(()=>start(false),360);
    });
    screen.addEventListener('pointerleave',()=>{
      clearTimeout(hoverTimer);
      if(playing?.button===button&&!playing.manual)stopFilm();
    });
  }
  window.addEventListener('pagehide',stopFilm);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopFilm()});
  if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{
    if(!e.isIntersecting)stopFilm();
  }).observe(stage);

  // Save only the selection for this history entry, never the visitor's data.
  const selectedFilter = () => choices.find(a=>a.hasAttribute('aria-current'));
  function remember() {
    const gallery={
      item:screens[index]?.getAttribute('href'),
      filter:selectedFilter()?.hash,
      wheel:active
    };
    try { history.replaceState({...history.state,gallery},''); } catch {}
  }

  // Keep the active picture and both neighbours ready before moving the wheel.
  // Never rely on lazy-load heuristics for transformed, temporarily hidden cards.
  let near = !document.body.classList.contains('front') || !('IntersectionObserver' in window);
  const constrained = navigator.connection?.saveData || /2g/.test(navigator.connection?.effectiveType || '');
  const originals = images.map(img => img.src);
  images.forEach((img,i) => {
    const screen = screens[i];
    screen.dataset.caption = ticks[i].title;
    screen.dataset.preview = img.getAttribute('src');
    let attempt = 0;
    function failed() {
      if (!img.complete || img.naturalWidth) return;
      screen.classList.add('rv-pending');
      if (attempt === 0) {
        attempt++;
        const retry = new URL(originals[i]);
        retry.searchParams.set('retry','1');
        img.src = retry.href;
      } else if (attempt === 1 && img.dataset.alternate) {
        attempt++;
        img.src = img.dataset.alternate;
      }
    }
    img.addEventListener('load', () => screen.classList.remove('rv-pending'));
    img.addEventListener('error', failed);
    if (!img.naturalWidth) {
      screen.classList.add('rv-pending');
      if (img.complete) failed();
    }
  });
  function prepare(center) {
    if (!active || !near) return;
    for (const step of constrained ? [0,-1,1] : [0,-1,1,-2,2]) {
      const img = images[wrap(center+step)];
      img.fetchPriority = step===0 ? 'high' : Math.abs(step)===1 ? 'auto' : 'low';
      img.loading = 'eager';
    }
  }
  function approach() {
    near = true;
    prepare(index);
    if (active) paint(position);
  }
  if (!near) {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      approach();
    }, {rootMargin:'440px 0px'});
    observer.observe(stage);
  }
  // Start loading during an anchor jump, before smooth scrolling finishes.
  document.querySelectorAll('a[href="#realisations"]').forEach(link =>
    link.addEventListener('click', approach, {once:true}));
  ticks.forEach(tick => {
    const prepareTick=()=>prepare(ticks.indexOf(tick));
    tick.addEventListener('focus', prepareTick);
    tick.addEventListener('pointerenter', () => { if (!constrained) prepareTick(); });
  });

  // Project only the near side of the wheel. The back is hidden at the wrap point.
  function paint(value) {
    position = value;
    screens.forEach((screen, i) => {
      const d = distance(i - value);
      const depth = Math.abs(d);
      const slide = slides[i];
      if (near && images[i].hidden && depth < 2) images[i].hidden = false;
      const visibility = depth >= 2 ? 'hidden' : '';
      if(slide.style.visibility !== visibility) slide.style.visibility = visibility;
      if (depth >= 2) return;
      const angle = d * .76;
      const x = Math.sin(angle) * width * 1.30;
      const z = (Math.cos(angle)-1) * width * 1.30;
      screen.style.transform = 'translate3d('+x+'px,0,'+z+'px) rotateY('+angle+'rad)';
      screen.style.setProperty('--shade', Math.min(1, depth).toFixed(3));
      screen.style.opacity = Math.min(1, 2-depth);
      slide.style.zIndex = String(Math.round((2-depth)*5));
    });
  }

  function go(next, instant = false) {
    stopFilm();
    cancelAnimationFrame(frame);
    if (!instant) root.classList.remove('rv-arrive');
    const start = position;
    const delta = distance(next - start);
    const old = slides[index];
    const changed = index !== wrap(next);
    index = wrap(next);
    if (!instant) { near = true; remember(); }
    prepare(index);
    const transfer = changed && old.contains(document.activeElement);
    const target = document.activeElement?.matches('.rv-details') ? '.rv-details' : '.rv-action';
    if (transfer) controls.lastElementChild.focus({preventScroll:true});
    slides.forEach((slide,i) => {
      slide.classList.toggle('is-current',i===index);
      slide.querySelectorAll('.rv-actions :is(a,button)').forEach(a => a.tabIndex = i===index ? 0 : -1);
      if (i===index) {
        ticks[i].setAttribute('aria-current','true');
        slide.removeAttribute('aria-hidden');
      } else {
        ticks[i].removeAttribute('aria-current');
        slide.setAttribute('aria-hidden','true');
      }
    });
    if (transfer && Math.abs(delta)<=1) {
      (slides[index].querySelector(target) || slides[index].querySelector('.rv-action')).focus({preventScroll:true});
    }
    controls.querySelector('.rv-number').textContent = String(index+1).padStart(2,'0');
    status.textContent = (index+1)+' sur '+total+' — '+ticks[index].title;
    if (instant || reduced.matches || Math.abs(delta)<.001) return paint(index);
    if (changed) slides[index].querySelector('.rv-copy').animate?.(
      [{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],
      {duration:395,easing:'cubic-bezier(.2,.72,.24,1)'});
    const begin = performance.now();
    const duration = Math.min(790,370+Math.abs(delta)*165);
    function move(now) {
      const t = Math.max(0,Math.min(1,(now-begin)/duration));
      paint(start+delta*(1-Math.pow(1-t,3.5)));
      if (t<1) frame = requestAnimationFrame(move);
      else paint(index);
    }
    frame = requestAnimationFrame(move);
  }

  function resize(entries) {
    if (!active) return;
    width = entries?.[0]?.borderBoxSize?.[0]?.inlineSize ?? screens[0].offsetWidth;
    paint(position);
  }
  function setMode(wheel) {
    stopFilm();
    cancelAnimationFrame(frame);
    cancelAnimationFrame(dragFrame);
    dragFrame = 0;
    drag = null;
    active = wheel;
    root.classList.remove('is-dragging','rv-arrive');
    root.classList.toggle('rv-3d',wheel);
    controls.hidden = !wheel;
    for (const button of modes.children) button.setAttribute('aria-pressed',String((button.dataset.mode==='wheel')===wheel));
    if (wheel) {
      stage.setAttribute('aria-roledescription','carrousel');
      images.forEach((img,i) => { img.hidden = !near || Math.abs(distance(i-index)) >= 2; });
      // ResizeObserver supplies the final border box after style calculation.
      if (!('ResizeObserver' in window)) resize();
      go(index,true);
    } else {
      stage.removeAttribute('aria-roledescription');
      status.textContent=total+' projets';
      slides.forEach((slide,i) => {
        slide.removeAttribute('style');
        screens[i].removeAttribute('style');
        images[i].hidden=false;
        slide.removeAttribute('aria-hidden');
        slide.querySelectorAll('.rv-actions :is(a,button)').forEach(a=>a.removeAttribute('tabindex'));
        slide.classList.remove('is-current');
      });
    }
  }
  modes.addEventListener('click',e => {
    const button = e.target.closest('button');
    if (!button) return;
    setMode(button.dataset.mode==='wheel');
    if (location.hash==='#grille' && active) history.replaceState(history.state,'',location.pathname+location.search);
    remember();
  });
  controls.firstElementChild.onclick = () => go(index-1);
  controls.lastElementChild.onclick = () => go(index+1);
  ticks.forEach(tick => tick.onclick = () => go(ticks.indexOf(tick)));
  stage.addEventListener('keydown',e => {
    if (!active || e.altKey || e.ctrlKey || e.metaKey) return;
    const dest = {ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:total-1}[e.key];
    if (dest===undefined) return;
    e.preventDefault();
    go(dest);
    if (ticks.includes(e.target)) ticks[index].focus({preventScroll:true});
  });

  // One step per horizontal trackpad gesture. Let vertical scrolling pass through.
  let lastWheel = 0, sum = 0, stepped = false;
  stage.addEventListener('wheel',e => {
    if (!active || e.ctrlKey || drag) return;
    const dx = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX;
    if (!dx || (!e.shiftKey && Math.abs(dx)<=Math.abs(e.deltaY))) return;
    e.preventDefault();
    if (e.timeStamp-lastWheel>250 || sum*dx<0) { sum=0; stepped=false; }
    lastWheel=e.timeStamp;
    if (stepped) return;
    sum += dx*(e.deltaMode ? 30 : 1);
    if (Math.abs(sum)>=32) { stepped=true; go(index+Math.sign(sum)); }
  },{passive:false});

  stage.addEventListener('pointerdown',e => {
    blockClick=false;
    if (!active || !e.isPrimary || e.button!==0 || e.target.closest('button,.rv-actions')) return;
    drag = {id:e.pointerId,x:e.clientX,y:e.clientY,start:position,base:index};
  });
  stage.addEventListener('pointermove',e => {
    if (drag?.id!==e.pointerId) return;
    const dx = drag.x-e.clientX, dy = drag.y-e.clientY;
    if (!drag.moving) {
      if (Math.max(Math.abs(dx),Math.abs(dy))<7) return;
      if (Math.abs(dy)>Math.abs(dx)) { drag=null; return; }
      drag.moving=true;
      blockClick=true;
      stage.setPointerCapture(e.pointerId);
      root.classList.add('is-dragging');
      cancelAnimationFrame(frame);
    }
    if (!reduced.matches && width) {
      drag.position = drag.start+Math.max(-1,Math.min(1,dx/(width*.72)));
      if (!dragFrame) dragFrame = requestAnimationFrame(() => {
        dragFrame = 0;
        if (drag?.moving) paint(drag.position);
      });
    }
  });
  function finish(e) {
    if (e.type==='lostpointercapture' && e.target!==stage) return;
    if (drag?.id!==e.pointerId) return;
    cancelAnimationFrame(dragFrame);
    dragFrame = 0;
    const state=drag;
    drag=null;
    root.classList.remove('is-dragging');
    if (!state.moving) return;
    const dx=state.x-e.clientX;
    const step=e.type==='pointerup' && Math.abs(dx)>Math.min(55,width*.11) ? Math.sign(dx) : 0;
    go(state.base+step);
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture']) stage.addEventListener(name,finish);
  stage.addEventListener('click',e => {
    if (!active) return;
    if (blockClick && e.detail) { e.preventDefault();return; }
    const i=slides.indexOf(e.target.closest('.rv-slide'));
    if (i>=0 && i!==index) {e.preventDefault();go(i);}
  },true);
  const sizeObserver = 'ResizeObserver' in window ? new ResizeObserver(resize) : null;
  if (!sizeObserver) window.addEventListener('resize',resize);
  function selectFilter(link) {
    if (!link || link.hasAttribute('aria-current')) return;
    const key = link.hash.slice(1);
    const matches = all.filter(({slide}) => key==='realisations' || slide.dataset.kind === key);
    if (!matches.length) return;
    choices.forEach(a => a.removeAttribute('aria-current'));
    link.setAttribute('aria-current','true');
    for (const entry of all) {
      entry.tick.removeAttribute('aria-current');
      entry.slide.classList.remove('is-current');
      entry.slide.hidden = entry.tick.hidden = !matches.includes(entry);
    }
    slides=matches.map(row=>row.slide);
    screens=matches.map(row=>row.screen);
    images=matches.map(row=>row.image);
    ticks=matches.map(row=>row.tick);
    total=slides.length;
    index=position=0;
    controls.querySelector('.rv-total').textContent=String(total).padStart(2,'0');
    root.classList.toggle('rv-pair',total===2);
    sizeObserver?.disconnect();
    sizeObserver?.observe(screens[0]);
    return true;
  }
  function filterBy(link, wheel) {
    if (!selectFilter(link)) return;
    setMode(wheel);
    if (wheel && near && sizeObserver) resize();
  }
  const fromHash = () => choices.find(a=>a.hash===location.hash);
  function restore() {
    const saved=history.state?.gallery;
    const wheel=location.hash!=='#grille' && saved?.wheel!==false;
    if (filters) {
      const match=fromHash() || choices.find(a=>a.hash===saved?.filter) || choices[0];
      selectFilter(match);
    } else {
      sizeObserver?.observe(screens[0]);
    }
    const restored=screens.findIndex(a=>a.getAttribute('href')===saved?.item);
    index=position=restored<0 ? 0 : restored;
    setMode(wheel);
    if(wheel && near && sizeObserver)resize();
  }
  restore();
  if (filters) {
    filters.hidden=false;
    for (const link of choices) link.addEventListener('click', e=>{
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if(location.hash!==link.hash) history.replaceState(history.state,'',link.hash);
      filterBy(link,active);
      remember();
      approach();
    });
  }
  window.addEventListener('popstate',()=>{
    if(history.state?.gallery)restore();
  });
  window.addEventListener('hashchange',()=>{
    const match=fromHash();
    if(match){filterBy(match,active);approach();}
    if(location.hash==='#grille')setMode(false);
  });
  window.addEventListener('pageshow',e=>{
    if(e.persisted && active) {resize();prepare(index);}
  });
  // A grid visit should bring the same project to the front in wheel mode.
  stage.addEventListener('click',e=>{
    if(active)return;
    const i=slides.indexOf(e.target.closest('.rv-slide'));
    if(i>=0 && e.target.closest('a')){index=position=i;remember();}
  });
  modes.hidden=false;
  if (active && !reduced.matches && 'IntersectionObserver' in window) {
    const entrance = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      entrance.disconnect();
      if (!active) return;
      root.classList.add('rv-arrive');
      setTimeout(() => root.classList.remove('rv-arrive'), 1050);
    });
    entrance.observe(stage);
  }
}
