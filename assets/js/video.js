// Video player, hover previews and filters. Used by the homepage and the video case studies.
// Nothing is downloaded until someone hovers (a small silent clip) or presses play (the video itself).
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, mouse = matchMedia('(hover:hover) and (pointer:fine)').matches;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I = {
  play: svg('<path d="M8 5.200v13.600L19 12Z"/>'), pause: svg('<path d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z"/>'),
  on: svg('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z"/><path class="s" d="M15 9a4.200 4.200 0 0 1 0 6M17.500 6.500a7.800 7.800 0 0 1 0 11"/>'), off: svg('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z"/><path class="s" d="m15.500 9.500 5 5m0-5-5 5"/>'),
  full: svg('<path class="s" d="M4.500 9V4.500H9M15 4.500h4.500V9M19.500 15v4.500H15M9 19.500H4.500V15"/>'), cc: svg('<rect class="s" x="3.500" y="5.500" width="17" height="13" rx="2"/><path class="s" d="M10.500 10.500a2 2 0 1 0 0 3M17 10.500a2 2 0 1 0 0 3"/>'),
};
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const sound = { level: 1, muted: false }; // remembered from one video to the next
let active = null;

function player(box) {
  const go = $('.vp-go', box), name = box.dataset.name;
  let v = null, ui = null, raf = 0, idle = 0, resume = 0, clip = null, wait = 0, seen = null;

  // ----- silent clip on hover
  const unhover = () => { clearTimeout(wait); if (!clip) return; const c = clip; clip = null; c.style.opacity = 0; setTimeout(() => { c.pause(); c.removeAttribute('src'); c.load(); c.remove(); }, 250); };
  if (box.dataset.preview && mouse && !calm) {
    box.addEventListener('pointerenter', () => {
      if (v || clip) return;
      wait = setTimeout(() => {
        const c = clip = document.createElement('video');
        Object.assign(c, { muted: true, loop: true, playsInline: true, className: 'vp-clip', src: box.dataset.preview });
        c.setAttribute('aria-hidden', 'true'); c.tabIndex = -1;
        c.onplaying = () => { if (clip === c) c.style.opacity = 1; };
        go.before(c); c.play().catch(() => {});
      }, 180);
    });
    box.addEventListener('pointerleave', unhover);
  }

  // ----- controls
  const draw = () => {
    if (!v) return;
    const d = v.duration || +box.dataset.seconds, t = v.currentTime;
    if (!ui.seek.matches(':active')) ui.seek.value = t;
    ui.seek.max = d; ui.seek.style.setProperty('--p', `${(ui.seek.value / d) * 100}%`);
    ui.seek.setAttribute('aria-valuetext', `${clock(t)} of ${clock(Math.round(d))}`);
    ui.time.textContent = `${clock(t)} / ${clock(Math.round(d))}`;
    cancelAnimationFrame(raf); if (!v.paused) raf = requestAnimationFrame(draw);
  };
  const wake = () => { box.classList.remove('idle'); clearTimeout(idle); if (v && !v.paused) idle = setTimeout(() => { if (!$(':focus-visible', box)) box.classList.add('idle'); }, 2200); };
  const label = (b, icon, text) => { b.innerHTML = icon; b.setAttribute('aria-label', text); b.title = text; };
  const loud = () => { v.volume = sound.level; v.muted = sound.muted; const q = sound.muted || !sound.level; label(ui.mute, q ? I.off : I.on, q ? 'Unmute (M)' : 'Mute (M)'); ui.vol.value = q ? 0 : sound.level; ui.vol.style.setProperty('--p', `${ui.vol.value * 100}%`); };
  const mute = () => { if (sound.muted || !sound.level) { sound.muted = false; sound.level ||= 1; } else sound.muted = true; loud(); };
  const toggle = () => { if (v.paused) play(); else v.pause(); };
  const seek = (t) => { v.currentTime = Math.min(Math.max(t, 0), (v.duration || 1) - 0.05); draw(); };
  const full = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (box.requestFullscreen) box.requestFullscreen().catch(() => {});
    else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); // iPhone
  };
  const play = () => {
    if (active && active !== close) active(); active = close;
    v.play().catch((e) => { if (e.name === 'NotAllowedError') { box.classList.remove('wait'); wake(); } });
  };

  // ----- back to the picture; frees the video but remembers the place
  function close(ended) {
    if (!v) return;
    resume = ended === true ? 0 : v.currentTime;
    if (active === close) active = null;
    const had = box.contains(document.activeElement);
    if (document.fullscreenElement === box) document.exitFullscreen();
    cancelAnimationFrame(raf); clearTimeout(idle); seen.disconnect();
    const o = v; v = null; o.pause(); o.removeAttribute('src'); $$('track', o).forEach((t) => t.remove()); o.load(); o.remove(); ui.bar.remove(); ui = null;
    box.classList.remove('on', 'wait', 'idle'); go.hidden = false; if (had) go.focus({ preventScroll: true });
  }
  const fail = () => {
    close(); const m = document.createElement('p'); m.className = 'vp-err'; m.setAttribute('role', 'alert');
    m.innerHTML = 'This video could not load. <a target="_blank" rel="noopener">Open it in a new tab</a>'; $('a', m).href = box.dataset.out || box.dataset.src; box.append(m);
  };

  function embed() {
    const [site, id] = box.dataset.embed.split(':'), f = document.createElement('iframe');
    f.src = site === 'youtube' ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0` : `https://player.vimeo.com/video/${encodeURIComponent(id)}?autoplay=1&dnt=1`;
    f.title = name; f.allow = 'autoplay; fullscreen; picture-in-picture'; f.allowFullscreen = true; f.className = 'vp-v';
    if (active) active();
    active = () => { f.remove(); go.hidden = false; box.classList.remove('on'); active = null; };
    go.hidden = true; box.classList.add('on'); box.append(f); f.focus();
  }

  function start(at) {
    unhover(); $('.vp-err', box)?.remove();
    if (box.dataset.embed) return embed();
    if (v) { if (at !== undefined) seek(at); return play(); }
    v = document.createElement('video'); v.className = 'vp-v'; v.playsInline = true; v.preload = 'auto'; v.setAttribute('aria-label', name);
    const bar = document.createElement('div'); bar.className = 'vp-bar'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', `${name} controls`);
    bar.innerHTML = `<input type="range" class="vp-seek" min="0" step="any" value="0" aria-label="Seek"><button type="button" data-c="play"></button><span class="vp-time"></span><button type="button" data-c="mute"></button><input type="range" class="vp-vol" min="0" max="1" step="0.05" aria-label="Volume"><button type="button" data-c="cc" hidden></button><button type="button" data-c="full"></button>`;
    ui = { bar, seek: $('.vp-seek', bar), time: $('.vp-time', bar), vol: $('.vp-vol', bar), play: $('[data-c=play]', bar), mute: $('[data-c=mute]', bar), cc: $('[data-c=cc]', bar), full: $('[data-c=full]', bar) };
    label(ui.play, I.pause, 'Pause (K)'); label(ui.full, I.full, 'Full screen (F)'); ui.seek.max = box.dataset.seconds;
    if (box.dataset.captions) {
      const t = document.createElement('track'); Object.assign(t, { kind: 'captions', src: box.dataset.captions, srclang: 'en', label: 'Captions', default: true }); v.append(t);
      ui.cc.hidden = false; label(ui.cc, I.cc, 'Captions (C)'); ui.cc.setAttribute('aria-pressed', 'true');
      ui.cc.onclick = () => { const k = v.textTracks[0], on = k.mode !== 'showing'; k.mode = on ? 'showing' : 'hidden'; ui.cc.setAttribute('aria-pressed', on); };
    }
    const me = v, mine = (f) => () => { if (v === me) f(); };
    v.onplaying = mine(() => { box.classList.remove('wait'); box.classList.add('on'); });
    v.onwaiting = mine(() => box.classList.add('wait'));
    v.onplay = mine(() => { label(ui.play, I.pause, 'Pause (K)'); draw(); wake(); });
    v.onpause = mine(() => { label(ui.play, I.play, 'Play (K)'); box.classList.remove('wait'); draw(); wake(); });
    v.ontimeupdate = v.onseeked = v.onloadedmetadata = mine(draw);
    v.onended = mine(() => close(true)); v.onerror = mine(fail);
    v.onclick = toggle; ui.play.onclick = toggle; ui.mute.onclick = mute; ui.full.onclick = full;
    ui.seek.oninput = () => seek(+ui.seek.value);
    ui.vol.oninput = () => { sound.level = +ui.vol.value; sound.muted = false; loud(); };
    box.append(v, bar); loud(); box.classList.add('wait'); go.hidden = true;
    const t = at ?? resume; if (t) v.addEventListener('loadedmetadata', mine(() => { v.currentTime = t; }), { once: true });
    v.src = box.dataset.src; play(); ui.play.focus({ preventScroll: true });
    // leaves the screen: pause
    seen = new IntersectionObserver((n) => { if (v && !n[n.length - 1].isIntersecting && document.fullscreenElement !== box) v.pause(); }, { threshold: 0.15 }); seen.observe(box);
  }

  go.addEventListener('click', () => start());
  box.addEventListener('pointermove', wake); box.addEventListener('focusin', wake);
  box.addEventListener('keydown', (e) => {
    if (!v || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase(), b = e.target.tagName === 'BUTTON';
    const f = { k: toggle, m: mute, f: full, c: () => ui.cc.hidden || ui.cc.click(), ' ': b ? null : toggle, home: () => seek(0), end: () => seek(v.duration), arrowleft: () => seek(v.currentTime - 5), arrowright: () => seek(v.currentTime + 5) }[k];
    if (!f || (e.target === ui.vol && /arrow|home|end/.test(k))) return;
    e.preventDefault(); wake(); f();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && v) v.pause(); });
  box.startAt = start;
}
$$('[data-vp]').forEach(player);

