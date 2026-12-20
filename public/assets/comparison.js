for (const media of document.querySelectorAll('.concept-media')) {
  const gallery = media.querySelector('.shot-gallery');
  const compare = media.querySelector('.comparison');
  const devices = media.querySelector('.media-devices');
  const dialog = compare.querySelector('.compare-dialog');
  const dock = compare.querySelector('.compare-dock');
  const frame = compare.querySelector('.compare-frame');
  const surface = frame.querySelector('.compare-surface');
  const slider = surface.querySelector('input');
  const expand = frame.querySelector('.compare-expand');
  const images = [...surface.querySelectorAll('img')];

  function display(view) {
    const showGallery = view === 'gallery';
    gallery.hidden = !showGallery;
    compare.hidden = devices.hidden = showGallery;
    media.querySelectorAll('[data-view]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.view === view));
    });
  }
  function setDevice(device) {
    frame.dataset.format = device;
    devices.querySelectorAll('button').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.device === device));
    });
    for (const image of images) image.src = image.dataset[device];
  }
  function updateSplit() {
    const value = slider.valueAsNumber;
    surface.style.setProperty('--split', value + '%');
    slider.setAttribute('aria-valuetext', 'Avant ' + value + ' %, après ' + (100 - value) + ' %');
  }
  slider.addEventListener('input', updateSplit);
  // Let the entire image act as a handle, while keeping native keyboard controls.
  function move(event) {
    const bounds = surface.getBoundingClientRect();
    slider.value = Math.round((event.clientX - bounds.left) * 100 / bounds.width);
    updateSplit();
  }
  slider.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    slider.focus({preventScroll:true});
    slider.setPointerCapture(event.pointerId);
    move(event);
  });
  slider.addEventListener('pointermove', event => {
    if (slider.hasPointerCapture(event.pointerId)) move(event);
  });
  media.querySelectorAll('[data-view]').forEach(button => {
    button.onclick = () => display(button.dataset.view);
  });
  devices.querySelectorAll('button').forEach(button => {
    button.onclick = () => setDevice(button.dataset.device);
  });

  function setExpanded(open) {
    expand.firstElementChild.hidden = open;
    expand.lastElementChild.hidden = !open;
    if (open) expand.removeAttribute('aria-haspopup');
    else expand.setAttribute('aria-haspopup', 'dialog');
  }
  expand.hidden = !dialog.showModal;
  expand.onclick = () => {
    if (dialog.open) return dialog.close();
    dock.style.minHeight = frame.offsetHeight + "px";
    dialog.append(frame);
    setExpanded(true);
    dialog.showModal();
    slider.focus({preventScroll:true});
  };
  dialog.onclose = () => {
    dock.append(frame);
    dock.style.removeProperty("min-height");
    setExpanded(false);
    expand.focus({preventScroll:true});
  };
  dialog.onclick = event => {
    if (event.target === dialog) dialog.close();
  };

  updateSplit();
  setDevice(matchMedia('(max-width: 600px)').matches ? 'phone' : 'desktop');
  display('compare');
  media.querySelector('.media-tools').hidden = false;
}
