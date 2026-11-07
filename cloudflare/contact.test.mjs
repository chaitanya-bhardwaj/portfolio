import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {test} from 'node:test';
import {handleContact} from './contact.mjs';

const origin = 'https://portfolio.example';
const params = {user_name: 'Demo', user_email: 'reply@example.com', message: 'Hello!'};

function setup(t) {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  db.exec(readFileSync(new URL('./migrations/0001_contact_quota.sql', import.meta.url), 'utf8'));
  const env = {
    PORTFOLIO_CONTACT_ORIGIN: origin,
    PORTFOLIO_EMAILJS_SERVICE_ID: 'test-service',
    PORTFOLIO_EMAILJS_TEMPLATE_ID: 'test-template',
    PORTFOLIO_EMAILJS_PUBLIC_KEY: 'test-public',
    PORTFOLIO_EMAILJS_PRIVATE_KEY: 'test-private',
    CONTACT_DB: {
      prepare: sql => ({bind: (...values) => ({sql, values})}),
      async batch(statements) {
        db.exec('BEGIN IMMEDIATE');
        try {
          const result = statements.map(({sql, values}) => {
            const query = db.prepare(sql);
            const numbered = sql.includes('?1');
            const args = numbered ? [Object.fromEntries(values.map((value, index) => [`?${index + 1}`, value]))] : values;
            return {success: true, meta: query.run(...args)};
          });
          db.exec('COMMIT');
          return result;
        } catch (error) {
          db.exec('ROLLBACK');
          throw error;
        }
      }
    }
  };
  const sent = [];
  let now = Date.UTC(2026, 0, 1);
  const options = {clock: () => now, async fetchImpl(url, init) {
    assert.equal(url, 'https://api.emailjs.com/api/v1.0/email/send');
    sent.push(JSON.parse(init.body));
    return new Response('OK');
  }};
  return {
    db, env, sent, advance: ms => { now += ms; },
    submit(ip, data = params, source = origin) {
      const request = new Request(`${origin}/api/contact`, {method: 'POST', headers: {
        'Content-Type': 'application/json', 'Origin': source, 'CF-Connecting-IP': ip,
        'X-Forwarded-For': '203.0.113.99'
      }, body: JSON.stringify(data)});
      return handleContact(request, env, options);
    }
  };
}

test('the Worker requires configuration, validates requests and limits simultaneous sends', async t => {
  const get = new Request(`${origin}/api/contact`);
  assert.deepEqual(await (await handleContact(get, {})).json(), {available: false});
  const app = setup(t);
  assert.deepEqual(await (await handleContact(get, app.env)).json(), {available: true});
  assert.equal((await app.submit('192.0.2.10', params, 'https://other.example')).status, 403);
  assert.equal((await app.submit('192.0.2.10', {...params, message: 'x'.repeat(33_000)})).status, 413);
  assert.equal(app.sent.length, 0);

  const results = await Promise.all([app.submit('2001:db8:5:4::1'), app.submit('2001:db8:5:4::2')]);
  assert.deepEqual(results.map(result => result.status).sort(), [200, 429]);
  for (let attempt = 3; attempt <= 4; attempt++) {
    app.advance(2000);
    assert.equal((await app.submit(`2001:db8:5:4::${attempt}`)).status, 200);
  }
  assert.equal((await app.submit('2001:db8:5:4::3', {...params, user_email: 'another@example.com'})).status, 429);
  assert.equal((await app.submit('2001:db8:5:6::1', {...params, user_email: 'REPLY@example.com'})).status, 429);
  assert.equal(app.sent.length, 3);
  assert.deepEqual(app.sent[0].template_params, params);
  assert.equal(app.sent[0].accessToken, 'test-private');
  const saved = app.db.prepare('SELECT ip, email FROM contact_attempts').get();
  assert.match(saved.ip, /^[a-f0-9]{64}$/);
  assert.match(saved.email, /^[a-f0-9]{64}$/);
});

test('the Worker applies site-wide quota to unrelated identities', async t => {
  const app = setup(t);
  const submit = n => app.submit(`2001:db8:${n.toString(16)}::1`, {...params, user_email: `reply${n}@example.com`});
  const day = 86_400_000;
  for (let n = 0; n < 150; n++) {
    if (n % 10 === 0 && n > 0) {
      assert.equal((await submit(n)).status, 429);
      app.advance(day);
    }
    assert.equal((await submit(n)).status, 200);
    app.advance(2000);
  }
  app.advance(day);
  assert.equal((await submit(150)).status, 429);
  assert.equal(app.sent.length, 150);
  app.advance(31 * day);
  assert.equal((await submit(150)).status, 200);
});

test('the contact form accepts configured aliases only on their own host', async t => {
  const app = setup(t);
  const pages = 'https://portfolio.pages.dev';
  const alias = 'https://portfolio.is-a.dev';
  app.env.PORTFOLIO_CONTACT_ADDITIONAL_ORIGINS = pages + ', ' + alias;

  function submit(host, source) {
    return handleContact(new Request(host + '/api/contact', {
      method: 'POST',
      headers: {'Origin': source, 'Content-Type': 'application/json'},
      body: '{}'
    }), app.env);
  }

  assert.equal((await submit(pages, pages)).status, 400);
  assert.equal((await submit(alias, alias)).status, 400);
  assert.equal((await submit(origin, pages)).status, 403);
  assert.equal((await submit('https://unlisted.example', 'https://unlisted.example')).status, 403);
});