// "See it in the work": play from that moment
$$('[data-at]').forEach((b) => b.addEventListener('click', () => {
  const [slug, at] = b.dataset.at.split('@'), box = $(`[data-vp="${slug}"]`), r = box.getBoundingClientRect();
  if (r.top < 0 || r.bottom > innerHeight) box.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
  const begin = () => box.startAt(+at);
  // wait until the player is on screen, or it would pause itself straight away
  const o = new IntersectionObserver((n) => { if (n[n.length - 1].isIntersecting) { o.disconnect(); begin(); } }, { threshold: 0.3 }); o.observe(box);
}));

// Filters (present only with enough videos): cards fade, then glide to their new places
const grid = $('.vd-grid'), keys = $$('.vd-filter button'); let turn = 0;
keys.forEach((x) => x.addEventListener('click', () => {
  const f = x.dataset.f, my = ++turn, all = [...grid.children], fits = (c) => !f || c.dataset.cat.split(' ').includes(f);
  keys.forEach((y) => y.setAttribute('aria-pressed', y === x));
  if (active) active();
  grid.style.minHeight = `${grid.offsetHeight}px`; // nothing below jumps
  const at = all.map((c) => (c.hidden ? null : c.getBoundingClientRect()));
  if (!calm) all.forEach((c) => { if (!c.hidden && !fits(c)) c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }); });
  setTimeout(() => {
    if (my !== turn) return;
    all.forEach((c) => { c.getAnimations().forEach((n) => n.cancel()); c.hidden = !fits(c); });
    if (!calm) all.forEach((c, i) => {
      if (c.hidden) return; const n = c.getBoundingClientRect(), o = at[i];
      c.animate(o ? [{ transform: `translate(${o.left - n.left}px,${o.top - n.top}px)` }, { transform: 'none' }] : [{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'cubic-bezier(.16,1,.3,1)' });
    });
  }, calm ? 0 : 170);
}));

// Cards rise in like the rest of the homepage
if (!calm) $$('.vd-grid,.vd-reel,.vd-tech').forEach((g) => {
  const kids = g.matches('.vd-grid') ? [...g.children] : [g], top = g.getBoundingClientRect().top;
  if (top < innerHeight) return; // already on screen
  kids.forEach((k) => { k.style.opacity = 0; });
  const o = new IntersectionObserver((n) => {
    if (!n[n.length - 1].isIntersecting) return; o.disconnect();
    kids.forEach((k, i) => { k.style.opacity = ''; k.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: i * 100, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }); });
  }, { rootMargin: '0px 0px -12% 0px' }); o.observe(g);
});
