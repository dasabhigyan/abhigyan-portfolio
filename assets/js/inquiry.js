// The project inquiry: a four-step drawer, downloaded the first time someone reaches for "Start a Project". It posts to api/inquiry.mjs.
// The same lists are checked on the server: change both.
const SERVICES = ['Web Development', 'Video Editing & Content Creation', 'AI Development & Automation', 'Creative Collaboration', 'Something Else'];
const BUDGETS = ['Under ₹5,000', '₹5,000–₹10,000', '₹10,000–₹25,000', '₹25,000–₹50,000', '₹50,000+', "Let's Discuss"];
const TIMELINES = ['As soon as possible', 'Within 1 week', 'Within 2–4 weeks', 'Within 1–3 months', 'Flexible'];
const HEADS = ['What are you looking for?', 'Tell me about your project.', 'Let’s get to know you.', 'Ready to make something?'];
const STEP_OF = { service: 0, description: 1, budget: 1, timeline: 1, name: 2, email: 2, company: 2 };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, EASE = 'cubic-bezier(.16,1,.3,1)';
const track = (...detail) => document.dispatchEvent(new CustomEvent('track', { detail }));
const two = (n) => String(n).padStart(2, '0'), html = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const isEmail = (s) => /^[^\s@<>(),;:"\\[\]]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,}$/i.test(s);

const err = (id) => `<p class="iq-err" id="iq-${id}-e" hidden></p>`;
const label = (id, t, opt) => `<label for="iq-${id}">${t}${opt ? ' <small>Optional</small>' : ''}</label>`;
const select = (id, t, list) => `<div class="iq-f">${label(id, t, true)}<select id="iq-${id}" name="${id}"><option value="">Choose one</option>${list.map((o) => `<option>${o}</option>`).join('')}</select></div>`;
const input = (id, t, attrs, opt) => `<div class="iq-f">${label(id, t, opt)}<input id="iq-${id}" name="${id}" ${attrs}${opt ? '' : ' required'}>${err(id)}</div>`;

let d, form, steps, opener, mail, step = 0, opened = 0, at = 0, busy = false, sent = false, start = '', closing = false;
const $ = (s) => d.querySelector(s);
const data = () => { const o = Object.fromEntries(new FormData(form)); for (const k in o) o[k] = o[k].trim(); return o; };
const typed = () => { const { website, ...o } = data(); return JSON.stringify(o); };
const dirty = () => !sent && typed() !== start;

function build() {
  d = document.createElement('dialog');
  d.className = 'iq'; d.setAttribute('aria-labelledby', 'iq-h0'); d.setAttribute('data-lenis-prevent', '');
  d.innerHTML = `<div class="iq-in">
  <header class="iq-top"><p class="iq-n"><span class="iq-sr">Step </span><b>01</b> / 04</p><button type="button" class="iq-x" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button><div class="iq-bar" aria-hidden="true"><i></i></div></header>
  <form novalidate>
    <div class="iq-body">
      <section><h2 id="iq-h0" tabindex="-1">${HEADS[0]}</h2>
        <fieldset aria-describedby="iq-service-e"><legend class="iq-sr">Service</legend>${SERVICES.map((s, i) => `<label class="iq-o"><input type="radio" name="service" value="${html(s)}" required><span class="iq-no" aria-hidden="true">${two(i + 1)}</span><span>${html(s)}</span><i aria-hidden="true"></i></label>`).join('')}</fieldset>${err('service')}</section>
      <section hidden><h2 id="iq-h1" tabindex="-1">${HEADS[1]}</h2>
        <div class="iq-f">${label('description', 'What would you like to make?')}<textarea id="iq-description" name="description" rows="5" maxlength="3000" required placeholder="The idea, who it is for, and any links that help"></textarea>${err('description')}</div>
        <div class="iq-two">${select('budget', 'Estimated budget', BUDGETS)}${select('timeline', 'Expected timeline', TIMELINES)}</div></section>
      <section hidden><h2 id="iq-h2" tabindex="-1">${HEADS[2]}</h2>
        ${input('name', 'Full name', 'autocomplete="name" maxlength="100"')}${input('email', 'Email address', 'type="email" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" maxlength="254"')}${input('company', 'Company or brand', 'autocomplete="organization" maxlength="120"', true)}
        <div class="iq-hp" aria-hidden="true"><label>Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label></div></section>
      <section hidden><h2 id="iq-h3" tabindex="-1">${HEADS[3]}</h2><dl class="iq-sum"></dl><p class="iq-note">This reaches me by email. Nothing is stored on this website.</p><p class="iq-fail" role="alert" hidden></p></section>
      <section class="iq-done" hidden><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" pathLength="1"/><path d="m20 33 8.500 8.500L45 24" pathLength="1"/></svg><h2 id="iq-h4" tabindex="-1">Your idea is on its way.</h2><p>Thanks for reaching out. I’ve received your project inquiry and will get back to you as soon as possible.</p><button type="button" class="btn btn--main" data-home>Return to portfolio</button></section>
    </div>
    <footer class="iq-foot"><button type="button" class="btn" data-back-step hidden>Back</button><button type="submit" class="btn btn--main"><span>Next</span> <i aria-hidden="true">→</i></button></footer>
  </form>
  <div class="iq-ask" role="alertdialog" aria-labelledby="iq-ask-h" aria-describedby="iq-ask-p" hidden><div><h3 id="iq-ask-h">Leave without sending?</h3><p id="iq-ask-p">What you have written will be cleared.</p><button type="button" class="btn btn--main" data-keep>Keep editing</button><button type="button" class="btn" data-drop>Discard</button></div></div>
  </div>`;
  // the drawer sits above the page's grain, so it gets its own copy of it
  d.style.setProperty('--grain', getComputedStyle(document.getElementById('grain')).backgroundImage);
  document.body.append(d);
  form = $('form'); steps = [...d.querySelectorAll('section')];

  form.addEventListener('submit', (e) => { e.preventDefault(); if (!check(step)) return; if (step < 3) { track('Inquiry step completed', { step: step + 1 }); go(step + 1); } else send(); });
  form.addEventListener('input', (e) => mark(e.target.name, ''));
  $('[data-back-step]').onclick = () => go(step - 1);
  $('.iq-x').onclick = leave;
  $('[data-home]').onclick = () => { shut(); document.querySelector('.foot a[href="#top"]')?.click(); };
  $('[data-keep]').onclick = () => ask(false);
  $('[data-drop]').onclick = () => { ask(false, true); reset(); shut(); };
  $('.iq-sum').addEventListener('click', (e) => { const b = e.target.closest('[data-edit]'); if (b) go(+b.dataset.edit); });
  // Escape: handled here so it can ask first. "cancel" is the same request from a phone's back gesture.
  d.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); leave(); }
    const box = $('.iq-ask');
    if (e.key === 'Tab' && !box.hidden) { e.preventDefault(); const [a, b] = box.querySelectorAll('button'); (document.activeElement === a ? b : a).focus(); }
  });
  d.addEventListener('cancel', (e) => { if (e.target === d) { e.preventDefault(); leave(); } });
  d.addEventListener('mousedown', (e) => { if (e.target === d) { e.preventDefault(); leave(); } });
  d.addEventListener('close', () => { document.documentElement.classList.remove('iq-open', 'iq-bar-w'); d.classList.remove('iq-kb', 'iq-low'); d.style.removeProperty('--vh'); d.style.removeProperty('--vy'); removeEventListener('beforeunload', warn); if (sent) reset(); opener.focus({ preventScroll: true }); });
}

