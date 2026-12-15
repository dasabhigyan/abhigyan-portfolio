// The résumé viewer, downloaded the first time someone chooses "View Résumé". Without this file the same link opens the PDF in a new tab.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const track = (...detail) => document.dispatchEvent(new CustomEvent('track', { detail }));
// phones say they support PDFs but show nothing, or one page that cannot be zoomed, inside a page
const inside = () => navigator.pdfViewerEnabled === true && matchMedia('(hover: hover) and (pointer: fine)').matches;
const attr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

let d, opener, css, closing = false;
function build(o) {
  d = document.createElement('dialog');
  d.className = 'rv'; d.setAttribute('aria-labelledby', 'rv-h'); d.setAttribute('data-lenis-prevent', '');
  d.innerHTML = `<header class="rv-top"><h2 id="rv-h" tabindex="-1">Résumé</h2><a class="btn" href="${attr(o.pdf)}" download="${attr(o.name)}" aria-label="Download Résumé (PDF)">Download <i aria-hidden="true">↓</i></a><button type="button" class="rv-x" aria-label="Close résumé"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></header>
  ${inside() ? `<iframe src="${attr(o.pdf)}#toolbar=0&amp;navpanes=0&amp;view=FitH" title="Résumé of Abhigyan Das (PDF)"></iframe>`
    : `<div class="rv-pic" tabindex="0" role="region" aria-label="Résumé page"><p><a href="${attr(o.pdf)}" target="_blank" rel="noopener">Open the PDF ↗</a> to zoom, select text and use its links.</p><a href="${attr(o.pdf)}" target="_blank" rel="noopener"><img src="${attr(o.picture)}" width="1588" height="2246" alt="Résumé of Abhigyan Das, one page. Open the PDF to read it as text."></a></div>`}`;
  document.body.append(d);
  d.querySelector('.rv-x').onclick = shut;
  d.addEventListener('cancel', (e) => { e.preventDefault(); shut(); });
  d.addEventListener('close', () => { document.documentElement.classList.remove('rv-open', 'rv-bar'); opener.focus({ preventScroll: true }); });
}
async function shut() {
  if (closing) return;
  closing = true;
  if (!calm) await d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }).finished;
  d.close(); d.getAnimations().forEach((a) => a.cancel()); closing = false;
}
export async function open(o) {
  css ||= new Promise((ok, no) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = o.css; l.onload = ok; l.onerror = () => { l.remove(); css = null; no(new Error('style')); }; document.head.append(l); });
  await css;
  opener = o.from;
  if (!d) build(o);
  if (d.open) return;
  const bar = innerWidth > document.documentElement.clientWidth; // keeps the scrollbar's room, so the page behind does not shift
  document.documentElement.classList.add('rv-open'); document.documentElement.classList.toggle('rv-bar', bar);
  d.showModal(); d.querySelector('h2').focus({ preventScroll: true });
  if (!calm) d.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
  track('Résumé viewed');
}
