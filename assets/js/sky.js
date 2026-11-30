/* Hero sky: day in light mode, night in dark mode.
   Listens for the "themechange" event fired by main.js and animates between the two. */
(() => {
  const hero = document.querySelector('.hero');
  if (!hero) return;
  const orb = hero.querySelector('.orb');
  const starsEl = hero.querySelector('.stars');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Two scenes: day (late morning) and night
  const DAY = { top: '#4f95dc', bot: '#9cc8ef', h: ['#9db7b0', '#6f9580', '#4e7a5e', '#3b5e47'], cloud: '#ffffff' };
  const NIGHT = { top: '#0f1838', bot: '#27386a', h: ['#2d3556', '#232a46', '#1b2238', '#131a2c'], cloud: '#3a4470' };

  const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  const mix = (a, b, f) => { const A = hex(a), B = hex(b); return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * f)).join(',') + ')'; };
  const ease = f => f < .5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2;

  function paint(f) { // f: 0 = day, 1 = night
    const st = hero.style;
    st.setProperty('--sky-top', mix(DAY.top, NIGHT.top, f));
    st.setProperty('--sky-bot', mix(DAY.bot, NIGHT.bot, f));
    DAY.h.forEach((c, i) => st.setProperty('--hill-' + (i + 1), mix(c, NIGHT.h[i], f)));
    st.setProperty('--cloud', mix(DAY.cloud, NIGHT.cloud, f));
    st.setProperty('--night-amt', f.toFixed(3));
    orb.classList.toggle('is-moon', f > .5);
  }

  // Stars
  if (starsEl && !starsEl.childElementCount) {
    for (let i = 0; i < 110; i++) {
      const s = document.createElement('span');
      s.className = 'star' + (Math.random() < .12 ? ' big' : '');
      s.style.left = Math.random() * 100 + '%';
      s.style.top = Math.random() * 62 + '%';
      s.style.setProperty('--d', (2 + Math.random() * 4).toFixed(2) + 's');
      s.style.setProperty('--delay', (-Math.random() * 5).toFixed(2) + 's');
      starsEl.appendChild(s);
    }
  }

  let cur = document.documentElement.dataset.theme === 'dark' ? 1 : 0;
  let raf = 0;
  paint(cur);
  function go(target) {
    cancelAnimationFrame(raf);
    if (reduce) { cur = target; paint(cur); return; }
    const from = cur, t0 = performance.now(), dur = 1100;
    const step = now => {
      const p = Math.min(1, (now - t0) / dur);
      cur = from + (target - from) * ease(p);
      paint(cur);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  document.addEventListener('themechange', e => go(e.detail === 'dark' ? 1 : 0));
  // Clicking the sun or moon flips the theme too
  orb.addEventListener('click', () => { const t = document.querySelector('.theme-toggle'); if (t) t.click(); });
  hero.classList.add('ready');

  // Eyebrow types itself out
  const typeEl = hero.querySelector('[data-type]');
  if (typeEl && !reduce) {
    const full = typeEl.textContent; typeEl.textContent = '';
    let i = 0;
    const tick = () => { typeEl.textContent = full.slice(0, ++i); if (i < full.length) setTimeout(tick, 40 + Math.random() * 45); };
    setTimeout(tick, 400);
  }

  // Rolling word
  const words = hero.querySelectorAll('.roll-word');
  const roll = hero.querySelector('.roll');
  const fit = () => { const on = hero.querySelector('.roll-word.is-on'); if (roll && on) roll.style.setProperty('width', (on.getBoundingClientRect().width + 6) + 'px', 'important'); };
  fit();
  window.addEventListener('resize', fit);
  if (document.fonts) document.fonts.ready.then(fit);
  if (words.length > 1 && !reduce) {
    let w = 0;
    setInterval(() => {
      const prev = words[w];
      prev.classList.remove('is-on'); prev.classList.add('is-off');
      setTimeout(() => prev.classList.remove('is-off'), 700);
      w = (w + 1) % words.length;
      words[w].classList.add('is-on');
      fit();
    }, 2600);
  }
})();
