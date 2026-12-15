// Makes the résumé PDF, and a picture of it for phones, from data/resume.mjs and data/profiles.mjs: node tools/build-resume.mjs
// Uses the installed Chrome (set CHROME_PATH if it is somewhere else). Run tools/build-projects.mjs afterwards.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resume as r } from '../data/resume.mjs';
import { shown } from '../data/profiles.mjs';

const out = resolve(dirname(fileURLToPath(import.meta.url)), '../assets/resume');
const chrome = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find((p) => p && existsSync(p));
if (!chrome) throw new Error('Chrome was not found. Set CHROME_PATH.');

const t = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const bare = (u) => u.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '');
const link = (u, text = bare(u)) => `<a href="${t(u)}">${t(text)}</a>`;
const entry = (e) => `<article><p class="row"><span><b>${t(e.what)}</b>${e.where ? `, ${t(e.where)}` : ''}</span> <span class="when">${t(e.when)}</span></p>${e.points ? `<ul>${e.points.map((p) => `<li>${t(p)}</li>`).join('')}</ul>` : ''}${e.links ? `<p class="links">${e.links.map(([k, u]) => `${t(k)}: ${link(u)}`).join(' &nbsp;|&nbsp; ')}</p>` : ''}</article>`;
const block = (h, inner) => `<section><h2>${h}</h2>${inner}</section>`;
const skills = (list) => list.map(([k, v]) => `<p class="sk"><b>${t(k)}:</b> ${t(v)}</p>`).join('');

// one column, real headings, no letter-spacing or ligatures: applicant systems read the text in this order
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${t(r.name)} - ${t(r.title)} - Résumé</title><meta name="author" content="${t(r.name)}">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nunito:wght@500;700;800&display=block">
<style>@page{size:A4;margin:0}*{box-sizing:border-box;margin:0;padding:0}html{background:#fff}
body{width:210mm;padding:13mm 17mm 0;font:500 9.6pt/1.43 Nunito,Arial,sans-serif;color:#23282a;font-variant-ligatures:none}
h1{font-size:25pt;line-height:1.1;font-weight:800;color:#15191a}.role{font-size:12pt;font-weight:700;color:#4b5a3f;margin:1pt 0 5pt}
h2{font-size:10.5pt;font-weight:800;color:#3f4d34;border-bottom:.7pt solid #b9c1ad;padding-bottom:2pt;margin:10.5pt 0 4.5pt}
a{color:#23282a;text-decoration:underline;text-decoration-color:#9aa58b;text-underline-offset:1.5pt}b{font-weight:800;color:#15191a}
article{break-inside:avoid;margin-bottom:5.5pt}article:last-child{margin-bottom:0}.row{display:flex;justify-content:space-between;gap:10pt}.when{white-space:nowrap;font-weight:700;color:#4c5455}
ul{padding-left:11pt;margin-top:1pt}.links{margin-top:1pt;font-size:9pt}.sk{margin-bottom:2pt}</style></head><body>
<header><h1>${t(r.name)}</h1><p class="role">${t(r.title)}</p>
<p><a href="mailto:${r.email}">${r.email}</a> &nbsp;|&nbsp; ${link(r.site)} &nbsp;|&nbsp; ${t(r.place)}</p>
<p>${shown.map((p) => link(p.url)).join(' &nbsp;|&nbsp; ')}</p></header>
${block('Professional Summary', `<p>${t(r.summary)}</p>`)}
${block('Education', r.education.map(entry).join(''))}
${block('Experience', r.experience.map(entry).join(''))}
${block('Development Projects', r.development.map(entry).join(''))}
${block('Video Editing Projects', r.video.map(entry).join(''))}
${block('Technical Skills', skills(r.technical))}
${block('Creative Skills', skills(r.creative))}
</body></html>`;

const tmp = mkdtempSync(join(tmpdir(), 'resume-')), page = join(tmp, 'resume.html');
try {
  writeFileSync(page, html);
  const run = (...a) => execFileSync(chrome, ['--headless=new', '--disable-gpu', `--user-data-dir=${join(tmp, 'p')}`, '--virtual-time-budget=10000', '--hide-scrollbars', ...a, pathToFileURL(page).href], { stdio: 'ignore', timeout: 60000 });
  run('--no-pdf-header-footer', `--print-to-pdf=${join(out, r.file)}`);
  run('--window-size=794,1123', '--force-device-scale-factor=2', `--screenshot=${join(out, 'preview.png')}`);
} finally { rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
const pages = (readFileSync(join(out, r.file), 'latin1').match(/\/Type\s*\/Page\b/g) || []).length;
console.log(`${r.file}: ${pages} page(s), ${Math.round(statSync(join(out, r.file)).size / 1024)} KB; preview.png ${Math.round(statSync(join(out, 'preview.png')).size / 1024)} KB`);
if (pages !== 1) console.warn('The résumé no longer fits one page. The phone preview only shows the first.');
