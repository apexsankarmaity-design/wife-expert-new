(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mouse = matchMedia('(hover: hover)').matches;

  /* ---------- Menu: liquid glass ---------- */
  const nav = $('#nav'), links = $$('#nav a:not(.btn)');
  const glide = document.createElement('span');
  glide.className = 'glide';
  nav.prepend(glide);
  let at = null;
  const glideTo = (a, jump) => {
    if (!a || nav.offsetParent === null) return;
    const pad = parseFloat(getComputedStyle(document.documentElement).fontSize) * 0.9;
    const left = a.offsetLeft - pad, right = nav.clientWidth - a.offsetLeft - a.offsetWidth - pad;
    glide.classList.toggle('back', !!at && a.offsetLeft < at.offsetLeft);
    if (jump) glide.classList.remove('on');
    glide.style.left = left + 'px';
    glide.style.right = right + 'px';
    if (jump) glide.offsetWidth; // settle before switching transitions on
    glide.classList.add('on');
    if (at && at !== a && !jump && !calm) {
      glide.animate([{ scale: '1 1' }, { scale: '1.04 .78' }, { scale: '.98 1.1' }, { scale: '1 1' }], { duration: 560, easing: 'ease-out' });
    }
    at = a;
  };
  const current = () => links.find(a => a.hasAttribute('aria-current'));
  let hovering = false;
  links.forEach(a => {
    a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hovering = true; glideTo(a); } });
    a.addEventListener('focus', () => glideTo(a));
    a.addEventListener('blur', () => glideTo(current()));
  });
  nav.addEventListener('pointerleave', () => { hovering = false; glideTo(current()); });
  new MutationObserver(() => { if (!hovering) glideTo(current()); })
    .observe(nav, { subtree: true, attributeFilter: ['aria-current'] });
  addEventListener('resize', () => glideTo(current(), true));
  document.fonts.ready.then(() => glideTo(current(), true));

  /* ---------- Hero: typed headline ---------- */
  const h1 = $('.hero h1');
  const type = () => {
    const still = h1.innerHTML;
    h1.setAttribute('aria-label', h1.textContent.replace(/\s+/g, ' ').trim());
    const chars = [];
    const walk = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT), texts = [];
    while (walk.nextNode()) texts.push(walk.currentNode);
    texts.forEach(t => {
      const bits = [...t.data].map(c => {
        if (/\s/.test(c)) return document.createTextNode(c);
        const s = document.createElement('span');
        s.className = 'ch';
        s.textContent = c;
        s.style.setProperty('--n', chars.push(s) - 1);
        return s;
      });
      t.replaceWith(...bits);
    });
    const caret = document.createElement('i');
    caret.className = 'caret';
    h1.append(caret);
    h1.classList.add('ready');
    const start = performance.now() + 300, gap = 62;
    let shown = -1;
    const tick = now => {
      const n = Math.min(chars.length - 1, Math.floor((now - start) / gap));
      if (n > shown) {
        shown = n;
        const c = chars[n];
        caret.style.transform = `translate(${c.offsetLeft + c.offsetWidth + 3}px, ${c.offsetTop + (c.offsetHeight - caret.offsetHeight) / 2}px)`;
      }
      if (n < chars.length - 1) return requestAnimationFrame(tick);
      caret.classList.add('idle');
      setTimeout(() => caret.classList.replace('idle', 'gone'), 2700);
      setTimeout(() => { h1.innerHTML = still; h1.removeAttribute('aria-label'); }, 3400);
    };
    requestAnimationFrame(tick);
  };
  if (calm) h1.classList.add('ready');
  else Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1200))]).then(type);

  /* Rest the sunset while the hero is off screen */
  const hero = $('.hero');
  new IntersectionObserver(([e]) => hero.classList.toggle('away', !e.isIntersecting)).observe(hero);

  /* ---------- Leaning cards, drifting pictures ---------- */
  if (mouse && !calm) {
    $$('.about, .contact').forEach(sec => sec.addEventListener('pointermove', e => {
      const r = sec.getBoundingClientRect();
      sec.style.setProperty('--px', ((e.clientX - r.left) / r.width * 2 - 1).toFixed(3));
      sec.style.setProperty('--py', ((e.clientY - r.top) / r.height * 2 - 1).toFixed(3));
    }));
    $$('.cards a, .quotes li, .help li, .who li, .support li, .books li, .track figure').forEach(card => {
      card.classList.add('lean');
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const max = Math.min(8, 1600 / r.width); // wide cards lean less
        card.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * max + 'deg');
        card.style.setProperty('--rx', (0.5 - (e.clientY - r.top) / r.height) * max + 'deg');
      });
    });
  }

  /* ---------- Touch screens: icons play once as they scroll in ---------- */
  if (!mouse && !calm) {
    const seen = new IntersectionObserver(list => list.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('play-once');
      seen.unobserve(e.target);
    }), { threshold: 1, rootMargin: '0px 0px -12% 0px' });
    $$('main .i').forEach(i => seen.observe(i));
  }
})();
