const minute = 60_000;
const day = 1440 * minute;
export const quotaWindow = 31 * day;
export const maxBody = 32 * 1024;

export const quotaRules = [
  {key: 'ip', count: 1, window: minute}, {key: 'email', count: 1, window: minute},
  {key: 'ip', count: 3, window: day}, {key: 'email', count: 3, window: day},
  {count: 1, window: 2000}, {count: 10, window: day}, {count: 150, window: quotaWindow}
];

export function networkPrefix(address) {
  const normalized = address?.toLowerCase() || '';
  const mapped = normalized.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped) return mapped[1];
  if (/^\d+\.\d+\.\d+\.\d+$/.test(normalized)) return normalized;
  if (!/^[a-f0-9:.]+$/.test(normalized)) return 'unknown';
  let canonical;
  try { canonical = new URL(`http://[${normalized}]/`).hostname.slice(1, -1); }
  catch { return 'unknown'; }
  const [before, after] = canonical.split('::');
  const prefix = before ? before.split(':') : [];
  if (after !== undefined) {
    const suffix = after ? after.split(':') : [];
    prefix.push(...Array(8 - prefix.length - suffix.length).fill('0'), ...suffix);
  }
  if (prefix.slice(0, 6).join(':') === '0:0:0:0:0:ffff') {
    const value = Number.parseInt(prefix[6], 16) * 65536 + Number.parseInt(prefix[7], 16);
    return [24, 16, 8, 0].map(shift => (value >>> shift) & 255).join('.');
  }
  return `${prefix.slice(0, 4).join(':')}/64`;
}

export function validateMessage(text) {
  let data;
  try { data = JSON.parse(text); }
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

export async function sendMessage(config, params, fetchImpl = fetch) {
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
  return result.ok;
}

export function emailConfig(env) {
  return {
    serviceId: env.PORTFOLIO_EMAILJS_SERVICE_ID?.trim(),
    templateId: env.PORTFOLIO_EMAILJS_TEMPLATE_ID?.trim(),
    publicKey: env.PORTFOLIO_EMAILJS_PUBLIC_KEY?.trim(),
    privateKey: env.PORTFOLIO_EMAILJS_PRIVATE_KEY?.trim(),
    origin: env.PORTFOLIO_CONTACT_ORIGIN?.trim()
  };
}

export function isConfigured({serviceId, templateId, publicKey, privateKey, origin}) {
  return [serviceId, templateId, publicKey, privateKey, origin].every(Boolean);
}
