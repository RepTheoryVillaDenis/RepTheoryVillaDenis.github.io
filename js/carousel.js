(() => {
  const slider = document.querySelector('.villa-slider');
  const photos = [...slider.querySelectorAll('img')];
  const controls = slider.querySelector('.villa-controls');
  let current = 0;
  let start;

  const dots = photos.map((photo, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', photo.alt);
    dot.onclick = () => show(index);
    controls.querySelector('.villa-dots').append(dot);
    return dot;
  });

  function show(index) {
    current = (index + photos.length) % photos.length;
    const selected = photos[current];
    if (selected.dataset.original) {
      selected.src = selected.dataset.original;
      delete selected.dataset.original;
    }
    slider.classList.toggle('tall', current !== 0);
    photos.forEach((photo, i) => {
      photo.classList.toggle('active', i === current);
      photo.setAttribute('aria-hidden', i !== current);
      dots[i].setAttribute('aria-pressed', i === current);
    });
  }

  slider.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') show(current - 1);
    if (event.key === 'ArrowRight') show(current + 1);
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") dots[current].focus();
  });

  slider.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });

  slider.addEventListener('touchend', event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) > Math.max(45, Math.abs(end.clientY - start.clientY))) {
      show(current + (dx < 0 ? 1 : -1));
    }
    start = null;
  });

  show(0);
  controls.hidden = false;
})();
