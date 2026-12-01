(() => {
  const EMAIL = 'lameeszafar1@gmail.com';

  /* Reveal on scroll */
  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver(entries => entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      }), { rootMargin: '0px 0px -8% 0px' })
    : null;
  document.querySelectorAll('.reveal').forEach(el => io ? io.observe(el) : el.classList.add('in'));

  /* Copy email */
  document.querySelectorAll('[data-copy-email]').forEach(btn => {
    btn.addEventListener('click', async e => {
      const toast = document.querySelector('.copy-toast');
      try {
        await navigator.clipboard.writeText(EMAIL);
        e.preventDefault();
        if (toast) toast.textContent = 'Email copied: ' + EMAIL;
      } catch (_) { /* fall back to mailto link */ }
    });
  });

  /* Footer night sky: static stars + click to add your own */
  const scene = document.querySelector('.footer-scene');
  if (scene) {
    const layer = scene.querySelector('.stars');
    for (let i = 0; i < 70; i++) {
      const s = document.createElement('span');
      s.className = 'star' + (Math.random() < .1 ? ' big' : '');
      s.style.left = Math.random() * 100 + '%';
      s.style.top = Math.random() * 70 + '%';
      s.style.setProperty('--d', (2 + Math.random() * 4).toFixed(2) + 's');
      s.style.setProperty('--delay', (-Math.random() * 5).toFixed(2) + 's');
      layer.appendChild(s);
    }
  }

  /* Pulao card: tap to lift the lid */
  document.querySelectorAll('.oc-card.pulao').forEach(card => {
    card.addEventListener('click', () => card.classList.toggle('open'));
  });

  /* Lightbox for case study images */
  const shots = document.querySelectorAll('figure.shot img');
  if (shots.length) {
    const lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Enlarged image');
    lb.innerHTML = '<button class="close" aria-label="Close">✕</button><img alt="">';
    document.body.appendChild(lb);
    const big = lb.querySelector('img');
    let opener = null;
    const close = () => { lb.classList.remove('open'); document.body.style.overflow = ''; if (opener) opener.focus(); };
    shots.forEach(img => {
      img.tabIndex = 0;
      const open = () => { opener = img; big.src = img.currentSrc || img.src; big.alt = img.alt; lb.classList.add('open'); document.body.style.overflow = 'hidden'; lb.querySelector('.close').focus(); };
      img.addEventListener('click', open);
      img.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
    lb.addEventListener('click', close);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && lb.classList.contains('open')) close(); });
  }

  /* Case study table of contents: highlight current section */
  const tocLinks = document.querySelectorAll('.toc a');
  if (tocLinks.length && 'IntersectionObserver' in window) {
    const map = new Map([...tocLinks].map(a => [a.getAttribute('href').slice(1), a]));
    const sio = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          tocLinks.forEach(a => a.classList.remove('active'));
          const a = map.get(en.target.id); if (a) a.classList.add('active');
        }
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    map.forEach((_, id) => { const s = document.getElementById(id); if (s) sio.observe(s); });
  }

  /* Work tiles: rows grow in as they scroll into view */
  const rows = document.querySelectorAll('.tiles-row');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (rows.length && !reduce) {
    let ticking = false;
    const update = () => {
      ticking = false;
      if (window.innerWidth <= 760) { rows.forEach(r => r.style.setProperty('--reveal', 1)); return; }
      const vh = window.innerHeight;
      rows.forEach(r => {
        const top = r.getBoundingClientRect().top;
        const p = Math.min(1, Math.max(0, (vh - top) / (vh * 0.75)));
        r.style.setProperty('--reveal', (1 - Math.pow(1 - p, 3)).toFixed(3));
      });
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  /* Reviews marquee: duplicate cards so the loop is seamless */
  document.querySelectorAll('.marquee:not(.is-static) .marquee-track').forEach(track => {
    [...track.children].forEach(card => {
      const clone = card.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
    });
  });

  /* Year */
  document.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
})();

