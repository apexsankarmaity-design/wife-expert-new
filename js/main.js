(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Menu ---------- */
  const toggle = $('.nav-toggle'), nav = $('#nav');
  const setMenu = open => {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open);
  };
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', e => e.target.closest('a') && setMenu(false));
  addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));

  // Underline the menu item for the section on screen
  const links = $$('#nav a:not(.btn)');
  const spots = links.map(a => $(a.getAttribute('href')));
  let going = null; // menu item just clicked: stay on it while the page scrolls there
  const mark = n => links.forEach((a, i) => i === n ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  const markCurrent = () => {
    if (going) return;
    const line = innerHeight * 0.4;
    let best = 0, top = -Infinity;
    spots.forEach((s, i) => {
      if (s.id === 'join') return; // sits inside Coaches, so only a click selects it
      const y = s.getBoundingClientRect().top;
      if (y <= line && y > top) { top = y; best = i; }
    });
    mark(best);
  };
  addEventListener('scroll', markCurrent, { passive: true });
  markCurrent();
  links.forEach((a, i) => a.addEventListener('click', () => {
    mark(i);
    clearTimeout(going);
    going = setTimeout(() => { going = null; }, 1500);
  }));

  /* ---------- Testimonials: endless slider ---------- */
  const track = $('.track');
  let sliding = false;
  const slide = dir => {
    if (sliding) return;
    const step = track.children[1].offsetLeft - track.children[0].offsetLeft;
    if (dir < 0) track.prepend(track.lastElementChild);
    const from = dir < 0 ? -step : 0, to = dir < 0 ? 0 : -step;
    const done = () => {
      if (dir > 0) track.append(track.firstElementChild);
      sliding = false;
    };
    if (calm.matches) return done();
    sliding = true;
    const moves = [...track.children].map(c => c.animate(
      [{ transform: `translateX(${from}px)` }, { transform: `translateX(${to}px)` }],
      { duration: 380, easing: 'ease-in-out' }));
    moves[0].onfinish = done;
  };
  $('.prev').addEventListener('click', () => slide(-1));
  $('.next').addEventListener('click', () => slide(1));
  track.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') slide(-1);
    if (e.key === 'ArrowRight') slide(1);
  });
  let startX = null;
  track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const d = e.changedTouches[0].clientX - startX;
    if (Math.abs(d) > 40) slide(d < 0 ? 1 : -1);
  });

  /* ---------- Coaches ----------
     Give each coach their own photo, role, bio and classes here. */
  const bio = 'Guiding you through change with clarity, confidence and compassionate support.';
  const coaches = {
    laurie:  { photo: 'assets/img/laurie.webp', role: 'Life Transition Coach', bio },
    simone:  { photo: 'assets/img/coach.webp', role: 'Life Transition Coach', bio },
    ellen:   { photo: 'assets/img/coach.webp', role: 'Life Transition Coach', bio },
    karen:   { photo: 'assets/img/coach.webp', role: 'Life Transition Coach', bio },
    leslie:  { photo: 'assets/img/coach.webp', role: 'Life Transition Coach', bio },
    beth:    { photo: 'assets/img/coach.webp', role: 'Life Transition Coach', bio },
    rosanna: { photo: 'assets/img/coach.webp', role: 'Life Transition Coach', bio },
  };
  const tabs = $$('[role=tab]');
  const pick = tab => {
    const name = tab.textContent.trim(), c = coaches[tab.id.slice(4)];
    tabs.forEach(t => { t.setAttribute('aria-selected', t === tab); t.tabIndex = t === tab ? 0 : -1; });
    $('#coach-panel').setAttribute('aria-labelledby', tab.id);
    $('#coach-photo').src = c.photo;
    $('#coach-name').textContent = name;
    $('#coach-role').textContent = c.role;
    $('#coach-bio').textContent = c.bio;
    $('#coach-classes').textContent = `${name}’s Past Classes`;
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(t));
    t.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      const n = tabs[(i + d + tabs.length) % tabs.length];
      n.focus(); pick(n);
    });
  });

  /* ---------- Videos ----------
     Put a YouTube/Vimeo embed link or an .mp4 path in data-video on each button. */
  const dlg = $('#player'), frame = $('.frame', dlg);
  $$('.video').forEach(b => b.addEventListener('click', () => {
    const src = b.dataset.video;
    $('#player-title').textContent = b.dataset.title;
    frame.replaceChildren();
    if (!src) {
      frame.textContent = 'This video is coming soon.';
    } else {
      const el = document.createElement(/\.(mp4|webm)$/i.test(src) ? 'video' : 'iframe');
      el.src = src;
      if (el.tagName === 'VIDEO') { el.controls = true; el.autoplay = true; }
      else { el.allow = 'autoplay; fullscreen'; el.title = b.dataset.title; }
      frame.append(el);
    }
    dlg.showModal();
  }));
  $('.close', dlg).addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => e.target === dlg && dlg.close());
  dlg.addEventListener('close', () => frame.replaceChildren());

  /* ---------- Contact form ----------
     Opens the visitor's email app with the message filled in.
     To receive messages directly, send `data` to your form service here instead. */
  const form = $('#contact-form'), status = $('.status', form);
  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = $$('input', form).find(i => !i.checkValidity());
    $$('input', form).forEach(i => i.setAttribute('aria-invalid', !i.checkValidity()));
    if (bad) {
      status.textContent = bad.name === 'email' ? 'Please enter a valid email address.' : 'Please enter your name.';
      bad.focus();
      return;
    }
    const data = Object.fromEntries(new FormData(form));
    const body = `Name: ${data.name}\nEmail: ${data.email}\nPhone: ${data.phone}\n\nNeeds help with: ${data.topic}\n\n${data.message}`;
    location.href = `mailto:TheWifeExpert@gmail.com?subject=${encodeURIComponent('Website question from ' + data.name)}&body=${encodeURIComponent(body)}`;
    status.textContent = 'Your email app should open with your message ready to send.';
  });
})();
