// Turns data/projects.mjs and data/videos.mjs into pages. Run after every change to the data:  node tools/build-projects.mjs
// Writes: the projects, videos, résumé buttons and profile links of index.html (between their markers), work/<slug>/, work/video/<slug>/, sitemap.xml
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { buildVideos } from './videos.mjs';
import { resume } from '../data/resume.mjs';
import { profiles, shown } from '../data/profiles.mjs';

// Both arguments are only for testing with made-up data: node build-projects.mjs <data file> <site folder>
const root = resolve(process.argv[3] || resolve(import.meta.dirname, '..'));
const { projects } = await import(pathToFileURL(resolve(process.argv[2] || resolve(root, 'data/projects.mjs'))).href);
const videoData = await import(pathToFileURL(resolve(root, 'data/videos.mjs')).href);

const SITE = 'https://techabhigyan.vercel.app';
const FILTERS_FROM = 4; // category filters appear once there are this many projects
const ORDER = ['Web Development', 'AI & ML', 'Full Stack', 'Tools & Automation', 'Experiments'];
const STATUS = ['Live', 'In Development', 'Beta', 'Completed', 'Experimental'];

const read = (f) => readFileSync(resolve(root, f), 'utf8');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const each = (list, fn) => (list || []).map(fn).join('');
const hash = (f) => createHash('sha256').update(read(f)).digest('hex').slice(0, 8);
const two = (n) => String(n).padStart(2, '0');
const key = (s) => s.toLowerCase().replace(/[^a-z]+/g, '-');
const ARROW = '<i aria-hidden="true">↗</i>';
const out = 'target="_blank" rel="noopener"';

// ---------- checks, so a mistake in the data stops here and not on the live site
const seen = new Set();
for (const p of projects) {
  if (!/^[a-z0-9-]+$/.test(p.slug) || seen.has(p.slug)) throw new Error(`Bad or repeated slug: ${p.slug}`);
  seen.add(p.slug);
  if (!STATUS.includes(p.status)) throw new Error(`${p.slug}: unknown status ${p.status}`);
  for (const c of p.categories) if (!ORDER.includes(c)) throw new Error(`${p.slug}: unknown category ${c}`);
  for (const u of [p.liveUrl, p.githubUrl, p.docsUrl]) if (u && !u.startsWith('https://')) throw new Error(`${p.slug}: links must start with https://`);
  if (p.repository === 'Private' && p.githubUrl) throw new Error(`${p.slug}: a private repository must not be linked`);
  for (const s of [p.cover, ...(p.screenshots || [])]) if (s) for (const f of [s.file, s.file + '-sm'])
    if (!existsSync(resolve(root, `assets/projects/${p.slug}/${f}.webp`))) throw new Error(`${p.slug}: missing image ${f}.webp`);
}

