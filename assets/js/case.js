// Case study pages: back links that keep the reader's place, the screenshot strip and the full-screen viewer
document.querySelectorAll('[data-back]').forEach((a) => a.addEventListener('click', (e) => {
  // came from the homepage in this tab: go back, so the browser restores the exact scroll position
  const r = document.referrer && new URL(document.referrer);
  if (r && r.origin === location.origin && r.pathname === '/' && history.length > 1 && !(e.ctrlKey || e.metaKey || e.shiftKey)) { e.preventDefault(); history.back(); }
}));

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('[data-gallery]').forEach((g) => {
  const strip = g.querySelector('.ga-strip'), shots = [...strip.querySelectorAll('button')], go = [...g.querySelectorAll('[data-go]')];
  const ends = () => { go[0].disabled = strip.scrollLeft < 4; go[1].disabled = strip.scrollLeft + strip.clientWidth > strip.scrollWidth - 4; };
  go.forEach((b) => b.addEventListener('click', () => strip.scrollBy({ left: b.dataset.go * strip.clientWidth * 0.7, behavior: calm ? 'auto' : 'smooth' })));
  strip.addEventListener('scroll', ends, { passive: true });
  addEventListener('resize', ends);
  ends();

  const d = g.querySelector('dialog'), img = d.querySelector('img'), cap = d.querySelector('p');
  let i = 0, x0 = null;
  const show = (n) => {
    i = (n + shots.length) % shots.length;
    const s = shots[i];
    img.width = s.dataset.w; img.height = s.dataset.h; img.alt = s.querySelector('img').alt; img.src = s.dataset.full;
    cap.textContent = `${s.nextElementSibling.textContent} (${i + 1} of ${shots.length})`;
    if (!calm) img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, easing: 'ease-out' });
  };
  shots.forEach((s, n) => s.addEventListener('click', () => { show(n); d.showModal(); document.documentElement.style.overflow = 'hidden'; }));
  d.addEventListener('close', () => { document.documentElement.style.overflow = ''; shots[i].focus(); });
  d.addEventListener('click', (e) => {
    const b = e.target.closest('[data-lb]');
    if (b && +b.dataset.lb) show(i + +b.dataset.lb);
    else if (b || e.target === d) d.close();
  });
  d.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') show(i + 1); if (e.key === 'ArrowLeft') show(i - 1); });
  d.addEventListener('touchstart', (e) => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  d.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const m = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(m) > 45) show(i + (m < 0 ? 1 : -1));
  });
});
