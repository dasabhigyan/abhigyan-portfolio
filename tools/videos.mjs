// Video components, used by build-projects.mjs. `h` holds the helpers and page shell shared with the development projects.
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const FILTERS_FROM = 4; // category filters appear once there are this many videos
const ORDER = ['Short-Form', 'Long-Form', 'Cinematic', 'Motion Graphics', 'Commercial', 'Animation', 'Experimental'];
const NAMED = [['9:16', 9 / 16], ['4:5', 4 / 5], ['1:1', 1], ['16:9', 16 / 9], ['2.39:1', 2.39]];

export const buildVideos = ({ videos: list, showreel }, h) => {
  const { esc, each, key, two, hash, root, out, ARROW, SITE } = h;
  const videos = [...list].sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
  const clock = (t) => { const s = Math.round(t); return `${Math.floor(s / 60)}:${two(s % 60)}`; };
  const spoken = (t) => { const s = Math.round(t), m = Math.floor(s / 60), r = s % 60; return [m && `${m} minute${m > 1 ? 's' : ''}`, r && `${r} seconds`].filter(Boolean).join(' '); };
  const ratio = (v) => { const r = v.width / v.height, n = NAMED.find((x) => Math.abs(x[1] - r) < 0.02); return n ? n[0] : `${r.toFixed(2)}:1`; };
  const r4 = (v) => (v.width / v.height).toFixed(4);
  const img = (slug, name, alt, w, hh, eager) => `<img src="/assets/projects/${slug}/${name}.webp" width="${w}" height="${hh}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;

  // ---------- checks
  const seen = new Set();
  const need = (who, f) => { if (f && !existsSync(resolve(root, f))) throw new Error(`${who}: missing file ${f}`); };
  for (const p of videos) {
    if (!/^[a-z0-9-]+$/.test(p.slug) || seen.has(p.slug)) throw new Error(`Bad or repeated video slug: ${p.slug}`);
    seen.add(p.slug);
    for (const c of p.categories) if (!ORDER.includes(c)) throw new Error(`${p.slug}: unknown category ${c}`);
    if (!p.video.src && !p.video.embed && !p.video.externalUrl) throw new Error(`${p.slug}: no video`);
    if (p.video.externalUrl && !p.video.externalUrl.startsWith('https://')) throw new Error(`${p.slug}: links must start with https://`);
    for (const f of [p.video.src, p.video.preview, p.video.captions]) need(p.slug, f);
    need(p.slug, `assets/projects/${p.slug}/${p.video.poster}.webp`);
    for (const l of p.links || []) if (!l.url.startsWith('https://')) throw new Error(`${p.slug}: links must start with https://`);
  }

  // ---------- components
  const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.200v13.600L19 12Z"/></svg>';
  // The player starts as a picture and a button. assets/js/video.js adds the video and its controls after a click.
  const VideoPlayer = (slug, name, v, o = {}) => {
    if (!v.src && !v.embed) return `<a class="vp vp--out" style="--r:${r4(v)}" href="${esc(v.externalUrl)}" ${out} aria-label="Watch ${esc(name)} (new tab)">${img(slug, v.poster, v.alt, v.width, v.height, o.eager)}<span class="vp-go">${ICON}</span></a>`;
    const data = [['src', v.src && '/' + v.src], ['preview', v.preview && '/' + v.preview], ['captions', v.captions && '/' + v.captions], ['embed', v.embed && `${v.embed.provider}:${v.embed.id}`], ['out', v.externalUrl]];
    return `<div class="vp" data-vp="${slug}" data-name="${esc(name)}" data-seconds="${v.seconds}" style="--r:${r4(v)}"${each(data.filter((d) => d[1]), ([k, x]) => ` data-${k}="${esc(x)}"`)}>${img(slug, v.poster, v.alt, v.width, v.height, o.eager)}<button type="button" class="vp-go" aria-label="Play ${esc(name)}, ${spoken(v.seconds)}">${ICON}${o.label ? `<span>${o.label}</span>` : ''}</button></div>`;
  };
  const outside = (v) => (v.externalUrl ? `<a class="sv-link" href="${esc(v.externalUrl)}" ${out}>Watch the original ${ARROW}</a>` : '');

  const VideoProjectCard = (p, n) => `
    <article class="vd-card" data-cat="${p.categories.map(key).join(' ')}" style="--r:${r4(p.video)}">
      ${VideoPlayer(p.slug, p.title, p.video)}
      <p class="vd-meta"><span class="w-no" aria-hidden="true">${two(n)}</span><span>${esc(p.categories[0])}</span><span>${clock(p.video.seconds)}</span><span>${ratio(p.video)}</span></p>
      <h3 class="vd-name">${esc(p.title)}</h3>
      <p class="vd-sum">${esc(p.summary)}</p>
      <p class="vd-tags"><span>${esc(p.type)}</span>${p.style ? `<span>${esc(p.style)}</span>` : ''}${each(p.software, (s) => `<span>${esc(s)}</span>`)}</p>
      ${p.caseStudy || p.video.externalUrl ? `<p class="vd-act">${p.caseStudy ? `<a class="sv-link" href="/work/video/${p.slug}/" aria-label="View the ${esc(p.title)} case study">View Case Study <i class="fw" aria-hidden="true">→</i></a>` : ''}${outside(p.video)}</p>` : ''}
    </article>`;

  const VideoFilters = () => {
    const cats = ORDER.filter((c) => videos.some((p) => p.categories.includes(c)));
    if (videos.length < FILTERS_FROM || cats.length < 2) return '';
    return `\n  <div class="vd-filter" role="group" aria-label="Filter videos"><button type="button" data-f="" aria-pressed="true">All Works</button>${each(cats, (c) => `<button type="button" data-f="${key(c)}" aria-pressed="false">${esc(c)}</button>`)}</div>`;
  };

  const FeaturedShowreel = () => (showreel ? `\n  <div class="vd-reel">${VideoPlayer('showreel', showreel.title, showreel.video, { label: 'Watch Showreel' })}</div>` : '');

  // Each technique plays the moment that shows it
  const Techniques = () => {
    const t = videos.flatMap((p) => (p.techniques || []).map((m) => ({ ...m, p })));
    return t.length ? `\n  <div class="vd-tech"><h3>See it in the work</h3><ul>${each(t, (m) => `<li><button type="button" data-at="${m.p.slug}@${m.at}" aria-label="${esc(m.title)}: play ${esc(m.p.title)} from ${clock(m.at)}">${esc(m.title)} <small>${esc(m.p.title)} ${clock(m.at)}</small></button></li>`)}</ul></div>` : '';
  };

  const EditingTools = (tools) => `<ul class="vd-tools">${each(tools, (t) => `<li>${esc(t)}</li>`)}</ul>`;
  const assets = `<link rel="stylesheet" href="/assets/css/video.css?v=${hash('assets/css/video.css')}">`;
  const script = `<script type="module" src="/assets/js/video.js?v=${hash('assets/js/video.js')}"></script>`;

  const section = () => {
    const tools = [...new Set(videos.flatMap((p) => p.software || []))], tall = videos.some((p) => p.video.height > p.video.width);
    return `${assets}
<section class="serv vd" id="videos" aria-labelledby="vd-h">
  <header class="sv-head">
    <p class="sv-label">Video Editing</p>
    <h2 id="vd-h">Beyond the Frame.</h2>
    <p class="sv-intro">Turning raw footage into compelling visual stories through creative editing, motion and sound.</p>
  </header>${FeaturedShowreel()}${VideoFilters()}
  <div class="vd-grid${tall ? ' mixed' : ''}">${each(videos, (p) => VideoProjectCard(p, videos.indexOf(p) + 1))}
  </div>${Techniques()}${tools.length ? `\n  <div class="vd-tech"><h3>Editing tools</h3>${EditingTools(tools)}</div>` : ''}
</section>
${script}`;
  };

  // ---------- case study
  // Every video has the same two parts: the project, then related projects and navigation.
  const VideoPanel = (p) => {
    const rows = [['Type', p.type], ['Client', p.client], ['Category', p.categories.join(', ')], ['Year', p.year], ['Duration', clock(p.video.seconds)], ['Aspect ratio', ratio(p.video)], ['Editing style', p.style], ['Software', p.software && p.software.join(', ')]];
    return `<dl class="cs-panel">${each(rows.filter((r) => r[1]), ([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`)}</dl>`;
  };
  const RelatedVideoProjects = (p) => {
    const rel = (p.related ? videos.filter((v) => p.related.includes(v.slug)) : videos.filter((v) => v !== p)).filter((v) => v.caseStudy).slice(0, 3);
    return rel.length && `<div class="vd-rel">${each(rel, (v) => `<a href="/work/video/${v.slug}/" style="--r:${r4(v.video)}">${img(v.slug, v.video.poster, '', v.video.width, v.video.height)}<b>${esc(v.title)}</b><span>${esc(v.type)} · ${clock(v.video.seconds)}</span></a>`)}</div>`;
  };
  const VideoNavigation = (p) => {
    const L = videos.filter((v) => v.caseStudy), n = L.length, i = L.indexOf(p), go = (q, t) => `<a href="/work/video/${q.slug}/"><small>${t}</small>${esc(q.title)}</a>`;
    // with two videos, previous and next would be the same page
    return `<nav class="cs-nav" aria-label="Videos">
    ${n > 1 ? `<div class="cs-pn">${n > 2 || i > 0 ? go(L[(i - 1 + n) % n], 'Previous Video') : '<span></span>'}${n > 2 || i === 0 ? go(L[(i + 1) % n], 'Next Video') : '<span></span>'}</div>` : ''}
    <div class="cs-go"><a class="sv-link" href="/#videos" data-back><i class="in" aria-hidden="true">←</i> Back to Video Portfolio</a></div>
  </nav>`;
  };

  const VideoCaseStudy = (p) => {
    const related = RelatedVideoProjects(p);
    const links = [...(p.links || []), ...(p.video.externalUrl ? [{ label: 'Watch the original', url: p.video.externalUrl }] : [])];
    const url = `${SITE}/work/video/${p.slug}`;
    return h.page({
      from: 'data/videos.mjs', url, title: `${p.title}, ${p.type} | Abhigyan Das`, description: `${p.title}, a ${p.type.toLowerCase()} edited by Abhigyan Das. ${p.summary}`, summary: p.summary,
      image: SITE + (p.shareImage ? `/assets/projects/${p.slug}/${p.shareImage}` : '/assets/images/share-card.jpg'), imageAlt: p.shareImage ? p.video.alt : 'Abhigyan Das',
      head: `\n${assets}\n${script}`, back: ['/#videos', 'All Videos', 'Back to the video portfolio'],
      main: `  <header class="cs-hero">
    <p class="sv-label">${p.categories.map(esc).join(' · ')}</p>
    <h1>${esc(p.title)}</h1>
  </header>
  <div class="vd-main" style="--r:${r4(p.video)};--w:${p.video.width}px">${VideoPlayer(p.slug, p.title, p.video, { eager: true })}</div>
  <p class="cs-sum vd-desc">${esc(p.summary)}</p>
  ${VideoPanel(p)}
${links.length ? `  <p class="vd-links">${each(links, (l) => `<a class="sv-link" href="${esc(l.url)}" ${out}>${esc(l.label)} ${ARROW}</a>`)}</p>\n` : ''}${related ? `  <section class="cs">
    <h2>Related Projects</h2>
    <div class="cs-b">${related}</div>
  </section>\n` : ''}  ${VideoNavigation(p)}`,
    });
  };

  return { section: videos.length ? section() : '', pages: videos.filter((p) => p.caseStudy).map((p) => ({ slug: p.slug, html: VideoCaseStudy(p) })) };
};
