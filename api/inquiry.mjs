// POST /api/inquiry: checks a project inquiry and emails it through Resend. Runs on the server only (a Vercel Function).
// Settings (see .env.example): RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL. Nothing is stored and no details are logged.
import { createHash } from 'node:crypto';

// The same lists are in assets/js/inquiry.js
const SERVICES = ['Web Development', 'Video Editing & Content Creation', 'AI Development & Automation', 'Creative Collaboration', 'Something Else'];
const BUDGETS = ['Under ₹5,000', '₹5,000–₹10,000', '₹10,000–₹25,000', '₹25,000–₹50,000', '₹50,000+', "Let's Discuss"];
const TIMELINES = ['As soon as possible', 'Within 1 week', 'Within 2–4 weeks', 'Within 1–3 months', 'Flexible'];
const MINUTE = 60e3, WINDOW = 10 * MINUTE, LIMIT = 5, MAX_BYTES = 20_000, DAY = 24 * 60 * MINUTE;

// Both live in this server instance's memory: enough to stop a burst. Resend's idempotency key covers repeats across instances.
const hits = new Map(), sent = new Map();

const reply = (status, body, headers) => Response.json(body, { status, headers: { 'cache-control': 'no-store', ...headers } });
const line = (v, max) => (typeof v === 'string' ? v : '').normalize('NFC').replace(/[\p{Cc}\p{Cf}\u2028\u2029]+/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
const text = (v, max) => (typeof v === 'string' ? v : '').normalize('NFC').replace(/\r\n?/g, '\n').replace(/[^\P{Cc}\n\t]/gu, '').replace(/\n{4,}/g, '\n\n\n').trim().slice(0, max);
const esc = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const isEmail = (s) => s.length <= 254 && /^[^\s@<>(),;:"\\[\]]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,}$/i.test(s);

const limited = (ip, now) => {
  for (const [k, t] of hits) if (now - t.at(-1) > WINDOW) hits.delete(k);
  const mine = (hits.get(ip) || []).filter((t) => now - t < WINDOW);
  if (mine.length >= LIMIT) return Math.ceil((WINDOW - (now - mine[0])) / 1000);
  hits.set(ip, [...mine, now]);
  return 0;
};

const email = (d, when) => {
  const rows = [['Name', d.name], ['Email', d.email], ['Company or brand', d.company], ['Service', d.service], ['Estimated budget', d.budget], ['Expected timeline', d.timeline], ['Submitted', when]].map(([k, v]) => [k, v || 'Not given']);
  const cell = 'padding:10px 0;border-bottom:1px solid #e3e1d8;font-size:15px;line-height:1.5;vertical-align:top;';
  return {
    subject: `New Project Inquiry — ${d.service} — ${d.name}`,
    text: `${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\nProject description:\n${d.description}\n`,
    html: `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:24px 16px;background:#f6f4ec;color:#1f2321;font-family:Arial,Helvetica,sans-serif"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto"><tr><td colspan="2" style="padding-bottom:14px;font-size:22px;line-height:1.3;font-weight:bold">New project inquiry</td></tr>${rows.map(([k, v]) => `<tr><td style="${cell}width:38%;padding-right:12px;color:#62665f">${k}</td><td style="${cell}word-break:break-word">${esc(v)}</td></tr>`).join('')}<tr><td colspan="2" style="padding-top:20px;font-size:15px;color:#62665f">Project description</td></tr><tr><td colspan="2" style="padding-top:6px;font-size:16px;line-height:1.6;word-break:break-word">${esc(d.description).replace(/\n/g, '<br>')}</td></tr></table></body></html>`,
  };
};

export async function POST(request) {
  const now = Date.now();
  // only this website's own pages may use this address
  const origin = request.headers.get('origin'), host = request.headers.get('x-forwarded-host') || request.headers.get('host') || new URL(request.url).host;
  let from = '';
  try { from = new URL(origin).host; } catch { /* missing or broken origin */ }
  if (from !== host) return reply(403, { ok: false, code: 'origin' });
  if (!/^application\/json\b/i.test(request.headers.get('content-type') || '')) return reply(415, { ok: false, code: 'type' });

  let body;
  try {
    const raw = await request.text();
    if (Buffer.byteLength(raw) > MAX_BYTES) return reply(413, { ok: false, code: 'size' });
    body = JSON.parse(raw);
  } catch { body = null; }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return reply(400, { ok: false, code: 'format' });

  const d = { service: line(body.service, 60), description: text(body.description, 3000), budget: line(body.budget, 40), timeline: line(body.timeline, 40), name: line(body.name, 100), email: line(body.email, 260), company: line(body.company, 120) };
  const fields = [];
  if (!SERVICES.includes(d.service)) fields.push('service');
  if (d.description.length < 10) fields.push('description');
  if (d.budget && !BUDGETS.includes(d.budget)) fields.push('budget');
  if (d.timeline && !TIMELINES.includes(d.timeline)) fields.push('timeline');
  if (!d.name) fields.push('name');
  if (!isEmail(d.email)) fields.push('email');
  if (fields.length) return reply(422, { ok: false, code: 'invalid', fields });

  // spam: a field people never see was filled in, or the four steps took under three seconds
  if (body.website || !(Number(body.elapsed) >= 3000)) return reply(422, { ok: false, code: 'spam' });

  const { RESEND_API_KEY: key, CONTACT_TO_EMAIL: to, CONTACT_FROM_EMAIL: own = '' } = process.env;
  if (!key || !to) { console.error('inquiry: RESEND_API_KEY or CONTACT_TO_EMAIL is not set'); return reply(503, { ok: false, code: 'config' }); }
  // an empty or badly written sender would make Resend refuse every inquiry, so only a real address replaces its test sender
  const sender = /^(?:[^<>@]*<[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+>|[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+)$/.test(own.trim()) ? own.trim() : 'Portfolio <onboarding@resend.dev>';
  if (own.trim() && sender !== own.trim()) console.warn('inquiry: CONTACT_FROM_EMAIL is not a valid address, using the Resend test sender');

  // the same inquiry sent twice counts once
  const id = createHash('sha256').update(JSON.stringify(d)).digest('hex');
  for (const [k, t] of sent) if (now - t > DAY) sent.delete(k);
  if (sent.has(id)) return reply(200, { ok: true });

  const wait = limited((request.headers.get('x-real-ip') || request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim(), now);
  if (wait) return reply(429, { ok: false, code: 'rate' }, { 'retry-after': String(wait) });

  // the first attempt's time, so a retry is the identical email and Resend recognises it
  const at = Number(body.at), when = new Date(at <= now + MINUTE && at > now - DAY ? at : now);
  const date = `${new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' }).format(when)} IST`;
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json', 'idempotency-key': createHash('sha256').update(id + when.getTime()).digest('hex') },
      body: JSON.stringify({ from: sender, to: [to], reply_to: d.email, ...email(d, date) }),
      signal: AbortSignal.timeout(9000),
    });
    const result = await r.json().catch(() => null);
    if (!r.ok || !result?.id) { console.error('inquiry: Resend answered', r.status, result?.name || ''); return reply(502, { ok: false, code: 'delivery' }); }
  } catch (e) { console.error('inquiry: could not reach Resend:', e.name); return reply(502, { ok: false, code: 'delivery' }); }
  sent.set(id, now);
  return reply(200, { ok: true });
}
