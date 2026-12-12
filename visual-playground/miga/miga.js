'use strict';
(() => {
  const fx = window.Playground;
  const names = { merengue: 'Giant meringue', croissant: 'Orbital croissant', tarta: 'Upside-down tart' };
  const slots = document.querySelector('#tray-slots');
  const save = document.querySelector('#save-tray');
  const status = document.querySelector('#tray-status');
  const picks = [...document.querySelectorAll('[data-add]')];
  const selection = [];
  let exporting = false;
  let drag = null;

  function update() {
    const n = selection.length;
    slots.replaceChildren();
    for (let i = 0; i < 6; i++) {
      if (i >= n) {
        const blank = document.createElement('span');
        blank.className = 'empty';
        blank.textContent = i + 1;
        blank.setAttribute('aria-hidden', 'true');
        slots.append(blank);
        continue;
      }
      const key = selection[i];
      const remove = document.createElement('button');
      remove.dataset.remove = key;
      remove.setAttribute('aria-label', 'Remove ' + names[key].toLowerCase() + ' from slot ' + (i + 1));
      const image = new Image();
      image.src = 'assets/' + key + '.webp';
      image.alt = '';
      const minus = document.createElement('span');
      minus.textContent = '−';
      minus.setAttribute('aria-hidden', 'true');
      remove.append(image, minus);
      remove.addEventListener('click', event => {
        selection.splice(i, 1);
        update();
        if (!event.detail) {
          const next = slots.children[Math.min(i, selection.length - 1)];
          (next || picks.find(b => b.dataset.add === key)).focus();
        }
      });
      slots.append(remove);
    }
    slots.setAttribute('aria-label', 'Tray, ' + n + (n === 1 ? ' pastry' : ' pastries'));
    picks.forEach(button => button.disabled = n === 6);
    save.disabled = !n || exporting;
    status.textContent = n + ' / 6';
  }

  function add(button, from) {
    if (selection.length === 6) return;
    const wasFocused = document.activeElement === button && button.matches(':focus-visible');
    selection.push(button.dataset.add);
    update();
    const item = slots.children[selection.length - 1];
    if (button.disabled && wasFocused) item.focus();
    if (!fx.isOn()) return;
    const image = item.querySelector('img');
    const to = image.getBoundingClientRect();
    const x = from.left + from.width / 2 - to.left - to.width / 2;
    const y = from.top + from.height / 2 - to.top - to.height / 2;
    const size = Math.min(2.6, from.width / to.width);
    fx.animate(image, [
      {transform: `translate(${x}px,${y}px) rotate(-8deg) scale(${size})`},
      {transform: `translate(${x * .44}px,${y * .7 - 12}px) rotate(10deg) scale(1.4)`, offset: .49},
      {transform: 'translateY(3px) scale(.92)', offset: .84},
      {transform: 'none'}
    ], {duration: 500, easing:'cubic-bezier(.36,.1,.36,1)'});
  }

  function endDrag() {
    drag?.image?.remove();
    drag = null;
    slots.parentElement.classList.remove('dropping');
  }

  function overTray(e) {
    const r = slots.parentElement.getBoundingClientRect();
    return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
  }

  for (const button of picks) {
    const pastry = button.querySelector('img');
    let moved = false;
    button.addEventListener('click', e => {
      if (!e.detail || !moved) add(button, pastry.getBoundingClientRect());
    });
    button.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button !== 0 || drag || button.disabled) return;
      moved = false;
      drag = { id:e.pointerId, x:e.clientX, y:e.clientY };
      button.setPointerCapture(e.pointerId);
    });
    button.addEventListener('pointermove', e => {
      if (drag?.id !== e.pointerId) return;
      if (!drag.image) {
        if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return;
        moved = true;
        drag.image = pastry.cloneNode();
        drag.image.alt = '';
        drag.image.className = 'flying';
        drag.image.style.width = Math.min(pastry.clientWidth, 155) + 'px';
        drag.image.style.height = 'auto';
        document.body.append(drag.image);
      }
      drag.image.style.left = e.clientX + 'px';
      drag.image.style.top = e.clientY + 'px';
      slots.parentElement.classList.toggle('dropping', overTray(e));
    });
    button.addEventListener('pointerup', e => {
      if (drag?.id !== e.pointerId) return;
      if (drag.image && overTray(e)) add(button, drag.image.getBoundingClientRect());
      endDrag();
    });
    button.addEventListener('lostpointercapture', e => {
      if (drag?.id === e.pointerId) endDrag();
    });
  }
  window.addEventListener('resize', endDrag);
  window.addEventListener('keydown', e => { if (e.key === 'Escape') endDrag(); });
  fx.subscribe(endDrag);

  save.addEventListener('click', async () => {
    if (!selection.length || exporting) return;
    exporting = true;
    save.disabled = true;
    save.textContent = 'Saving…';
    const chosen = Array.from(slots.querySelectorAll('img'));
    try {
      await Promise.all(chosen.map(image => image.decode()));
      const canvas = document.createElement('canvas');
      canvas.width = 1200;
      canvas.height = 1000;
      const c = canvas.getContext('2d');
      c.fillStyle = '#fff1d4';
      c.fillRect(0, 0, canvas.width, canvas.height);
      c.fillStyle = '#b42519';
      c.save();
      c.translate(390, 40);
      c.rotate(-.05);
      c.scale(.9, .9);
      document.querySelectorAll('.logo path').forEach(path => {
        c.fill(new Path2D(path.getAttribute('d')), path.getAttribute('fill-rule') || 'nonzero');
      });
      c.restore();
      c.strokeStyle = '#b42519';
      c.lineWidth = 3;
      c.beginPath();
      c.roundRect(50, 200, 1100, 680, 56);
      c.fillStyle = '#fff9e6';
      c.fill();
      c.stroke();
      c.fillStyle = '#b42519';
      const cols = Math.min(3, chosen.length);
      const rows = Math.ceil(chosen.length / cols);
      chosen.forEach((image, i) => {
        const cellW = 1040 / cols, cellH = 600 / rows;
        const ratio = Math.min(cellW * .85 / image.naturalWidth, cellH * .85 / image.naturalHeight);
        const w = image.naturalWidth * ratio, h = image.naturalHeight * ratio;
        c.drawImage(image, 80 + (i % cols) * cellW + (cellW - w) / 2, 240 + Math.floor(i / cols) * cellH + (cellH - h) / 2, w, h);
      });
      c.font = 'italic bold 32px Georgia';
      c.textAlign = 'center';
      c.fillText(chosen.length + (chosen.length === 1 ? ' pastry' : ' pastries'), 600, 950);
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw Error('Could not create the PNG');
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'crumb-my-tray.png';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      status.textContent = selection.length + ' / 6 · PNG saved';
    } catch {
      status.textContent = 'Could not save PNG.';
    } finally {
      exporting = false;
      save.disabled = !selection.length;
      save.textContent = 'Save PNG ↗';
    }
  });
  update();
})();