const warn = (e) => { if (dirty()) e.preventDefault(); };
function reset() { form.reset(); sent = false; at = 0; Object.keys(STEP_OF).forEach((k) => mark(k, '')); fail(''); go(0, true); start = typed(); }

// ----- the phone's keyboard covers the page without resizing it: fit the drawer to what is left, and keep the field in view
const vv = window.visualViewport;
function fit() {
  if (!d?.open || (vv.scale > 1.01 && !d.classList.contains('iq-kb'))) return;
  const on = vv.scale <= 1.01 && innerHeight - vv.height > 120, low = on && vv.height < 340;
  const was = d.style.getPropertyValue('--vh');
  d.classList.toggle('iq-kb', on); d.classList.toggle('iq-low', low);
  if (!on) { d.style.removeProperty('--vh'); d.style.removeProperty('--vy'); return; }
  d.style.setProperty('--vh', `${vv.height}px`); d.style.setProperty('--vy', `${vv.offsetTop}px`);
  if (was !== `${vv.height}px` && document.activeElement?.matches('.iq input,.iq textarea')) document.activeElement.scrollIntoView({ block: 'center' });
}
vv?.addEventListener('resize', fit); vv?.addEventListener('scroll', fit);
// ----- validation
function mark(name, text) {
  const p = name && $(`#iq-${name}-e`);
  if (!p) return;
  p.textContent = text; p.hidden = !text;
  form.querySelectorAll(`[name="${name}"]`).forEach((f) => { if (text) { f.setAttribute('aria-invalid', 'true'); f.setAttribute('aria-describedby', p.id); } else { f.removeAttribute('aria-invalid'); f.removeAttribute('aria-describedby'); } });
}
function check(n) {
  const v = data(), bad = [];
  const want = (k, ok, text) => { if (STEP_OF[k] !== n && n !== 3) return; mark(k, ok ? '' : text); if (!ok) bad.push(k); };
  want('service', v.service, 'Please choose one to continue.');
  want('description', v.description.length >= 10, v.description ? 'A few more words, please.' : 'Please tell me a little about your project.');
  want('name', v.name, 'Please add your name.');
  want('email', isEmail(v.email), v.email ? 'This email does not look right. Example: name@mail.com' : 'Please add your email, so I can reply.');
  if (!bad.length) return true;
  if (STEP_OF[bad[0]] !== step) go(STEP_OF[bad[0]], true);
  form.querySelector(`[name="${bad[0]}"]`).focus(); $(`#iq-${bad[0]}-e`).scrollIntoView({ block: 'nearest' });
  return false;
}

