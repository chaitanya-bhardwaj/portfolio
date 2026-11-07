import assert from 'node:assert/strict';
import {chromium} from './tooling/node_modules/playwright-core/index.mjs';

const base = 'http://127.0.0.1:8771/';
const endpoint = 'https://api.emailjs.com/api/v1.0/email/send';
const recipient = 'chaitanya.2502051805@muj.manipal.edu';
const browser = await chromium.launch({
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless: true
});

try {
  const context = await browser.newContext({viewport: {width: 320, height: 740}, isMobile: true, hasTouch: true, serviceWorkers: 'block'});
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const form = page.locator('.contact-form');
  const name = form.getByLabel('Name', {exact: true});
  const email = form.getByLabel('Email', {exact: true});
  const message = form.getByLabel('Project / Message', {exact: true});
  const status = form.getByRole('status');
  const open = form.getByRole('link', {name: 'Open in email app'});
  const copy = form.getByRole('button', {name: 'Copy email draft'});
  const prepare = form.getByRole('button', {name: 'Prepare email'});
  const send = form.locator('[data-send-email]');
  const body = 'Line one + & ? # %\nLine two: caf\u00e9 \ud83d\ude00\nBcc: unwanted@example.com';

  const waitForStatus = text => status.getByText(text, {exact: false}).waitFor();
  const focusedField = () => page.evaluate(() => document.activeElement.id);
  const fillContact = async () => {
    await name.fill('  Demo & Co  ');
    await email.fill('tester+qa@example.com');
    await message.fill(body);
  };

  // Replace all provider requests with local browser fixtures. No test email leaves this browser.
  let requestCount = 0;
  let responseMode = 'error';
  let payload;
  let releaseResponse;
  let notifyPendingRequest;
  const pendingRequest = new Promise(resolve => { notifyPendingRequest = resolve; });
  await context.route(endpoint, async route => {
    requestCount++;
    payload = route.request().postDataJSON();
    if (responseMode === 'hold') await new Promise(resolve => {
      releaseResponse = resolve;
      notifyPendingRequest();
    });
    if (responseMode === 'offline') return route.abort('internetdisconnected');
    await route.fulfill({status: responseMode === 'error' ? 429 : 200, body: 'Fixture', headers: {'Access-Control-Allow-Origin': '*'}});
  });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {value: {writeText: async text => {
      if (window.denyTestClipboard) throw new Error('Clipboard denied');
      window.copiedTestDraft = text;
    }}});
  });
  await page.goto(base);
  assert.equal(await page.getByRole('link', {name: 'Write me \u2192', exact: true}).getAttribute('href'), `mailto:${recipient}`);
  await prepare.tap();
  assert.equal(await focusedField(), 'sender-name');
  await fillContact();
  await email.fill('bad-address');
  await prepare.tap();
  assert.equal(await focusedField(), 'sender-email');
  await email.fill('tester+qa@example.com');
  await name.fill('   ');
  await prepare.tap();
  assert.equal(await focusedField(), 'sender-name');
  await name.fill('  Demo & Co  ');
  await message.fill(' \n ');
  await prepare.tap();
  assert.equal(await focusedField(), 'sender-message');
  await message.fill(body);
  await prepare.tap();
  assert.equal(await send.isVisible(), true);
  assert.equal(await send.isDisabled(), true, 'in-page sending needs a provider configuration');
  const url = new URL(await open.getAttribute('href'));
  assert.equal(url.pathname, recipient);
  assert.equal(url.searchParams.get('subject'), 'Portfolio enquiry from Demo & Co');
  assert.equal(url.searchParams.get('body').replaceAll('\r\n', '\n'), `Name: Demo & Co\nEmail: tester+qa@example.com\n\n${body}`);
  assert.deepEqual([...url.searchParams.keys()], ['subject', 'body']);
  await copy.tap();
  await waitForStatus('Draft copied.');
  assert.match(await page.evaluate(() => window.copiedTestDraft), /Bcc: unwanted@example.com$/);
  await page.evaluate(() => { window.denyTestClipboard = true; });
  await copy.tap();
  assert.match(await form.getByLabel('Copy this draft into your email app').inputValue(), /tester\+qa@example.com/);
  await message.fill('x'.repeat(4000));
  assert.equal(await copy.isVisible(), false, 'editing hides stale draft');
  await prepare.tap();
  const longUrl = new URL(await open.getAttribute('href'));
  assert.equal(longUrl.searchParams.has('body'), false, 'long drafts use the copy action for the message body');
  assert.match(await form.locator('[data-draft-note]').innerText(), /Copy the full draft/);
  await copy.tap();
  assert.ok((await form.getByLabel('Copy this draft into your email app').inputValue()).endsWith('x'.repeat(4000)));
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  assert.equal(requestCount, 0);

  await page.route(base, async route => {
    const response = await route.fetch();
    const html = (await response.text()).replace('class="contact-form"', 'class="contact-form" data-service-id="test-service" data-template-id="test-template" data-public-key="test-public"');
    await route.fulfill({response, body: html});
  });
  await page.reload();
  await fillContact();
  assert.equal(await send.isVisible(), false);
  await prepare.tap();
  await waitForStatus('Choose how to send it');
  assert.equal(await open.isVisible(), true);
  assert.equal(await send.isEnabled(), true);
  assert.equal(await send.isVisible(), true);
  assert.equal(requestCount, 0, 'preparation alone never contacts the provider');
  await send.tap();
  await waitForStatus('confirm delivery');
  assert.equal(await message.inputValue(), body, 'provider error preserves input');
  assert.equal(await copy.isVisible(), true);
  responseMode = 'offline';
  await send.tap();
  await waitForStatus('confirm delivery');
  assert.equal(await message.inputValue(), body, 'network failure preserves input');
  responseMode = 'hold';
  await send.tap();
  await waitForStatus('Sending your message');
  assert.equal(await send.isDisabled(), true);
  assert.equal(await message.getAttribute('readonly'), '');
  await pendingRequest;
  await send.evaluate(button => button.dispatchEvent(new Event('click', {bubbles: true})));
  assert.equal(await prepare.isDisabled(), true);
  assert.equal(await open.getAttribute('aria-disabled'), 'true');
  assert.equal(requestCount, 3, 'pending send blocks repeat submit');
  releaseResponse();
  await waitForStatus('Message sent');
  assert.equal(await message.inputValue(), '');
  assert.equal(await send.isVisible(), false, 'successful send closes the delivery choices');
  assert.equal(await open.isVisible(), false);
  assert.deepEqual(payload, {service_id: 'test-service', template_id: 'test-template', user_id: 'test-public', template_params: {user_name: 'Demo & Co', user_email: 'tester+qa@example.com', message: body}});
  assert.deepEqual(errors, []);
  const noJs = await browser.newPage({javaScriptEnabled: false});
  await noJs.goto(base);
  assert.equal(await noJs.locator('.contact-form').isVisible(), false);
  assert.equal(await noJs.getByRole('link', {name: 'Write me \u2192', exact: true}).isVisible(), true);
  console.log('PASS: prepare shows both delivery choices without sending, required and invalid input, whitespace, special characters and Unicode, max-length draft, clipboard allowed/denied, stale draft, mobile width, mocked provider success/429/offline and duplicate-submit guard, no-JavaScript contact fallback.');
} finally {
  await browser.close();
}
