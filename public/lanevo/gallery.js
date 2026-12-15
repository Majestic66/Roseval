const section = document.querySelector('#logiciel');
const film = section.querySelector('video');
const play = section.querySelector('.lv-film button');
if (film.canPlayType('video/mp4')) {
  film.controls = false;
  play.hidden = false;
  const start = () => {
    play.hidden = true;
    film.controls = true;
    film.removeEventListener('click', start);
    film.play().catch(() => { film.controls = true; });
  };
  film.addEventListener('click', start);
  play.addEventListener('click', start);
}

const gallery = section.querySelector('dialog');
if (typeof gallery.showModal === 'function') {
  const links = [...section.querySelectorAll('.lv-views a')];
  const box = gallery.querySelector('.lv-detail');
  const picture = box.querySelector('img');
  const toggle = gallery.querySelector('[data-zoom]');
  let current = 0;
  function zoom(on) {
    box.classList.toggle('zoom', on);
    toggle.setAttribute('aria-pressed', String(on));
    toggle.setAttribute('aria-label', on ? 'Réduire' : 'Agrandir');
    toggle.textContent = on ? '−' : '+';
    box.scrollTo(0,0);
  }
  function show(index) {
    current = (index + links.length) % links.length;
    const link = links[current];
    gallery.querySelector('#lv-view').textContent = link.querySelector('span').textContent;
    picture.src = link.href;
    picture.alt = link.querySelector('img').alt;
    zoom(false);
  }
  links.forEach((link,i) => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      film.pause();
      show(i);
      gallery.showModal();
    });
  });
  gallery.querySelector('[data-close]').onclick = () => gallery.close();
  gallery.querySelector('[data-prev]').onclick = () => show(current-1);
  gallery.querySelector('[data-next]').onclick = () => show(current+1);
  toggle.onclick = () => zoom(!box.classList.contains('zoom'));
  picture.onclick = event => {
    const rect = picture.getBoundingClientRect();
    const x = (event.clientX - rect.x) / rect.width;
    const y = (event.clientY - rect.y) / rect.height;
    if (box.classList.contains('zoom')) return zoom(false);
    zoom(true);
    box.scrollTo(x*picture.width-box.clientWidth/2, y*picture.height-box.clientHeight/2);
  };
  gallery.addEventListener('click', event => {
    if (event.target === gallery) gallery.close();
  });
  gallery.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') show(current-1);
    if (event.key === 'ArrowRight') show(current+1);
  });
  let first;
  box.addEventListener('touchstart', e => {first = e.touches.length === 1 ? e.touches[0] : null;}, {passive:true});
  box.addEventListener('touchend', e => {
    if (!first || box.classList.contains('zoom')) return;
    const dx = first.clientX - e.changedTouches[0].clientX;
    const dy = first.clientY - e.changedTouches[0].clientY;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy)*1.5)) show(current+Math.sign(dx));
    first = null;
  }, {passive:true});
}