/* Light / dark theme toggle (top right) */
(() => {
  const root = document.documentElement;
  document.querySelectorAll('.theme-toggle').forEach(btn => {
    const sync = () => {
      const dark = root.dataset.theme === 'dark';
      btn.setAttribute('aria-pressed', String(dark));
      btn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    };
    sync();
    btn.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch (_) {}
      sync();
      document.dispatchEvent(new CustomEvent('themechange', { detail: next }));
    });
  });
})();

/* Map case-study screens onto the mockup photos (perspective, like a real device) */
(() => {
  const tiles = document.querySelectorAll('.mock[data-quad]');
  if (!tiles.length) return;

  // Solve the 3x3 homography that maps the unit rect to 4 points, return CSS matrix3d
  function solve(src, dst) {
    const A = [], b = [];
    for (let i = 0; i < 4; i++) {
      const [x, y] = src[i], [u, v] = dst[i];
      A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
      A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
    }
    // Gaussian elimination
    for (let c = 0; c < 8; c++) {
      let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      [A[c], A[p]] = [A[p], A[c]]; [b[c], b[p]] = [b[p], b[c]];
      for (let r = 0; r < 8; r++) if (r !== c) {
        const f = A[r][c] / A[c][c];
        for (let k = c; k < 8; k++) A[r][k] -= f * A[c][k];
        b[r] -= f * b[c];
      }
    }
    const h = b.map((v, i) => v / A[i][i]);
    return `matrix3d(${h[0]},${h[3]},0,${h[6]},${h[1]},${h[4]},0,${h[7]},0,0,1,0,${h[2]},${h[5]},0,1)`;
  }

  tiles.forEach(scene => {
    const W = +scene.dataset.w, H = +scene.dataset.h;
    const quad = scene.dataset.quad.split(' ').map(p => p.split(',').map(Number));
    const photo = scene.querySelector('.mock-photo'), screen = scene.querySelector('.mock-screen');
    // group photo + screen so hover zoom moves them together
    const scaler = document.createElement('div'); scaler.className = 'mock-scaler';
    scene.insertBefore(scaler, photo); scaler.appendChild(photo); scaler.appendChild(screen);

    const layout = () => {
      const tw = scene.clientWidth, th = scene.clientHeight;
      if (!tw || !th) return;
      const s = Math.max(tw / W, th / H), ox = (tw - W * s) / 2, oy = (th - H * s) / 2;
      const dst = quad.map(([x, y]) => [x * s + ox, y * s + oy]);
      const ar = (screen.naturalWidth && screen.naturalHeight) ? screen.naturalWidth / screen.naturalHeight : 1.6;
      const sw = 1000, sh = sw / ar;
      screen.style.width = sw + 'px'; screen.style.height = sh + 'px';
      screen.style.transform = solve([[0, 0], [sw, 0], [sw, sh], [0, sh]], dst);
      screen.classList.add('ready');
    };
    if (screen.complete) layout(); else screen.addEventListener('load', layout);
    if ('ResizeObserver' in window) new ResizeObserver(layout).observe(scene); else window.addEventListener('resize', layout);
  });
})();

/* About: click the polaroid stack to send the top photo to the back */
(() => {
  const stack = document.querySelector('.ai-photos');
  if (!stack) return;
  const order = ['p1', 'p2', 'p3', 'p4']; // p4 is on top
  let busy = false;
  const shuffle = () => {
    if (busy) return; busy = true;
    const cards = [...stack.querySelectorAll('.ai-polaroid')];
    const top = cards.find(c => c.classList.contains('p4'));
    top.classList.add('leaving');
    setTimeout(() => {
      cards.forEach(c => {
        const cur = order.find(p => c.classList.contains(p));
        const next = cur === 'p4' ? 'p1' : order[order.indexOf(cur) + 1];
        c.classList.remove(cur); c.classList.add(next);
      });
      top.classList.remove('leaving');
      busy = false;
    }, 320);
  };
  stack.addEventListener('click', shuffle);
  stack.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); shuffle(); } });
})();

