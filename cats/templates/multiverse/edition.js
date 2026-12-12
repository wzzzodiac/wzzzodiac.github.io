'use strict';
(() => {
  const studio = document.querySelector('.studio');
  const wall = document.querySelector('.photo-wall');
  const photos = Array.from(wall.querySelectorAll('.thumb'));
  const layout = document.querySelector('#layout');
  const motion = window.catMotion;
  let drag;
  let layer = 0;
  let turn = 0;

  // Read the visible pose before stopping a previous shuffle.
  function pose(photo) {
    const rect = photo.getBoundingClientRect();
    const matrix = new DOMMatrix(getComputedStyle(photo).transform);
    return {
      x: rect.x + rect.width / 2,
      y: rect.y + rect.height / 2,
      w: photo.offsetWidth * Math.hypot(matrix.a, matrix.b),
      h: photo.offsetHeight * Math.hypot(matrix.c, matrix.d),
      angle: Math.atan2(matrix.b, matrix.a)
    };
  }

  function arrange(grid, shuffle) {
    if (drag) return;
    const before = motion.isOn() && photos.map(pose);
    studio.classList.toggle('indexed', grid);
    layout.querySelector('span').textContent = grid ? 'Scatter' : 'Grid';
    // Swap prints of similar aspect ratio so the cats stay in frame.
    if (shuffle) turn++;
    const groups = [[0, 3, 7, 6], [1, 4, 2, 5]];
    layer = 0;
    photos.forEach((photo, i) => {
      photo.getAnimations().forEach(animation => animation.cancel());
      photo.style.removeProperty('left');
      photo.style.removeProperty('top');
      photo.style.removeProperty('z-index');
      const slots = groups.find(group => group.includes(i));
      photo.dataset.slot = slots[(slots.indexOf(i) + turn) % slots.length];
      const button = photo.querySelector('.image');
      if (grid) button.removeAttribute('aria-describedby');
      else button.setAttribute('aria-describedby', 'move-help');
    });
    if (!before) return;
    const after = photos.map(pose);
    photos.forEach((photo, i) => {
      const a = before[i], b = after[i];
      motion.animate(photo, [
        { transform: `translate(${a.x-b.x}px, ${a.y-b.y}px) rotate(${a.angle}rad) scale(${a.w/b.w}, ${a.h/b.h})` },
        { transform: `translate(0, 0) rotate(${b.angle}rad) scale(1, 1)` }
      ], { duration: 540 + i * 19, easing: 'cubic-bezier(.18,.75,.22,1)' });
    });
  }

  layout.addEventListener('click', () => arrange(!studio.classList.contains('indexed'), false));
  document.querySelector('#shuffle').addEventListener('click', () => arrange(false, true));

  function place(photo, x, y) {
    const clamp = (value, size, max) => Math.min(max - size, Math.max(0, value)) / max * 100;
    photo.style.left = clamp(x, photo.offsetWidth, wall.clientWidth) + '%';
    photo.style.top = clamp(y, photo.offsetHeight, wall.clientHeight) + '%';
  }

  // Capture on the button so taps still reach the shared full-screen viewer.
  for (const photo of photos) {
    const button = photo.querySelector('.image');
    let moved = false;
    button.addEventListener('keydown', event => {
      if (drag || studio.classList.contains('indexed')) return;
      const directions = { ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowUp: [0,-1], ArrowDown: [0,1] };
      const vector = directions[event.key];
      if (!vector || event.altKey || event.metaKey || event.ctrlKey) return;
      event.preventDefault();
      photo.style.zIndex = ++layer;
      place(photo, photo.offsetLeft + vector[0] * 16, photo.offsetTop + vector[1] * 16);
    });
    button.addEventListener('pointerdown', event => {
      if (event.button || drag || !event.isPrimary) return;
      moved = false;
      if (studio.classList.contains('indexed')) return;
      button.setPointerCapture(event.pointerId);
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY,
        left: photo.offsetLeft, top: photo.offsetTop };
    });
    button.addEventListener('pointermove', event => {
      if (event.pointerId !== drag?.id) return;
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      if (!moved && Math.hypot(dx, dy) < 6) return;
      if (!moved) {
        moved = true;
        photo.getAnimations().forEach(animation => animation.cancel());
        photo.classList.add('dragging');
        photo.style.zIndex = ++layer;
      }
      place(photo, drag.left + dx, drag.top + dy);
    });
    button.addEventListener('lostpointercapture', event => {
      if (event.pointerId !== drag?.id) return;
      photo.classList.remove('dragging');
      drag = null;
    });
    button.addEventListener('click', event => {
      if (moved && event.detail) event.stopImmediatePropagation();
      moved = false;
    }, true);
  }

  photos.forEach((photo, i) => {
    const tilt = getComputedStyle(photo).transform;
    motion.animate(photo, [
      { transform: `translateY(${i % 2 ? 26 : -26}px) scale(.93) ${tilt}`, opacity: .2 },
      { transform: tilt, opacity: 1 }
    ], { duration: 540, delay: i * 36, fill: 'backwards', easing: 'cubic-bezier(.18,.75,.22,1)' });
  });
})();
