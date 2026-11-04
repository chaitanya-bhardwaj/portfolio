import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';

const root = resolve(process.argv[3] || 'site');
const port = Number(process.argv[2] || 8766);
const mime = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp',
  '.bin': 'application/octet-stream', '.json': 'application/json'
};

createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const route = pathname === '/' ? '/index.html' : pathname;
    const file = resolve(root, '.' + (extname(route) ? route : route.replace(/\/$/, '') + '.html'));
    if (!file.startsWith(root + sep)) throw new Error('Outside site');
    const body = await readFile(file);
    if (extname(file) === '.bin') {
      response.setHeader('Content-Disposition', 'attachment; filename="Chaitanya Bhardwaj Resume.docx"');
    }
    response.writeHead(200, { 'Content-Type': mime[extname(file)] || 'application/octet-stream', 'Content-Length': body.length });
    response.end(body);
  } catch {
    response.writeHead(404);
    response.end('Not found');
  }
}).listen(port, '127.0.0.1', () => {
  process.stdout.write('Local preview: http://127.0.0.1:' + port + '\n');
});
