/* Music card: audio-only playback of a YouTube track via the IFrame API.
   The player is kept off-screen; the card's own controls drive it. */
(function () {
  const card = document.querySelector('.ff-song[data-song]');
  if (!card) return;
  const id = card.dataset.song;
  const $ = (s) => card.querySelector(s);
  const toggle = $('[data-toggle]'), bar = $('[data-bar]'), fill = bar.querySelector('span');
  const cur = $('[data-cur]'), left = $('[data-left]');
  const START = 6; // skip the intro: playback starts at 0:06
  let player, ready = false, wantPlay = false, timer;

  const fmt = (t) => { t = Math.max(0, Math.floor(t)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };

  function tick() {
    if (!ready) return;
    const d = Math.max(1, (player.getDuration() || 188) - START), t = Math.max(0, (player.getCurrentTime() || START) - START);
    fill.style.width = (t / d * 100) + '%';
    cur.textContent = fmt(t); left.textContent = '-' + fmt(d - t);
    bar.setAttribute('aria-valuenow', Math.round(t / d * 100));
  }
  function setPlaying(on) {
    card.classList.toggle('is-playing', on);
    toggle.setAttribute('aria-label', (on ? 'Pause' : 'Play') + ' Meri Yaad Mein Tum Na Aansoo Bahana by Talat Mahmood');
    clearInterval(timer); if (on) timer = setInterval(tick, 250);
  }

  function load() {
    if (window.YT && window.YT.Player) return create();
    if (document.getElementById('yt-api')) return;
    const s = document.createElement('script'); s.id = 'yt-api'; s.src = 'https://www.youtube.com/iframe_api';
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () { prev && prev(); create(); };
    document.head.appendChild(s);
  }
  function create() {
    if (player) return;
    player = new YT.Player('ff-yt', {
      width: 200, height: 200, videoId: id,
      playerVars: { start: START, controls: 0, disablekb: 1, playsinline: 1, rel: 0, modestbranding: 1 },
      events: {
        onReady: () => { ready = true; player.cueVideoById({ videoId: id, startSeconds: START }); tick(); if (wantPlay) player.playVideo(); },
        onStateChange: (e) => {
          const S = YT.PlayerState;
          if (e.data === S.PLAYING) setPlaying(true);
          else if (e.data === S.PAUSED || e.data === S.ENDED) { setPlaying(false); tick(); }
          if (e.data === S.ENDED) { player.seekTo(START, true); player.pauseVideo(); tick(); }
          card.classList.toggle('is-loading', e.data === S.BUFFERING);
        },
        onError: () => { card.classList.add('is-error'); window.open('https://www.youtube.com/watch?v=' + id, '_blank', 'noopener'); }
      }
    });
  }

  // warm up when the card comes near the viewport
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { load(); io.disconnect(); } }, { rootMargin: '300px' });
    io.observe(card);
  } else load();

  function play() { wantPlay = true; card.classList.add('is-loading'); if (ready) player.playVideo(); else load(); }
  function pause() { wantPlay = false; if (ready) player.pauseVideo(); }
  const playing = () => card.classList.contains('is-playing');

  toggle.addEventListener('click', (e) => { e.stopPropagation(); playing() ? pause() : play(); });
  card.addEventListener('click', (e) => { if (e.target.closest('button, [data-bar]')) return; playing() ? pause() : play(); });
  const skip = (s) => { if (!ready) return; player.seekTo(Math.max(START, player.getCurrentTime() + s), true); tick(); };
  $('[data-back]').addEventListener('click', (e) => { e.stopPropagation(); skip(-10); });
  $('[data-fwd]').addEventListener('click', (e) => { e.stopPropagation(); skip(10); });
  bar.addEventListener('click', (e) => {
    e.stopPropagation(); if (!ready) return;
    const r = bar.getBoundingClientRect(), d = player.getDuration();
    player.seekTo(START + Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * (d - START), true); tick();
  });
  bar.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); skip(5); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); skip(-5); }
  });
})();