// ----- steps
function go(n, still) {
  const from = step, done = n === 4;
  step = n;
  steps.forEach((s, i) => { s.hidden = i !== n; });
  if (n === 3) summary();
  fail('');
  d.setAttribute('aria-labelledby', `iq-h${n}`);
  $('.iq-n').style.visibility = done ? 'hidden' : ''; if (!done) $('.iq-n b').textContent = two(n + 1);
  $('.iq-bar i').style.transform = `scaleX(${Math.min(n + 1, 4) / 4})`;
  $('.iq-foot').hidden = done; $('[data-back-step]').hidden = !n;
  const b = $('[type=submit]'); b.firstElementChild.textContent = n === 3 ? 'Send Inquiry' : 'Next'; b.lastElementChild.textContent = n === 3 ? '↗' : '→';
  $('.iq-body').scrollTop = 0;
  if (still) return;
  if (!calm) steps[n].animate([{ opacity: 0, transform: `translateX(${n < from ? -28 : 28}px)` }, { opacity: 1, transform: 'none' }], { duration: 420, easing: EASE });
  steps[n].querySelector('h2').focus({ preventScroll: true });
}
function summary() {
  const v = data(), box = $('.iq-sum');
  box.textContent = '';
  for (const [k, t, s] of [['service', 'Service', 0], ['description', 'Project', 1], ['budget', 'Budget', 1], ['timeline', 'Timeline', 1], ['name', 'Name', 2], ['email', 'Email', 2], ['company', 'Company or brand', 2]]) {
    const row = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
    dt.textContent = t; dd.textContent = v[k] || 'Not given'; if (!v[k]) dd.className = 'none'; row.append(dt, dd);
    if (k === 'service' || k === 'description' || k === 'name') { const b = document.createElement('button'); b.type = 'button'; b.dataset.edit = s; b.textContent = 'Edit'; b.setAttribute('aria-label', `Edit ${['service', 'project', 'your details'][s]}`); row.append(b); }
    box.append(row);
  }
}

