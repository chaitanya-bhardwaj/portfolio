import {emailConfig, isConfigured, maxBody, networkPrefix, quotaRules, quotaWindow, sendMessage, validateMessage} from '../tools/contact-common.mjs';

// A conditional insert checks and reserves all quotas atomically on the D1 primary.
const checks = quotaRules.map(({key, count}, index) => {
  const identity = key === 'ip' ? ' AND ip = ?1' : key === 'email' ? ' AND email = ?2' : '';
  return `NOT EXISTS (SELECT 1 FROM contact_attempts WHERE at > ?${index + 4}${identity} LIMIT 1 OFFSET ${count - 1})`;
});
const reserveSql = `INSERT INTO contact_attempts (ip, email, at) SELECT ?1, ?2, ?3 WHERE ${checks.join(' AND ')}`;

const json = (body, status = 200, headers = {}) => Response.json(body, {
  status, headers: {'Cache-Control': 'no-store', ...headers}
});

async function readText(request) {
  const reader = request.body?.getReader();
  if (!reader) return '';
  let length = 0;
  let text = '';
  const decoder = new TextDecoder();
  try {
    while (true) {
      const {done, value} = await reader.read();
      if (done) return text + decoder.decode();
      length += value.byteLength;
      if (length > maxBody) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(value, {stream: true});
    }
  } finally {
    reader.releaseLock();
  }
}

async function reserve(db, ip, email, privateKey, now) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(privateKey), {name: 'HMAC', hash: 'SHA-256'}, false, ['sign']);
  async function hash(value) {
    const bytes = new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(value)));
    return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  }
  const [ipHash, emailHash] = await Promise.all([hash(ip), hash(email.toLowerCase())]);
  const [, result] = await db.batch([
    db.prepare('DELETE FROM contact_attempts WHERE at <= ?').bind(now - quotaWindow),
    db.prepare(reserveSql).bind(ipHash, emailHash, now, ...quotaRules.map(rule => now - rule.window))
  ]);
  if (!result?.success) throw new Error('Could not reserve contact quota');
  return result.meta.changes === 1;
}

export async function handleContact(request, env, {fetchImpl = fetch, clock = Date.now} = {}) {
  const config = emailConfig(env);
  const available = Boolean(env.CONTACT_DB && isConfigured(config));
  if (request.method === 'GET') return json({available});
  if (request.method !== 'POST') return json({error: 'Method not allowed.'}, 405, {Allow: 'GET, POST'});
  if (!available) return json({error: 'Sending from this site is currently unavailable.'}, 503);
  const origin = request.headers.get('Origin');
  const additionalOrigins = env.PORTFOLIO_CONTACT_ADDITIONAL_ORIGINS?.split(',').map(value => value.trim()) ?? [];
  if (origin !== new URL(request.url).origin || (origin !== config.origin && !additionalOrigins.includes(origin))) return json({error: 'Use the portfolio contact form to send this message.'}, 403);
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type') || '')) {
    return json({error: 'Send the message as JSON.'}, 415);
  }

  let text;
  try { text = await readText(request); }
  catch { return json({error: 'This message could not be read.'}, 400); }
  if (text === null) return json({error: 'This message is too large.'}, 413);
  const {params, status, error} = validateMessage(text);
  if (!params) return json({error}, status);

  try {
    const ip = networkPrefix(request.headers.get('CF-Connecting-IP'));
    if (!await reserve(env.CONTACT_DB, ip, params.user_email, config.privateKey, clock())) {
      return json({error: 'The site’s sending limit has been reached. Try again later or use your email app.'}, 429);
    }
  } catch {
    return json({error: 'Sending from this site is temporarily unavailable.'}, 503);
  }

  try {
    if (await sendMessage(config, params, fetchImpl)) return json({sent: true});
  } catch {
    // The provider may have accepted the request, so keep the quota reservation.
  }
  return json({error: 'Couldn’t confirm delivery. Your draft is still available.'}, 502);
}