/* Contact drawer: "Say hello" opens a form that emails Lamees (via FormSubmit) */
(() => {
  const EMAIL = 'lameeszafar1@gmail.com';
  const ENDPOINT = 'https://formsubmit.co/ajax/' + EMAIL;
  const triggers = document.querySelectorAll('[data-contact]');
  if (!triggers.length) return;

  const wrap = document.createElement('div');
  wrap.className = 'contact-drawer';
  wrap.setAttribute('aria-hidden', 'true');
  wrap.innerHTML = `
    <div class="cd-backdrop" data-close></div>
    <aside class="cd-panel" role="dialog" aria-modal="true" aria-labelledby="cd-title">
      <button class="cd-close" type="button" aria-label="Close" data-close>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
      </button>
      <p class="cd-eyebrow"><span class="cd-dot" aria-hidden="true"></span>Open to new roles &amp; projects</p>
      <h2 id="cd-title">Let’s make it simple.</h2>
      <p class="cd-lede">A full-time role, a product that needs untangling, or just a question. Send it over and I’ll reply within two days.</p>
      <form class="cd-form" novalidate>
        <label><span>Your name</span><input name="name" type="text" autocomplete="name" placeholder="Jane Appleseed" required></label>
        <label><span>Email</span><input name="email" type="email" autocomplete="email" placeholder="you@company.com" required></label>
        <label><span>What are we working on?</span><textarea name="message" rows="4" placeholder="A few lines about the role, project or timeline" required></textarea></label>
        <input type="text" name="_honey" class="cd-hp" tabindex="-1" autocomplete="off" aria-hidden="true">
        <div class="cd-actions">
          <button class="cd-send" type="submit">Send it over <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18v12H3z"/><path d="m3 7 9 6 9-6"/></svg></button>
          <p class="cd-status" aria-live="polite"></p>
        </div>
      </form>
      <div class="cd-done" hidden>
        <p class="cd-big">Got it, thank you!</p>
        <p class="cd-lede">Your message is in my inbox. I’ll get back to you soon.</p>
      </div>
      <p class="cd-alt">Prefer email? <a href="mailto:${EMAIL}">${EMAIL}</a></p>
    </aside>`;
  document.body.appendChild(wrap);

  const panel = wrap.querySelector('.cd-panel');
  const form = wrap.querySelector('.cd-form');
  const status = wrap.querySelector('.cd-status');
  const done = wrap.querySelector('.cd-done');
  const send = wrap.querySelector('.cd-send');
  let opener = null;

  const open = e => {
    e.preventDefault();
    opener = e.currentTarget;
    wrap.classList.add('open'); wrap.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add('cd-lock');
    setTimeout(() => form.querySelector('input').focus(), 350);
  };
  const close = () => {
    wrap.classList.remove('open'); wrap.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('cd-lock');
    if (opener) opener.focus();
  };
  triggers.forEach(t => t.addEventListener('click', open));
  wrap.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', close));
  document.addEventListener('keydown', e => {
    if (!wrap.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') { // keep focus inside the panel
      const f = [...panel.querySelectorAll('button, input:not(.cd-hp), textarea, a')].filter(x => x.offsetParent);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    if (d._honey) return;
    if (!d.name.trim() || !/^\S+@\S+\.\S+$/.test(d.email) || !d.message.trim()) {
      status.textContent = 'Please add your name, a valid email and a short message.';
      status.className = 'cd-status err'; return;
    }
    send.disabled = true; status.className = 'cd-status'; status.textContent = 'Sending…';
    try {
      const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 20000);
      const r = await fetch(ENDPOINT, {
        method: 'POST', signal: ctl.signal,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name: d.name, email: d.email, message: d.message, _replyto: d.email, _subject: 'Portfolio: new message from ' + d.name, _template: 'table', _captcha: 'false' })
      });
      clearTimeout(tm);
      const j = await r.json().catch(() => ({}));
      if (!r.ok || j.success === 'false' || j.success === false) throw new Error(j.message || 'failed');
      form.hidden = true; done.hidden = false; status.textContent = '';
    } catch (_) {
      status.className = 'cd-status err';
      status.innerHTML = 'That didn’t go through. <a href="mailto:' + EMAIL + '?subject=' + encodeURIComponent('Hello from your portfolio') + '&body=' + encodeURIComponent(d.message + '\n\n' + d.name) + '">Email me directly</a> instead.';
    } finally { send.disabled = false; }
  });
})();
