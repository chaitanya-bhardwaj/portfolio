import {createHmac} from 'node:crypto';
import {isIP, SocketAddress} from 'node:net';
import {resolve, relative, isAbsolute, sep} from 'node:path';

const minute = 60_000;
const day = 1440 * minute;
const quotaWindow = 31 * day;
const maxBody = 32 * 1024;

function json(response, status, body, headers = {}) {
  response.writeHead(status, {'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers});
  response.end(JSON.stringify(body));
}

function networkIdentity(request, trustProxy) {
  // Only trust the last value when the sole, trusted proxy appends the client IP.
  const forwarded = request.headers['x-forwarded-for']?.split(',').at(-1)?.trim();
  const address = (trustProxy && isIP(forwarded || '') ? forwarded : request.socket.remoteAddress || '').toLowerCase();
  const mapped = address.replace(/^::ffff:/, '');
  if (isIP(mapped) === 4) return mapped;
  if (isIP(address) !== 6) return 'unknown';
  const canonical = new SocketAddress({address, family: 'ipv6'}).address;
  const [before, after] = canonical.split('::');
  const prefix = before ? before.split(':') : [];
  if (after !== undefined) {
    const suffix = after ? after.split(':') : [];
    prefix.push(...Array(8 - prefix.length - suffix.length).fill('0'), ...suffix);
  }
  return `${prefix.slice(0, 4).join(':')}/64`;
}

function prepareLimits(db) {
  db.exec(`
    PRAGMA busy_timeout = 2000;
    CREATE TABLE IF NOT EXISTS contact_attempts (ip TEXT NOT NULL, email TEXT NOT NULL, at INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS contact_attempts_at ON contact_attempts(at);
  `);
  const clean = db.prepare('DELETE FROM contact_attempts WHERE at <= ?');
  const recent = db.prepare('SELECT ip, email, at FROM contact_attempts ORDER BY at');
  const insert = db.prepare('INSERT INTO contact_attempts (ip, email, at) VALUES (?, ?, ?)');

  return (ip, email, now) => {
    db.exec('BEGIN IMMEDIATE');
    try {
      clean.run(now - quotaWindow);
      const attempts = recent.all();
      const byIp = attempts.filter(item => item.ip === ip);
      const byEmail = attempts.filter(item => item.email === email);
      const limits = [
        [byIp, 1, minute], [byEmail, 1, minute],
        [byIp, 3, day], [byEmail, 3, day],
        [attempts, 1, 2000], [attempts, 10, day], [attempts, 150, quotaWindow]
      ];
      let retryAfter = 0;
      for (const [rows, limit, window] of limits) {
        const boundary = rows.at(-limit);
        if (boundary) retryAfter = Math.max(retryAfter, Math.ceil((boundary.at + window - now) / 1000));
      }
      // Reserve before contacting the provider. An uncertain result may still count against its quota.
      if (!retryAfter) insert.run(ip, email, now);
      db.exec('COMMIT');
      return retryAfter;
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  };
}

async function readMessage(request) {
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers['content-type'] || '')) {
    return {status: 415, error: 'Send the message as JSON.'};
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of request.iterator({destroyOnReturn: false})) {
    size += chunk.length;
    if (size > maxBody) return {status: 413, error: 'This message is too large.'};
    chunks.push(chunk);
  }
  let data;
  try { data = JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { return {status: 400, error: 'This message could not be read.'}; }

  const {user_name: name, user_email: email, message} = data ?? {};
  if (![name, email, message].every(value => typeof value === 'string' && value.trim()) ||
      name.length > 120 || /[\r\n\x00]/.test(name) ||
      email.length > 254 || !/^[^\s@,;<>"\\\x00-\x1f\x7f]+@[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?\.[a-z]{2,}$/i.test(email) ||
      message.length > 4000 || message.includes('\x00')) {
    return {status: 400, error: 'Check the name, reply email, and message.'};
  }
  return {params: {user_name: name.trim(), user_email: email, message: message.trim()}};
}

export function createContactHandler({config, db, fetchImpl = fetch, clock = Date.now} = {}) {
  const reserve = db ? prepareLimits(db) : null;
  const hash = value => createHmac('sha256', config.privateKey).update(value).digest('hex');
  return async (request, response) => {
    if (request.method === 'GET') return json(response, 200, {available: Boolean(reserve)});
    if (request.method !== 'POST') return json(response, 405, {error: 'Method not allowed.'}, {Allow: 'GET, POST'});
    if (!reserve) return json(response, 503, {error: 'Sending from this site is currently unavailable.'});
    if (request.headers.origin !== config.origin) return json(response, 403, {error: 'Use the portfolio contact form to send this message.'});

    const {params, status, error} = await readMessage(request);
    if (!params) {
      if (status === 413) request.resume();
      return json(response, status, {error}, status === 413 ? {Connection: 'close'} : {});
    }
    const ip = hash(networkIdentity(request, config.trustProxy));
    const email = hash(params.user_email.toLowerCase());
    try {
      const retry = reserve(ip, email, clock());
      if (retry) return json(response, 429, {error: 'The site’s sending limit has been reached. Try again later or use your email app.'}, {'Retry-After': retry});
    } catch {
      return json(response, 503, {error: 'Sending from this site is temporarily unavailable.'});
    }

    try {
      const result = await fetchImpl('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          service_id: config.serviceId,
          template_id: config.templateId,
          user_id: config.publicKey,
          accessToken: config.privateKey,
          template_params: params
        }),
        signal: AbortSignal.timeout(10000)
      });
      if (result.body) await result.body.cancel();
      if (result.ok) return json(response, 200, {sent: true});
    } catch {
      // Keep the reservation if the provider may have accepted the request.
    }
    return json(response, 502, {error: 'Couldn’t confirm delivery. Your draft is still available.'});
  };
}

export async function contactFromEnvironment(env, siteRoot) {
  const config = {
    serviceId: env.PORTFOLIO_EMAILJS_SERVICE_ID?.trim(),
    templateId: env.PORTFOLIO_EMAILJS_TEMPLATE_ID?.trim(),
    publicKey: env.PORTFOLIO_EMAILJS_PUBLIC_KEY?.trim(),
    privateKey: env.PORTFOLIO_EMAILJS_PRIVATE_KEY?.trim(),
    origin: env.PORTFOLIO_CONTACT_ORIGIN?.trim(),
    trustProxy: env.PORTFOLIO_CONTACT_TRUST_PROXY === '1'
  };
  const path = env.PORTFOLIO_CONTACT_DB?.trim();
  if (![config.serviceId, config.templateId, config.publicKey, config.privateKey, config.origin, path].every(Boolean)) {
    return createContactHandler();
  }
  if (new URL(config.origin).origin !== config.origin || !/^https?:\/\//.test(config.origin)) {
    throw new Error('PORTFOLIO_CONTACT_ORIGIN must be an exact HTTP(S) origin.');
  }
  const database = resolve(path);
  const fromSite = relative(siteRoot, database);
  if (path === ':memory:' || (!isAbsolute(fromSite) && fromSite !== '..' && !fromSite.startsWith(`..${sep}`))) {
    throw new Error('PORTFOLIO_CONTACT_DB must be a persistent file outside the public site directory.');
  }
  const {DatabaseSync} = await import('node:sqlite');
  return createContactHandler({config, db: new DatabaseSync(database)});
}
