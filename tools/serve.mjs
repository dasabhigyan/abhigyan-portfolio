// Local preview: node tools/serve.mjs [port]   ->  http://localhost:8765
// Serves the site (with byte ranges, so videos can seek) and runs /api/inquiry with the settings in .env.local.
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..'), port = +process.argv[2] || 8765;
if (existsSync(join(root, '.env.local'))) process.loadEnvFile(join(root, '.env.local'));
const { POST } = await import('../api/inquiry.mjs');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.pdf': 'application/pdf', '.js': 'text/javascript', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.vtt': 'text/vtt' };

const api = async (req, res) => {
  if (req.method !== 'POST') return res.writeHead(405, { allow: 'POST' }).end();
  const parts = []; let size = 0;
  for await (const c of req) { size += c.length; if (size > 1e6) return res.writeHead(413).end(); parts.push(c); }
  const r = await POST(new Request(`http://${req.headers.host}${req.url}`, { method: 'POST', headers: { ...req.headers, 'x-real-ip': req.socket.remoteAddress }, body: Buffer.concat(parts) }));
  res.writeHead(r.status, Object.fromEntries(r.headers)).end(await r.text());
};

createServer((req, res) => {
  let path;
  try { path = decodeURIComponent(req.url.split('?')[0]); } catch { return res.writeHead(400).end(); }
  if (path === '/api/inquiry') return api(req, res).catch(() => res.writeHead(500).end());
  let file = join(root, path);
  // never hand out settings, Git data or server code
  if (!(file + sep).startsWith(root + sep) || /(^|[\\/])\./.test(path) || path.startsWith('/api')) return res.writeHead(404).end('Not found');
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) return res.writeHead(404, { 'content-type': TYPES['.html'] }).end(readFileSync(join(root, '404.html')));
  const size = statSync(file).size, head = { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'accept-ranges': 'bytes', 'cache-control': 'no-store' };
  const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || ''), start = range ? +range[1] : 0, end = range && range[2] ? Math.min(+range[2], size - 1) : size - 1;
  if (range && start >= size) return res.writeHead(416, { 'content-range': `bytes */${size}` }).end();
  res.writeHead(range ? 206 : 200, { ...head, 'content-length': size ? end - start + 1 : 0, ...(range && { 'content-range': `bytes ${start}-${end}/${size}` }) });
  if (req.method === 'HEAD' || !size) return res.end();
  createReadStream(file, { start, end }).on('error', () => res.destroy()).pipe(res);
}).listen(port, '127.0.0.1', () => console.log(`Preview: http://localhost:${port}   Email: ${process.env.RESEND_API_KEY && process.env.CONTACT_TO_EMAIL ? 'configured' : 'not configured'}`));