// ---------- components
const ProjectStatus = (p) => `<span class="pj-st" data-st="${key(p.status)}">${esc(p.status)}</span>`;
const TechStack = (list) => `<ul class="pj-tech" aria-label="Technologies">${each(list, (t) => `<li>${esc(t)}</li>`)}</ul>`;
const picture = (p, s, sizes, base, eager) => {
  const f = `${base}assets/projects/${p.slug}/${s.file}`;
  return `<img src="${f}-sm.webp" srcset="${f}-sm.webp ${s.width / 2}w, ${f}.webp ${s.width}w" sizes="${sizes}" width="${s.width}" height="${s.height}" alt="${esc(s.alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
};
const frame = (p, inner) => `<span class="pj-bar" aria-hidden="true"><i></i><i></i><i></i>${p.liveUrl ? `<b>${esc(new URL(p.liveUrl).host)}</b>` : ''}</span>${inner}`;
const repoNote = (p) => (p.repository === 'Private' ? '<span class="pj-priv">Private Repository</span>' : '');
const external = (p, cls, main) => (p.liveUrl ? `<a class="${main || cls}" href="${esc(p.liveUrl)}" ${out} aria-label="Live demo of ${esc(p.name)} (new tab)">Live Demo ${ARROW}</a>` : '')
  + (p.githubUrl ? `<a class="${cls}" href="${esc(p.githubUrl)}" ${out} aria-label="${esc(p.name)} on GitHub (new tab)">GitHub ${ARROW}</a>` : '') + repoNote(p);
const meta = (p, n) => `<p class="pj-meta"><span class="w-no" aria-hidden="true">${two(n)}</span><span>${esc(p.categories[0])}</span>${p.year ? `<span>${p.year}</span>` : ''}${ProjectStatus(p)}</p>`;
const shot = (p, sizes) => (p.cover ? `<a class="pj-shot" href="work/${p.slug}/" tabindex="-1" aria-hidden="true">${frame(p, picture(p, p.cover, sizes, '', false))}</a>` : '');

const FeaturedProject = (p, n) => `
  <article class="pj-feat">
    ${shot(p, '(max-width:899px) 88vw, 54vw')}
    <div class="pj-info">
      ${meta(p, n)}
      <h3 class="pj-name">${esc(p.name)}</h3>
      <p class="pj-sum">${esc(p.summary)}</p>
      ${p.highlights ? `<ul class="pj-high">${each(p.highlights, (h) => `<li>${esc(h)}</li>`)}</ul>` : ''}
      ${TechStack(p.stack)}
      <div class="pj-act"><a class="btn btn--main" href="work/${p.slug}/" aria-label="Explore the ${esc(p.name)} case study">Explore Case Study <i aria-hidden="true">→</i></a>${external(p, 'btn')}</div>
    </div>
  </article>`;

const ProjectCard = (p, n) => `
    <article class="pj-card" data-cat="${p.categories.map(key).join(' ')}">
      ${shot(p, '(max-width:699px) 88vw, 42vw')}
      ${meta(p, n)}
      <h3 class="pj-name">${esc(p.name)}</h3>
      <p class="pj-sum">${esc(p.summary)}</p>
      ${TechStack(p.stack)}
      <div class="pj-act"><a class="btn" href="work/${p.slug}/" aria-label="Explore the ${esc(p.name)} project">Explore Project <i aria-hidden="true">→</i></a>${external(p, 'sv-link')}</div>
    </article>`;

const ProjectFilters = () => {
  const cats = ORDER.filter((c) => projects.some((p) => p.categories.includes(c)));
  if (projects.length < FILTERS_FROM || cats.length < 2) return '';
  return `\n  <div class="pj-filter" role="group" aria-label="Filter projects"><button type="button" data-f="" aria-pressed="true">All Projects</button>${each(cats, (c) => `<button type="button" data-f="${key(c)}" aria-pressed="false">${esc(c)}</button>`)}</div>`;
};

// With filters on, every project is a card, so "All Projects" and each category are complete.
const section = () => {
  const feat = projects.find((p) => p.featured), filters = ProjectFilters(), rest = filters ? projects : projects.filter((p) => p !== feat);
  const no = (p) => projects.indexOf(p) + 1;
  return `<section class="serv pj" id="projects" aria-labelledby="pj-h">
  <header class="sv-head">
    <p class="sv-label">Development</p>
    <h2 id="pj-h">Beyond Lines of Code.</h2>
    <p class="sv-intro">A collection of digital products, applications, and experiments built to solve real problems.</p>
  </header>${feat ? FeaturedProject(feat, no(feat)) : ''}${filters}${rest.length ? `\n  <div class="pj-grid">${each(rest, (p) => ProjectCard(p, no(p)))}\n  </div>` : ''}
</section>`;
};

// Architecture: an SVG for wide screens, and the same links as a list for phones and screen readers
const ArchitectureDiagram = (a, name) => {
  const CW = 340, RH = 150, NW = 220, NH = 92, G = 9;
  const by = new Map(a.nodes.map((n) => [n.id, n]));
  const box = (n) => ({ x: n.col * CW + 4, y: n.row * RH + 4, w: NW, h: NH + ((n.rows || 1) - 1) * RH });
  const W = Math.max(...a.nodes.map((n) => n.col)) * CW + NW + 8, H = (Math.max(...a.nodes.map((n) => n.row + (n.rows || 1))) - 1) * RH + NH + 8;
  const nodes = each(a.nodes, (n) => {
    const b = box(n), x = b.x + b.w / 2, y = b.y + b.h / 2;
    return `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="8"/><text class="t" x="${x}" y="${y + (n.note ? -3 : 6)}">${esc(n.title)}</text>${n.note ? `<text class="n" x="${x}" y="${y + 21}">${esc(n.note)}</text>` : ''}`;
  });
  const lines = each(a.links, (l) => {
    const f = by.get(l.from), t = by.get(l.to);
    if (!f || !t) throw new Error(`Diagram link ${l.from} -> ${l.to}: no such box`);
    const A = box(f), B = box(t);
    if (f.col !== t.col) { // sideways, at the height both boxes share
      const y = (Math.max(A.y, B.y) + Math.min(A.y + A.h, B.y + B.h)) / 2, r = t.col > f.col, x1 = r ? A.x + A.w + G : A.x - G, x2 = r ? B.x - G : B.x + B.w + G;
      return `<path d="M${x1} ${y}H${x2}" marker-end="url(#ar)"/><text class="l" x="${(x1 + x2) / 2}" y="${y - 12}">${esc(l.label)}</text>`;
    }
    const x = A.x + A.w / 2, d = t.row > f.row, y1 = d ? A.y + A.h + G : A.y - G, y2 = d ? B.y - G : B.y + B.h + G;
    return `<path d="M${x} ${y1}V${y2}" marker-end="url(#ar)"/><text class="l s" x="${x + 14}" y="${(y1 + y2) / 2 + 5}">${esc(l.label)}</text>`;
  });
  return `<p class="cs-lead">${esc(a.summary)}</p>
      <svg class="ar-svg" viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs><marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="m1.500 1.500 6.500 3.500-6.500 3.500"/></marker></defs>${lines}${nodes}</svg>
      <ol class="ar-list" aria-label="How the parts of ${esc(name)} connect">${each(a.links, (l) => `<li><b>${esc(by.get(l.from).title)}</b><span aria-hidden="true">→</span><span class="sr">to</span><b>${esc(by.get(l.to).title)}</b><em>${esc(l.label)}</em></li>`)}</ol>`;
};

const ProjectGallery = (p) => `<div class="ga" data-gallery>
      <div class="ga-strip" tabindex="0" role="group" aria-label="Screenshots of ${esc(p.name)}. Scroll sideways to see more.">${each(p.screenshots, (s) => {
        const tall = s.height > s.width;
        return `<figure${tall ? ' class="tall"' : ''} style="--r:${(s.width / s.height).toFixed(4)}"><button type="button" data-full="/assets/projects/${p.slug}/${s.file}.webp" data-w="${s.width}" data-h="${s.height}" aria-label="Open full screen: ${esc(s.caption)}">${picture(p, s, tall ? '240px' : '(max-width:699px) 82vw, 43rem', '/', false)}</button><figcaption>${esc(s.caption)}</figcaption></figure>`;
      })}</div>
      <div class="ga-nav"><p>${esc(p.screenshotsNote || '')}</p><button type="button" data-go="-1" aria-label="Previous screenshots">←</button><button type="button" data-go="1" aria-label="Next screenshots">→</button></div>
      <dialog class="lb" aria-label="Screenshot viewer"><img alt=""><p aria-live="polite"></p><button type="button" data-lb="-1" aria-label="Previous screenshot">←</button><button type="button" data-lb="1" aria-label="Next screenshot">→</button><button type="button" data-lb="0" aria-label="Close">×</button></dialog>
    </div>`;

const paras = (list) => each(list, (t) => `<p>${esc(t)}</p>`);
const points = (list, cls) => `<ul class="cs-pts${cls ? ' ' + cls : ''}">${each(list, (x) => `<li><h3>${esc(x.title)}</h3><p>${esc(x.text)}</p></li>`)}</ul>`;
const bullets = (list) => `<ul class="cs-list">${each(list, (t) => `<li>${esc(t)}</li>`)}</ul>`;
const steps = (list) => `<ol class="cs-steps">${each(list, (x, i) => `<li><span class="w-no" aria-hidden="true">${two(i + 1)}</span><h3>${esc(x.title)}</h3><p>${esc(x.text)}</p></li>`)}</ol>`;
const role = (r) => bullets(r.points) + (r.credit ? `<p class="cs-credit">${esc(r.credit.text)} <a href="${esc(r.credit.url)}" ${out}>${esc(r.credit.name)} ↗</a>.</p>` : '');
const tech = (t) => `<dl class="cs-tech">${each(Object.entries(t), ([k, v]) => `<div><dt>${esc(k)}</dt><dd>${each(v, (x) => `<span>${esc(x)}</span>`)}</dd></div>`)}</dl>`;

const ProjectPanel = (p) => {
  const t = p.technologies || {}, first = (k) => t[k] && t[k][0];
  const rows = [['Type', p.type], ['My role', p.role && p.role.short], ['Duration', p.duration], ['Year', p.year], ['Frontend', first('Frontend')], ['Backend', first('Backend')], ['Database', first('Database')], ['Hosting', first('Deployment')], ['Repository', p.repository], ['Repository updated', p.repositoryUpdated]];
  return `<dl class="cs-panel">${each(rows.filter((r) => r[1]), ([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`)}</dl>`;
};

const ProjectNavigation = (p) => {
  const i = projects.indexOf(p), n = projects.length, prev = projects[(i - 1 + n) % n], next = projects[(i + 1) % n];
  const go = (q, label) => `<a href="/work/${q.slug}/"><small>${label}</small>${esc(q.name)}</a>`;
  return `<nav class="cs-nav" aria-label="Projects">
    ${n > 1 ? `<div class="cs-pn">${go(prev, 'Previous Project')}${go(next, 'Next Project')}</div>` : ''}
    <div class="cs-go"><a class="sv-link" href="/#projects" data-back><i class="in" aria-hidden="true">←</i> Back to All Projects</a><span>${p.liveUrl ? `<a class="btn" href="${esc(p.liveUrl)}" ${out}>Visit Live Project ${ARROW}</a>` : ''}<a class="btn btn--main" href="/?project=${p.slug}#contact">Discuss a Similar Project ${ARROW}</a></span></div>
  </nav>`;
};

const home = read('index.html');
const fonts = (home.match(/^@font-face\{.*$/gm) || []).join('\n');
const github = (home.match(/<a class="cta gh".*?<\/a>/) || [''])[0];

// The page around every case study, development and video
const page = (o) => {
  return `<!DOCTYPE html>
<!-- Made by tools/build-projects.mjs from ${o.from}. Edit those, not this file. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.description)}">
<link rel="canonical" href="${o.url}">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/icons/favicon-32.png">
<link rel="icon" type="image/png" sizes="192x192" href="/assets/icons/favicon-192.png">
<link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
<meta name="author" content="Abhigyan Das">
<meta name="theme-color" content="#1f2321">
<meta name="color-scheme" content="dark">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Abhigyan Das">
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.summary)}">
<meta property="og:url" content="${o.url}">
<meta property="og:image" content="${o.image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(o.imageAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(o.title)}">
<meta name="twitter:description" content="${esc(o.summary)}">
<meta name="twitter:image" content="${o.image}">
${o.ld ? `<script type="application/ld+json">${JSON.stringify(o.ld).replace(/</g, '\\u003c')}</script>\n` : ''}<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<style>
${fonts}
</style>
<link rel="stylesheet" href="/assets/css/case.css?v=${hash('assets/css/case.css')}">
<script type="module" src="/assets/js/case.js?v=${hash('assets/js/case.js')}"></script>${o.head || ''}
<script type="module" src="/assets/js/track.js?v=${hash('assets/js/track.js')}"></script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="nav"><a class="cta back" href="${o.back[0]}" data-back aria-label="${o.back[2]}"><span aria-hidden="true">←</span> ${o.back[1]}</a>${github}<a class="cta" href="/#contact">Contact</a></header>
<main id="main">
${o.main}
</main>
<footer class="cs-foot">© 2026 Abhigyan</footer>
<div id="grain" aria-hidden="true"></div>
</body>
</html>
`;
};

const ProjectCaseStudy = (p) => {
  const url = `${SITE}/work/${p.slug}`, title = `${p.name} Case Study | Abhigyan Das`;
  const img = SITE + (p.shareImage ? `/assets/projects/${p.slug}/${p.shareImage}` : '/assets/images/share-card.jpg');
  const links = [['Live application', p.liveUrl], ['Public GitHub repository', p.githubUrl], ['Documentation', p.docsUrl]].filter((l) => l[1]);
  // [heading, content, full width]. A section without content is left out.
  const parts = [
    ['Overview', p.overview && paras(p.overview)],
    ['The Problem', p.problem && paras(p.problem)],
    ['The Solution', p.solution && paras(p.solution)],
    ['My Role', p.role && role(p.role)],
    ['Key Features', p.features && points(p.features, 'two')],
    ['Screenshots', p.screenshots && p.screenshots.length && ProjectGallery(p), true],
    ['Video', p.video && `<figure class="cs-video"><video controls playsinline preload="none" src="${esc(p.video.src)}"${p.video.poster ? ` poster="${esc(p.video.poster)}"` : ''}></video><figcaption>${esc(p.video.caption)}</figcaption></figure>`],
    ['Technology Stack', p.technologies && tech(p.technologies)],
    ['System Architecture', p.architecture && ArchitectureDiagram(p.architecture, p.name), true],
    ['Development Process', p.process && steps(p.process)],
    ['Technical Challenges', p.challenges && points(p.challenges)],
    ['Engineering Decisions', p.decisions && points(p.decisions, 'two')],
    ['Results', p.results && bullets(p.results)],
    ['Lessons Learned', p.lessons && bullets(p.lessons)],
    ['Future Improvements', p.future && bullets(p.future)],
    ['Project Links', links.length && `<ul class="cs-links">${each(links, ([k, u]) => `<li><a class="sv-link" href="${esc(u)}" ${out}>${k} ${ARROW}</a></li>`)}</ul>`],
  ].filter((s) => s[1]);
  const ld = { '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: p.name, description: p.summary, url: p.liveUrl || url, applicationCategory: p.type, operatingSystem: 'Web', mainEntityOfPage: url, image: img, contributor: { '@type': 'Person', name: 'Abhigyan Das', url: SITE + '/' } };
  return page({
    from: 'data/projects.mjs', url, title, description: `${p.name} case study: ${p.summary}`, summary: p.summary, image: img, imageAlt: p.shareImage && p.cover ? p.cover.alt : 'Abhigyan Das', ld, back: ['/#projects', 'All Projects', 'Back to all projects'],
    main: `  <header class="cs-hero">
    <p class="sv-label">${p.categories.map(esc).join(' · ')}</p>
    <h1>${esc(p.name)}</h1>
    <p class="cs-sum">${esc(p.summary)}</p>
    <div class="cs-hrow">${ProjectStatus(p)}${TechStack(p.stack)}</div>
    <div class="pj-act">${external(p, 'btn', 'btn btn--main')}</div>
  </header>
  ${p.cover ? `<figure class="pj-shot cs-cover">${frame(p, picture(p, p.cover, '(max-width:1400px) 90vw, 1240px', '/', true))}</figure>` : ''}
  ${ProjectPanel(p)}
${each(parts, ([h, html, wide]) => `  <section class="cs${wide ? ' wide' : ''}">
    <h2>${h}</h2>
    <div class="cs-b">${html}</div>
  </section>
`)}  ${ProjectNavigation(p)}`,
  });
};

// ---------- write
const video = buildVideos(videoData, { esc, each, key, two, hash, root, out, ARROW, SITE, page });
const between = (text, name, html) => {
  const a = `<!-- ${name}:start -->`, b = `<!-- ${name}:end -->`, i = text.indexOf(a), j = text.indexOf(b);
  if (i < 0 || j < i) throw new Error(`index.html has lost its ${name}:start / ${name}:end markers`);
  return text.slice(0, i + a.length) + '\n' + html + '\n' + text.slice(j);
};
const save = (path, html) => { mkdirSync(resolve(root, path), { recursive: true }); writeFileSync(resolve(root, path, 'index.html'), html); };
// files the homepage links by hand: a new version number when they change, so browsers fetch them again
const fresh = (t) => t.replace(/(assets\/(?:css|js)\/(?:inquiry|track|resume)\.\w+)\?v=\w*/g, (m, f) => `${f}?v=${hash(f)}`);
// ----- résumé buttons and profile links (data/resume.mjs, data/profiles.mjs)
const RES = `assets/resume/${resume.file}`, SHOT = 'assets/resume/preview.png', stamp = (f) => `/${f}?v=${hash(f)}`;
const actions = `<div class="r-act"><a class="btn btn--main" href="${stamp(RES)}" target="_blank" rel="noopener" data-resume="/assets/js/resume.js?v=" data-css="/assets/css/resume.css?v=" data-name="${resume.file}" data-picture="${stamp(SHOT)}">View Résumé <i aria-hidden="true">↗</i></a><a class="btn" href="${stamp(RES)}" download="${resume.file}">Download Résumé <i aria-hidden="true">↓</i></a></div>`;
const profile = (p, inner, more = '') => `<a href="${esc(p.url)}" ${out}${more}>${inner}</a>`;
const elsewhere = `\n      <div class="r-grp">Find Me Elsewhere.</div>\n      <div class="r-item"><ul class="r-prof">${shown.map((p) => `<li>${profile(p, `${p.icon ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p.icon}"/></svg>` : ''}${esc(p.name)} <i aria-hidden="true">↗</i>`, ` aria-label="${esc(p.name)} (opens in a new tab)" title="${esc(p.url.replace(/^https:\/\/(www\.)?|\/$/g, ''))}"`)}</li>`).join('')}</ul></div>\n      `;
const contact = `<span>${shown.filter((p) => p.contact).sort((a, b) => a.contact - b.contact).map((p) => profile(p, esc(p.name))).join(' · ')}</span>`;
let page1 = between(between(home, 'projects', section()), 'videos', video.section);
page1 = between(between(between(page1, 'resume-act', actions), 'profiles', elsewhere), 'contact-profiles', contact);
// single links elsewhere on the page, marked data-profile="id", and the list search engines read
page1 = page1.replace(/data-profile="(\w+)" href="[^"]*"/g, (m, id) => `data-profile="${id}" href="${esc(profiles.find((p) => p.id === id).url)}"`)
  .replace(/"sameAs":\[[^\]]*\]/, `"sameAs":${JSON.stringify(shown.filter((p) => p.contact).sort((a, b) => a.contact - b.contact).map((p) => p.url))}`);
writeFileSync(resolve(root, 'index.html'), fresh(page1));
for (const p of projects) save(`work/${p.slug}`, ProjectCaseStudy(p));
for (const v of video.pages) save(`work/video/${v.slug}`, v.html);
const urls = [...projects.map((p) => `/work/${p.slug}`), ...video.pages.map((v) => `/work/video/${v.slug}`)];
writeFileSync(resolve(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${SITE}/</loc></url>
${each(urls, (u) => `  <url><loc>${SITE}${u}</loc></url>\n`)}</urlset>
`);
// the page for addresses that do not exist (Vercel serves /404.html by itself)
writeFileSync(resolve(root, '404.html'), page({
  from: 'tools/build-projects.mjs', url: `${SITE}/`, title: 'Page not found | Abhigyan Das', description: 'This page does not exist.', summary: 'This page does not exist.',
  image: `${SITE}/assets/images/share-card.jpg`, imageAlt: 'Abhigyan Das', head: '\n<meta name="robots" content="noindex">', back: ['/', 'Home', 'Back to the homepage'],
  main: `  <header class="cs-hero">
    <p class="sv-label">404</p>
    <h1>Page not found.</h1>
    <p class="cs-sum">This address doesn’t lead anywhere. It may have moved, or the link may have a typo.</p>
    <div class="cs-hrow"></div>
    <div class="pj-act"><a class="btn btn--main" href="/">Go to Homepage</a><a class="btn" href="/#projects">See Projects</a></div>
  </header>`,
}).replace(/<link rel="canonical".*\n/, ''));
console.log(`Built ${urls.join(', ')}`);
