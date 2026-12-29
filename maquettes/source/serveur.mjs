// Maquettes à une adresse fixe, avec rechargement automatique : node maquettes/source/serveur.mjs
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), port = 4321, home = '/maquettes/piste-e-photo.html';
const types = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', webp: 'image/webp', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', avif: 'image/avif', json: 'application/json' };
// Recharge à chaque modification (et quand le serveur redémarre), puis revient à la section qu'on regardait.
const live = `<script>{
  const all = () => [...document.querySelectorAll('section,footer')], k = 'maquette-position';
  const again = () => { const i = all().findLastIndex((e) => e.getBoundingClientRect().top <= innerHeight / 3); if (i > 0) sessionStorage[k] = i + ',' + Math.min(0, all()[i].getBoundingClientRect().top); location.reload(); };
  const was = sessionStorage[k]; delete sessionStorage[k];
  if (was) { history.scrollRestoration = 'manual'; const [i, y] = was.split(',').map(Number); addEventListener('load', () => [300, 700].forEach((d) => setTimeout(() => { const e = all()[i]; if (e) scrollTo({ top: scrollY + e.getBoundingClientRect().top - y, behavior: 'instant' }); history.scrollRestoration = 'auto'; }, d))); }
  let lost; const s = new EventSource('/_live'); s.onmessage = again; s.onerror = () => (lost = 1); s.onopen = () => lost && again();
}</script>`;
const open = new Set(); let t;
fs.watch(path.join(root, 'maquettes'), (e, f) => { if (!f || !/\.html$/.test(f)) return; clearTimeout(t); t = setTimeout(() => open.forEach((r) => r.write('data: 1\n\n')), 150); });
http.createServer((q, r) => {
  let p; try { p = path.posix.normalize(decodeURIComponent(q.url.split('?')[0])); } catch { return r.writeHead(400).end(); }
  if (p === '/_live') { r.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' }); r.write('retry: 1000\n\n'); open.add(r); return q.on('close', () => open.delete(r)); }
  if (p === '/') return r.writeHead(302, { location: home }).end();
  if (!/^\/(maquettes|public)\//.test(p)) return r.writeHead(404).end();
  fs.readFile(path.join(root, p), (e, d) => {
    if (e) return r.writeHead(404).end();
    const x = path.extname(p).slice(1).toLowerCase();
    r.writeHead(200, { 'content-type': types[x] || 'application/octet-stream', 'cache-control': 'no-store' }).end(x === 'html' ? d + live : d);
  });
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`));
