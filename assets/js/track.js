// Anonymous event counts. No cookies, no visitor ids, nothing a visitor types.
// No analytics service is connected, so nothing is sent anywhere yet. When one is added (Umami, Plausible or Vercel Web Analytics), its
// own script tag is all it takes: send() already hands events to it. To watch events, open the site with ?events and look at the console.
const quiet = navigator.globalPrivacyControl || navigator.doNotTrack === '1', show = new URLSearchParams(location.search).has('events');
const send = (name, props = {}) => {
  if (show) console.info('event:', name, JSON.stringify(props));
  if (quiet) return;
  try {
    if (window.umami?.track) window.umami.track(name, props);
    else if (window.plausible) window.plausible(name, { props });
    else if (window.va) window.va('event', { name, data: props });
  } catch { /* counting must never break the page */ }
};

// other scripts report with: document.dispatchEvent(new CustomEvent('track', { detail: ['name', { … }] }))
document.addEventListener('track', (e) => send(...e.detail));

const SOCIAL = { 'github.com': 'GitHub', 'www.instagram.com': 'Instagram', 'www.linkedin.com': 'LinkedIn' };
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href]');
  if (!a) return;
  if (a.matches('.hero a[href="#work"]')) send('Hero work CTA clicked');
  else if (a.matches('.hero a[href="#contact"]')) send('Hero contact CTA clicked');
  else if (a.matches('.sv-card a')) send('Service related work clicked');
  else if (a.matches('a[download$="Resume.pdf"]')) send('Résumé downloaded');
  else if (a.protocol === 'mailto:') send('Email clicked');
  else if (a.matches('.contact__lines a, .r-prof a, .nav .gh') && SOCIAL[a.hostname]) send('Social profile clicked', { network: SOCIAL[a.hostname] });
}, true);

const page = /^\/work\/(video\/)?([a-z0-9-]+)\/?$/.exec(location.pathname);
if (page) send(page[1] ? 'Video case study viewed' : 'Development case study viewed', { project: page[2] });

// one count per video and page view; the silent hover clips do not count
const played = new Set();
document.addEventListener('playing', (e) => {
  const v = e.target, name = v.getAttribute('aria-label');
  if (!name || v.matches('.vp-clip') || played.has(name)) return;
  played.add(name); send('Video played', { video: name });
}, true);

if (window.IntersectionObserver) {
  const io = new IntersectionObserver((n) => n.forEach((x) => { if (x.isIntersecting) { io.unobserve(x.target); send('Development project viewed', { project: x.target.querySelector('.pj-name').textContent }); } }), { threshold: 0.4 });
  document.querySelectorAll('#projects article').forEach((a) => { if (a.querySelector('.pj-name')) io.observe(a); });
}
