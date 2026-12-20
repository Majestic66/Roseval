for (const gallery of document.querySelectorAll('.shot-gallery')) {
  const links = [...gallery.querySelectorAll('.shot-thumbs a')];
  const main = gallery.querySelector('.shot-main');
  const current = main.querySelector('img');
  const modal = gallery.querySelector('dialog');
  const full = modal.querySelector('img');
  const count = gallery.querySelector('.shot-caption b');
  const caption = gallery.querySelector('.shot-caption span');
  const heading = (gallery.closest('.project-lead')?.querySelector('.project-intro .article-title') || document.querySelector('.project-intro h1')).textContent.replace(/\.$/,'');
  const digits = n => String(n).padStart(2,'0');
  let index = 0;
  function show(n){
    index = (n+links.length)%links.length;
    const link = links[index];
    const label = link.querySelector('img').alt;
    links.forEach((item,i)=>i===index ? item.setAttribute('aria-current','true') : item.removeAttribute('aria-current'));
    main.href = link.href;
    current.src = link.href;
    current.alt = heading+' — '+label;
    main.setAttribute('aria-label','Agrandir · '+current.alt);
    count.textContent = digits(index+1)+' / '+digits(links.length);
    caption.textContent = label;
    if (modal.open){
      full.src = current.src;
      full.alt = current.alt;
      modal.querySelector('.shot-toolbar span').textContent = count.textContent+' · '+label;
    }
  }
  links.forEach((link,i)=>link.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
    e.preventDefault();
    show(i);
  }));
  function expand(e){
    if (e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!modal.showModal)return;
    e.preventDefault();
    modal.showModal();
    show(index);
  }
  main.addEventListener('click',expand);
  const enlarge = gallery.querySelector('.shot-expand');
  if (modal.showModal)enlarge.hidden=false;
  enlarge.onclick=expand;
  modal.querySelector('.shot-close').onclick=()=>modal.close();
  modal.onclick=e=>{ if(e.target===modal)modal.close(); };
  gallery.querySelector('.shot-arrows').hidden=false;
  gallery.querySelectorAll('.shot-prev').forEach(button=>button.onclick=()=>show(index-1));
  gallery.querySelectorAll('.shot-next').forEach(button=>button.onclick=()=>show(index+1));
  gallery.addEventListener('keydown',e=>{
    if(e.ctrlKey || e.altKey || e.metaKey)return;
    const dest={ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:links.length-1}[e.key];
    if(dest===undefined)return;
    e.preventDefault();
    show(dest);
    if(links.includes(e.target))links[index].focus({preventScroll:true});
  });
  for (const surface of [main,full]) {
    let start=null;
    surface.addEventListener('touchstart',e=>{start=e.touches.length===1 ? e.touches[0] : null},{passive:true});
    surface.addEventListener('touchend',e=>{
      if(!start||e.touches.length)return;
      const end=e.changedTouches[0], dx=end.clientX-start.clientX, dy=end.clientY-start.clientY;
      start=null;
      if(Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy)*1.5){
        if(e.cancelable)e.preventDefault();
        show(index+(dx<0?1:-1));
      }
    },{passive:false});
  }
}