// ----- sending
function fail(text) {
  const p = $('.iq-fail'); p.hidden = !text; p.textContent = text;
  if (!text) return;
  const v = data(), a = document.createElement('a');
  a.textContent = 'Email it to me instead';
  a.href = `${mail}?subject=${encodeURIComponent(`Project inquiry: ${v.service}`)}&body=${encodeURIComponent(`${v.description.slice(0, 1200)}\n\nBudget: ${v.budget || 'Not given'}\nTimeline: ${v.timeline || 'Not given'}\n\n${v.name}${v.company ? `, ${v.company}` : ''}`)}`;
  p.append(' ', a); p.scrollIntoView({ block: 'nearest' });
}
async function send() {
  if (busy) return;
  busy = true; at ||= Date.now(); fail('');
  const b = $('[type=submit]'); b.setAttribute('aria-disabled', 'true'); b.firstElementChild.textContent = 'Sending…'; d.classList.add('busy');
  let code = 'network', bad;
  try {
    const r = await fetch('/api/inquiry', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...data(), at, elapsed: Date.now() - opened }), signal: AbortSignal.timeout(20000) });
    const j = await r.json().catch(() => ({}));
    code = r.ok && j.ok === true ? '' : j.code || 'server'; bad = j.fields;
  } catch { /* offline or too slow */ }
  busy = false; d.classList.remove('busy'); b.removeAttribute('aria-disabled'); b.firstElementChild.textContent = 'Send Inquiry';
  if (!code) { sent = true; track('Inquiry submitted'); ask(false, true); go(4); return; }
  track('Inquiry failed', { reason: code });
  if (code === 'invalid' && bad?.length) { go(STEP_OF[bad[0]], true); bad.forEach((k) => mark(k, 'Please check this.')); form.querySelector(`[name="${bad[0]}"]`).focus(); return; }
  fail(code === 'rate' ? 'That was a lot of inquiries in a short time. Please try again in ten minutes.' : code === 'network' ? 'It could not be sent. Please check your connection and try again. Everything you wrote is still here.' : 'It could not be sent just now. Everything you wrote is still here, so you can try again.');
}

// ----- opening and closing
function ask(on, still) { const box = $('.iq-ask'); if (box.hidden === !on) return; box.hidden = !on; if (on) { ask.from = document.activeElement; $('[data-keep]').focus(); } else if (!still) ask.from?.focus(); }
function leave() {
  if (busy) return;
  if (!$('.iq-ask').hidden) return ask(false);
  if (dirty()) return ask(true);
  shut();
}
const side = () => (innerWidth < 700 ? 'translateY(100%)' : 'translateX(-100%)');
async function shut() {
  if (closing) return;
  closing = true; d.classList.add('out');
  if (!calm) await $('.iq-in').animate([{ transform: 'none' }, { transform: side() }], { duration: 280, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' }).finished;
  d.close(); d.classList.remove('out'); $('.iq-in').getAnimations().forEach((a) => a.cancel()); closing = false;
}
let css;
export async function open(o) {
  css ||= new Promise((ok, no) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = o.css; l.onload = ok; l.onerror = () => { l.remove(); css = null; no(new Error('style')); }; document.head.append(l); });
  await css;
  opener = o.from; mail = o.mail;
  if (!d) { build(); if (o.note) $('textarea').value = o.note; start = typed(); go(0, true); }
  if (d.open) return;
  opened = Date.now();
  const bar = innerWidth > document.documentElement.clientWidth; // keeps the scrollbar's room, so the page behind does not shift
  document.documentElement.classList.add('iq-open'); document.documentElement.classList.toggle('iq-bar-w', bar); addEventListener('beforeunload', warn);
  d.showModal(); steps[step].querySelector('h2').focus({ preventScroll: true });
  if (!calm) $('.iq-in').animate([{ transform: side() }, { transform: 'none' }], { duration: 520, easing: EASE });
  track('Inquiry opened');
}
