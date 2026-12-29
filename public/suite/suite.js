const suite = document.querySelector('#univers');
if (suite) mount(suite);

function mount(root) {
  const tabs = [...root.querySelectorAll('.suite-pick a')];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const dialog = root.querySelector('dialog');
  const display = dialog.querySelector('img');
  const find = () => tabs.findIndex(tab=>tab.hash===location.hash);
  let current = -1;
  let visible = false;

  function choose(index, remember=false) {
    if (index < 0 || !panels[index]) return;
    if (remember) history.replaceState(history.state,'',tabs[index].hash);
    if (index===current) return;
    const delta = index-current;
    tabs.forEach((tab,i)=>{
      if(i===index) tab.setAttribute('aria-current','true');
      else tab.removeAttribute('aria-current');
      panels[i].hidden=i!==index;
    });
    if(current!==-1 && !reduced.matches && visible) {
      panels[index].querySelector('.suite-info').animate?.([
        {opacity:.25, transform:'translateY(12px)'}, {opacity:1,transform:'none'}
      ],{duration:380,easing:'ease-out'});
      panels[index].querySelector('.suite-visual').animate?.([
        {opacity:.4,translate:(delta>0?24:-24)+'px 0'}, {opacity:1,translate:'0px 0'}
      ],{duration:540,easing:'cubic-bezier(.16,.76,.22,1)'});
    }
    current=index;
    if(visible) warm();
  }
  const pictures=panels.map(panel=>panel.querySelector('.suite-visual img:not(.suite-tiny)'));
  for(const image of pictures) {
    if(!image) continue;
    const reveal=()=>{ if(image.naturalWidth) image.classList.add('is-sharp'); };
    let retried=false;
    const retry=()=>{
      if(retried || image.naturalWidth)return;
      retried=true;
      const source=new URL(image.src);
      source.searchParams.set('retry','1');
      image.src=source.href;
    };
    image.addEventListener('load',reveal,{once:true});
    image.addEventListener('error',retry);
    if(image.complete) image.naturalWidth ? reveal() : retry();
  }
  // Decode the two additional shots only when Studio comes into view.
  // Keep the opening frame visible until the whole sequence can play.
  const film = root.querySelector('.suite-film');
  async function prepareFilm() {
    const clips = film.querySelectorAll('i');
    const shots = ['orbit','horizon'].map((name,i)=>{
      const shot = new Image();
      shot.alt = '';
      shot.draggable = false;
      shot.className = 'suite-shot';
      shot.fetchPriority = 'low';
      shot.src = '/suite/studio-'+name+'.webp';
      clips[i+1].style.backgroundImage = 'url("'+shot.src+'")';
      return shot;
    });
    try {
      await Promise.all([pictures[current],...shots].map(image=>image.decode()));
      film.before(...shots);
      film.parentElement.classList.add('film-ready');
    } catch {
      // A missing shot should never leave an empty frame.
      film.hidden = true;
    }
  }
  let filmStarted = false;
  function warm(index=current) {
    if (film && !filmStarted && visible && index===current && panels[index].contains(film)) {
      filmStarted = true;
      prepareFilm();
    }
    const image=pictures[index];
    if(!image || image.complete && image.naturalWidth)return;
    image.fetchPriority='auto';
    image.loading='eager';
  }
  // Start the full-size image during the trip from the menu to the panel.
  document.addEventListener('click',e=>{
    const anchor=e.target.closest('a');
    if(!anchor || anchor.origin!==location.origin || anchor.pathname!=='/')return;
    if(anchor.hash==='#univers') warm();
    else {
      const index=tabs.findIndex(tab=>tab.hash===anchor.hash);
      if(index!==-1)warm(index);
    }
  });
  choose(Math.max(0,find()));
  root.classList.add('is-ready');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      root.classList.toggle('in-view',visible);
      if(visible) warm();
    },{rootMargin:'160px'});
    observer.observe(root.querySelector('.suite-panels'));
  } else {visible=true;root.classList.add('in-view');warm();}
  window.addEventListener('hashchange',()=>choose(find()));

  tabs.forEach((tab,i)=>{
    tab.addEventListener('click',e=>{
      if(e.metaKey||e.shiftKey||e.ctrlKey||e.altKey)return;
      e.preventDefault();
      choose(i,true);
    });
    tab.addEventListener('keydown',e=>{
      const n=tabs.length;
      const dest={ArrowLeft:(i+n-1)%n, ArrowRight:(i+1)%n, Home:0, End:n-1}[e.key];
      if(dest===undefined || e.metaKey || e.altKey || e.ctrlKey)return;
      e.preventDefault();
      tabs[dest].focus({preventScroll:true});
      choose(dest,true);
    });
  });
  window.addEventListener('pageshow',()=>{if(visible)warm()});
  const stage=root.querySelector('.suite-panels');
  let drag;
  stage.addEventListener('pointerdown',e=>{
    drag=e.isPrimary && e.button===0 && !e.target.closest('a,button') ?
      {id:e.pointerId,x:e.clientX,y:e.clientY}:null;
  });
  stage.addEventListener('pointercancel',()=>drag=null);
  stage.addEventListener('pointerup',e=>{
    if(drag?.id!==e.pointerId)return;
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    drag=null;
    if(Math.abs(dx)>44 && Math.abs(dx)>Math.abs(dy)*1.5)
      choose((current+tabs.length-Math.sign(dx))%tabs.length,true);
  });

  // Screenshots stay local and are fetched only on demand.
  if (!dialog.showModal) return;
  const warning=document.createElement('p');
  warning.setAttribute('role','status');
  warning.hidden=true;
  warning.textContent='L’aperçu est indisponible. Vous pouvez ouvrir directement l’application.';
  display.after(warning);
  display.addEventListener('error',()=>{display.hidden=true;warning.hidden=false;});
  display.addEventListener('load',()=>{display.hidden=false;warning.hidden=true;});
  for (const link of root.querySelectorAll('.suite-preview')) {
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click',e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      e.preventDefault();
      const panel=link.closest('article');
      dialog.querySelector('h3').textContent=panel.querySelector('h3').textContent;
      warning.hidden=true;
      display.hidden=false;
      display.src=link.href;
      display.alt=link.dataset.alt;
      dialog.querySelector('a').href=panel.querySelector('.button').href;
      dialog.showModal();
    });
  }
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const box=dialog.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)dialog.close();
  });
}
