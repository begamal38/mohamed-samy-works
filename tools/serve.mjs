// Local copy of the site, answering the way Cloudflare Pages does: node tools/serve.mjs, then http://localhost:8080
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PUBLIC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public');
const PORT = Number(process.env.PORT) || 8080;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.webmanifest': 'application/manifest+json',
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8', '.xml': 'text/xml',
};

http.createServer((request, response) => {
  const url = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  let file = path.join(PUBLIC, url === '/' ? 'index.html' : path.extname(url) ? url : `${url}.html`);
  const found = file.startsWith(PUBLIC + path.sep) && fs.existsSync(file);
  if (!found) file = path.join(PUBLIC, '404.html');
  response.writeHead(found ? 200 : 404, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
  fs.createReadStream(file).pipe(response);
}).listen(PORT, '127.0.0.1', () => console.log(`http://localhost:${PORT}`));
