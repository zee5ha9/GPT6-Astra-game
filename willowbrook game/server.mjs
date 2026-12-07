import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { networkInterfaces } from 'node:os';
import { handleRooms, closeRooms } from './rooms.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 4173);
const host = process.env.WILLOWBROOK_HOST || '127.0.0.1';
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json; charset=utf-8', '.md': 'text/plain; charset=utf-8', '.png': 'image/png' };
const publicAssets = new Set(['index.html', 'style.css', 'extra.css', 'engine.js', 'art.js', 'audio.js', 'games.js', 'multiplayer.js', 'app.js', 'favicon.svg', 'README.md', 'preview.png']);
const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (url.pathname === '/api/info') {
    const addresses = Object.values(networkInterfaces()).flat().filter(info => info.family === 'IPv4' && !info.internal).map(info => `http://${info.address}:${port}`);
    response.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    response.end(JSON.stringify({ app: 'Willowbrook', multiplayer: true, maxPlayers: 6, lan: ['0.0.0.0', '::'].includes(host), addresses: ['0.0.0.0', '::'].includes(host) ? addresses : [] })); return;
  }
  if (await handleRooms(request, response, url)) return;
  if (!['GET', 'HEAD'].includes(request.method)) { response.writeHead(405, { Allow: 'GET, HEAD' }); response.end('Method not allowed'); return; }
  try {
    const requested = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const resolved = path.resolve(root, '.' + (requested === '/' ? '/index.html' : requested));
    const relative = path.relative(root, resolved);
    if (relative.startsWith('..') || path.isAbsolute(relative)) { response.writeHead(403); response.end('Forbidden'); return; }
    if (!publicAssets.has(relative)) { response.writeHead(404); response.end('Not found'); return; }
    const info = await stat(resolved);
    if (!info.isFile()) throw new Error('Not a file');
    const content = await readFile(resolved);
    response.writeHead(200, {
      'Content-Type': mime[path.extname(resolved)] || 'application/octet-stream',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"
    });
    response.end(request.method === 'HEAD' ? undefined : content);
  } catch { response.writeHead(404); response.end('Not found'); }
});
server.on('error', error => { console.error(`Could not open Willowbrook: ${error.message}`); process.exitCode = 1; });
server.listen(port, host, () => console.log(`Willowbrook is ready at http://${host}:${port}`));
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, async () => { await closeRooms(); server.close(() => process.exit(0)); });
