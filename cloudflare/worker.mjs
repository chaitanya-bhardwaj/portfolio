import {readCalendar} from '../tools/github-calendar.mjs';
import {collectMerged} from '../tools/github-merged.mjs';
import {handleContact} from './contact.mjs';
import githubSnapshot from '../tools/github-snapshot.json';

const snapshots = {
  '/api/github-profile': githubSnapshot.profile,
  '/api/github-oss': githubSnapshot.oss
};

async function github(path, env) {
  const headers = {'Accept': 'application/vnd.github+json', 'User-Agent': 'Chaitanya-portfolio'};
  if (env.GITHUB_TOKEN) headers.Authorization = `Bearer ${env.GITHUB_TOKEN}`;
  const response = await fetch(`https://api.github.com/${path}`, {headers, signal: AbortSignal.timeout(8000)});
  if (!response.ok) throw new Error('GitHub unavailable');
  return response.json();
}

async function githubResponse(url, env, context) {
  const year = url.pathname === '/api/github-contributions' ? url.searchParams.get('year') || '' : '';
  if (year && (!/^20\d{2}$/.test(year) || Number(year) < 2020 || Number(year) > new Date().getFullYear())) {
    return Response.json({error: 'Invalid year'}, {status: 400});
  }
  const snapshot = snapshots[url.pathname];
  if (snapshot && !env.GITHUB_TOKEN) return Response.json({...snapshot, snapshot: true});
  const key = new URL(url.pathname, url.origin);
  if (year) key.searchParams.set('year', year);
  const cached = await caches.default.match(key.href);
  if (cached) return cached;
  try {
    let data;
    switch (url.pathname) {
      case '/api/github-contributions': data = await readCalendar(year); break;
      case '/api/github-oss': data = await collectMerged(path => github(path, env)); break;
      case '/api/github-profile': data = {repos: (await github('users/chaitanya-bhardwaj', env)).public_repos}; break;
      default: return Response.json({error: 'Not found'}, {status: 404});
    }
    const response = Response.json(data, {headers: {'Cache-Control': 'public, max-age=600'}});
    context.waitUntil(caches.default.put(key.href, response.clone()).catch(() => {}));
    return response;
  } catch {
    if (snapshot) return Response.json({...snapshot, snapshot: true});
    return Response.json({error: 'GitHub temporarily unavailable'}, {status: 502});
  }
}

export default {
  fetch(request, env, context) {
    const url = new URL(request.url);
    if (url.pathname === '/api/contact') return handleContact(request, env);
    if (url.pathname.startsWith('/api/github-') && request.method === 'GET') return githubResponse(url, env, context);
    if (url.pathname.startsWith('/api/')) return Response.json({error: 'Not found'}, {status: 404});
    return env.ASSETS.fetch(request);
  }
};
