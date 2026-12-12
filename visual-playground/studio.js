'use strict';
(() => {
  const links = [...document.querySelectorAll('nav a')];
  const cards = [...document.querySelectorAll('.print')];
  const controls = document.querySelector('.controls');
  const stack = document.querySelector('.stack');
  const count = links.length;
  let index = -1, angle = -12, transfer;
  function show(next) {
    next = (next + count) % count;
    if (next === index) return;
    const prev = cards[index];
    const step = (next - index + count) % count;
    const direction = step > count / 2 ? -1 : 1;
    const focusCard = document.activeElement === prev;
    if (prev) angle += direction * 38;
    document.querySelector('.sun').style.transform = 'rotate(' + angle + 'deg)';
    links.forEach((link, i) => {
      link.classList.toggle('selected', next === i);
      const card = cards[i];
      card.inert = i !== next;
      card.dataset.pos = (i - next + count) % count;
    });
    controls.querySelector('output').textContent = '0' + (next + 1) + ' / 0' + count;
    if (prev && Playground.isOn()) {
      transfer?.cancel();
      transfer = Playground.animate(cards[next], [
        {transform:'translate(' + direction * 10 + '%, -8%) rotate(' + (direction * 11) + 'deg)', opacity:0},
        {transform:'translate(-1%, 0) rotate(1deg)', opacity:1, offset:.78},
        {transform:'rotate(2.6deg)', opacity:1}
      ], {duration:420});
    }
    index = next;
    if (focusCard) cards[index].focus({preventScroll:true});
  }
  links.forEach((link, i) => {
    link.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') show(i); });
    link.addEventListener('focus', () => show(i));
  });
  document.querySelector('[data-motion-toggle]').hidden = false;
  document.querySelector('.prints').hidden = false;
  controls.querySelectorAll('button').forEach(b => b.addEventListener('click', () => show(index + Number(b.dataset.step))));
  document.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    show(index + (e.key === 'ArrowRight' ? 1 : -1));
    if (links.includes(document.activeElement)) links[index].focus({preventScroll:true});
  });
  let origin, blockClick = false;
  stack.addEventListener('dragstart', e => e.preventDefault());
  stack.addEventListener('pointerdown', e => {
    blockClick = false;
    if (e.isPrimary && e.button === 0) origin = {x:e.clientX, y:e.clientY, id:e.pointerId};
  });
  stack.addEventListener('pointercancel', () => {origin = null;});
  window.addEventListener('pointerup', e => {
    if (!origin || e.pointerId !== origin.id) return;
    const dx = e.clientX - origin.x, dy = e.clientY - origin.y;
    origin = null;
    if (Math.abs(dx) > Math.max(32, Math.abs(dy) * 1.4)) {
      blockClick = true;
      show(index + (dx < 0 ? 1 : -1));
    }
  });
  stack.addEventListener('click', e => {if (blockClick && e.detail) e.preventDefault();});
  const fromHash = () => show(Math.max(0, links.findIndex(l => '#' + l.id === location.hash)));
  fromHash();
  window.addEventListener('hashchange', fromHash);
})();