import {readCalendar} from './github-calendar.mjs';
import {contactFromEnvironment} from './contact.mjs';
import {mergedContributions} from './github-oss.mjs';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';

const root = resolve(process.argv[3] || 'site');
const port = Number(process.argv[2] || process.env.PORT || 8766);
const host = process.env.PORTFOLIO_HOST || '127.0.0.1';
const contact = await contactFromEnvironment(process.env, root);
const mime = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp',
  '.bin': 'application/octet-stream', '.json': 'application/json'
};

const githubSnapshot=JSON.parse(await readFile(new URL('./github-snapshot.json',import.meta.url),'utf8'));
const calendarCache = new Map();
let profileCache;

createServer(async (request, response) => {
  try {
    const requestUrl = new URL(request.url, 'http://localhost');
    const pathname = decodeURIComponent(requestUrl.pathname);
    if (/^\/cortex(?:\/|\.html)?$/.test(pathname)) {
      response.writeHead(301, {Location: '/setu' + requestUrl.search});
      response.end();
      return;
    }
    if (pathname === '/api/contact') {
      await contact(request, response);
      return;
    }
    if (pathname === '/api/github-contributions') {
      try {
        const year = requestUrl.searchParams.get('year') || '';
        if (year && (!/^20\d{2}$/.test(year) || Number(year) < 2020 || Number(year) > new Date().getFullYear())) {
          response.writeHead(400); response.end('Invalid year'); return;
        }
        let cached = calendarCache.get(year);
        if (!cached || Date.now() > cached.expires) {
          cached = {expires:Date.now()+600000,promise:readCalendar(year).catch(error=>{calendarCache.delete(year);throw error;})};
          calendarCache.set(year,cached);
        }
        const days = await cached.promise;
        response.writeHead(200, { 'Content-Type': mime['.json'], 'Cache-Control': 'no-store' });
        response.end(JSON.stringify(days));
      } catch {
        response.writeHead(502);
        response.end('GitHub calendar unavailable');
      }
      return;
    }
    if (pathname === '/api/github-oss') {
      try { const data=await mergedContributions(); response.writeHead(200,{'Content-Type':mime['.json'],'Cache-Control':'no-store'});response.end(JSON.stringify(data)); }
      catch {response.writeHead(200,{'Content-Type':mime['.json'],'Cache-Control':'no-store'});response.end(JSON.stringify({...githubSnapshot.oss,snapshot:true}));}
      return;
    }
    if (pathname === '/api/github-profile') {
      try {
        if (!profileCache || Date.now() > profileCache.expires) {
          profileCache = {expires:Date.now()+600000,promise:fetch('https://api.github.com/users/chaitanya-bhardwaj', {signal:AbortSignal.timeout(8000),headers:{'Accept':'application/vnd.github+json','User-Agent':'Chaitanya-portfolio'}}).then(async result=>{if(!result.ok)throw new Error('Unavailable');const data=await result.json();return {repos:data.public_repos};}).catch(error=>{profileCache=undefined;throw error;})};
        }
        const data = await profileCache.promise;
        response.writeHead(200,{'Content-Type':mime['.json'],'Cache-Control':'no-store'});response.end(JSON.stringify(data));
      } catch {response.writeHead(200,{'Content-Type':mime['.json'],'Cache-Control':'no-store'});response.end(JSON.stringify({...githubSnapshot.profile,snapshot:true}));}
      return;
    }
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
}).listen(port, host, () => {
  process.stdout.write('Local preview: http://127.0.0.1:' + port + '\n');
});
