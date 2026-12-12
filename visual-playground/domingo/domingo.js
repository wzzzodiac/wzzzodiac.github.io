'use strict';
(() => {
  const fx = window.Playground;
  const dialog = document.querySelector('#story');
  const image = document.querySelector('#story-image');
  const sections = [...document.querySelectorAll('main section')];
  const stops = document.querySelectorAll('.stops a');
  const masthead = document.querySelector('.masthead');
  const photos = sections.map(section => section.querySelector('.photo img'));
  const stories = [
    {
      title: 'The next one will do.',
      copy: 'We could get on. Or stay here and watch the wires draw across the sky.',
      credit: 'Aayush Gupta / Unsplash'
    },
    {
      title: 'The shadow climbs too.',
      copy: 'Someone built a staircase. Morning added another. For a moment, we cannot choose.',
      credit: 'Aleksandr Zaitsev / Unsplash'
    },
    {
      title: 'Just a wall.',
      copy: 'Nothing to visit. A pink wall, a green railing and the sun right there. Enough for us.',
      credit: 'Aleksandr Zaitsev / Unsplash'
    }
  ];
  let current = 0;
  let revision = 0;
  let chosen = -1;

  function show(index) {
    current = index % stories.length;
    const story = stories[current];
    const ticket = ++revision;
    image.src = photos[current].src;
    image.alt = photos[current].alt;
    document.querySelector('#story-title').textContent = story.title;
    document.querySelector('#story-copy').textContent = story.copy;
    document.querySelector('#story-credit').textContent = story.credit;
    document.querySelector('#story-number').textContent = 'Walk / 0' + (current + 1);
    fx.open('story');
    dialog.scrollTop = 0;
    image.decode().then(() => {
      if (ticket !== revision || !dialog.open) return;
      fx.animate(image, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], { duration: 620 });
    }).catch(() => {});
  }

  document.querySelectorAll('[data-story]').forEach(button => {
    button.addEventListener('click', () => show(Number(button.dataset.story)));
  });
  document.querySelector('#next-story').addEventListener('click', () => show(current + 1));
  dialog.addEventListener('close', () => revision++);

  const result = document.querySelector('#walk-result');
  const openWalk = document.querySelector('#open-walk');
  document.querySelector('#choose-walk').addEventListener('click', () => {
    chosen = (chosen + 1) % stories.length;
    result.textContent = stories[chosen].title;
    openWalk.hidden = false;
    fx.animate(result, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }]);
  });
  openWalk.addEventListener('click', () => show(chosen));

  // Measure first, then move each print within its own crop.
  let frame = 0;
  function paint() {
    frame = 0;
    const rects = sections.map(section => section.getBoundingClientRect());
    const motion = fx.isOn();
    let active = 0;
    rects.forEach(({ top, height }, i) => {
      if (top < innerHeight * .5) active = i;
      const progress = Math.max(-1, Math.min(1, top / height));
      photos[i].style.transform = motion
        ? 'translateY(' + (-progress * 6) + '%) scale(' + (i ? 1.13 : 1 + .14 * Math.abs(progress)) + ')'
        : '';
    });
    masthead.style.transform = motion ? 'translateY(' + rects[0].top * .23 + 'px)' : '';
    stops.forEach((stop, i) => {
      if (i === active) stop.setAttribute('aria-current', 'location');
      else stop.removeAttribute('aria-current');
    });
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(paint);
  }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  fx.subscribe(queue);
  paint();
})();
