import assert from 'node:assert/strict';
import {mkdtemp, rm, rmdir} from 'node:fs/promises';
import {createServer} from 'node:http';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {test} from 'node:test';
import {createContactHandler} from './contact.mjs';

const origin = 'https://portfolio.example';
const day = 86_400_000;
const config = {origin, serviceId: 'test-service', templateId: 'test-template', publicKey: 'test-public', privateKey: 'test-private'};
const message = {user_name: '  Demo  ', user_email: 'visitor@example.com', message: ' Hello! '};

async function fixture(t, {file = ':memory:', trustProxy = false, providerStatus = 200} = {}) {
  const db = new DatabaseSync(file);
  let now = Date.UTC(2026, 0, 1);
  const calls = [];
  const handler = createContactHandler({
    config: {...config, trustProxy}, db, clock: () => now,
    fetchImpl: async (_url, options) => {
      calls.push(JSON.parse(options.body));
      return new Response('fixture', {status: providerStatus});
    }
  });
  const server = createServer(handler);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => {
    await new Promise(resolve => server.close(resolve));
    db.close();
  });
  const url = `http://127.0.0.1:${server.address().port}/api/contact`;
  return {
    db, calls, url, advance: ms => { now += ms; },
    send: (body = message, headers = {}) => fetch(url, {
      method: 'POST', headers: {Origin: origin, 'Content-Type': 'application/json', ...headers}, body: JSON.stringify(body)
    })
  };
}

test('bad input and other origins never use the provider', async t => {
  const api = await fixture(t);
  assert.deepEqual(await (await fetch(api.url)).json(), {available: true});
  assert.equal((await api.send(message, {Origin: 'https://other.example'})).status, 403);
  assert.equal((await api.send(message, {'Content-Type': 'text/plain'})).status, 415);
  assert.equal((await api.send({...message, user_email: 'x@ex.com\r\nBcc: x@ex.com'})).status, 400);
  assert.equal((await api.send({...message, message: '   '})).status, 400);
  assert.equal((await api.send({...message, message: 'x'.repeat(4001)})).status, 400);
  assert.equal((await api.send({...message, message: 'x'.repeat(33_000)})).status, 413);
  assert.equal(api.calls.length, 0);
  assert.equal((await api.send({...message, service_id: 'spoofed'})).status, 200);
  assert.deepEqual(api.calls[0], {
    service_id: 'test-service', template_id: 'test-template', user_id: 'test-public', accessToken: 'test-private',
    template_params: {...message, user_name: 'Demo', message: 'Hello!'}
  });
});

test('connection limits ignore spoofed forwarded IPs and changing addresses', async t => {
  const api = await fixture(t);
  const [first, simultaneous] = await Promise.all([api.send(), api.send()]);
  assert.deepEqual([first.status, simultaneous.status].sort(), [200, 429]);
  const sameConnection = n => api.send({...message, user_email: `other${n}@example.com`}, {'X-Forwarded-For': `203.0.113.${n}`});
  for (let n = 2; n <= 3; n++) {
    api.advance(2000);
    assert.equal((await sameConnection(n)).status, 200);
  }
  const retry = await sameConnection(4);
  assert.equal(retry.status, 429);
  assert.equal(retry.headers.get('Retry-After'), '56');
  api.advance(56_000);
  assert.equal((await sameConnection(4)).status, 200);
  api.advance(2000);
  assert.equal((await sameConnection(5)).status, 200);
  api.advance(60_000);
  assert.equal((await sameConnection(6)).status, 429);
  api.advance(day);
  assert.equal((await sameConnection(6)).status, 200);
  assert.equal(api.calls.length, 6);
});

test('IPv6 address rotation and changing networks do not bypass identity limits', async t => {
  const api = await fixture(t, {trustProxy: true, providerStatus: 500});
  const forwarded = address => ({'X-Forwarded-For': `192.0.2.10, ${address}`});
  assert.equal((await api.send(message, forwarded('2001:db8:1:2::1'))).status, 502);
  for (let attempt = 2; attempt <= 3; attempt++) {
    api.advance(2000);
    assert.equal((await api.send(message, forwarded(`2001:db8:1:2::${attempt}`))).status, 502);
  }
  assert.equal((await api.send({...message, user_email: 'other@example.com'}, forwarded('2001:db8:1:2::5'))).status, 429);
  assert.equal((await api.send({...message, user_email: 'VISITOR@example.com'}, forwarded('2001:db8:1:3::1'))).status, 429);
  assert.equal(api.calls.length, 3);
});

test('global budgets persist and constrain distinct identities', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'portfolio-contact-'));
  const file = join(dir, 'quota.sqlite');
  t.after(async () => {
    await rm(file, {force: true});
    await rmdir(dir);
  });
  await t.test('all handlers share the quota file', async t => {
    const api = await fixture(t, {file, trustProxy: true});
    const send = (api, n) => api.send({...message, user_email: `visitor${n}@example.com`}, {'X-Forwarded-For': `2001:db8:${n.toString(16)}::1`});
    for (let n = 0; n < 10; n++) {
      assert.equal((await send(api, n)).status, 200);
      api.advance(2000);
    }
    const second = await fixture(t, {file, trustProxy: true});
    second.advance(20_000);
    assert.equal((await send(second, 10)).status, 429);
    assert.equal(second.calls.length, 0);
    for (let n = 10; n < 150; n++) {
      if (n % 10 === 0) second.advance(day);
      assert.equal((await send(second, n)).status, 200);
      second.advance(2000);
    }
    second.advance(day);
    assert.equal((await send(second, 150)).status, 429);
    assert.equal(second.calls.length, 140);
    second.advance(31 * day);
    assert.equal((await send(second, 150)).status, 200);
  });
});
