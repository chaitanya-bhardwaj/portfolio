const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { spawn, execFileSync } = require('node:child_process');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const base = 'http://127.0.0.1:8876/';
const out = 'review/previews/';
const old = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-baseline-'));
for (const name of execFileSync('git', ['ls-tree', '--name-only', '98e9fe1:site'], { encoding: 'utf8' }).trim().split(/\r?\n/)) {
  fs.writeFileSync(path.join(old, name), execFileSync('git', ['show', '98e9fe1:site/' + name]));
}
const servers = [spawn(process.execPath, ['tools/serve.mjs', '8876']), spawn(process.execPath, ['tools/serve.mjs', '8877', old])];
const ready = server => new Promise((resolve, reject) => {
  server.stdout.once('data', resolve);
  server.once('exit', code => reject(Error('Local server exited: ' + code)));
});
const widths = [360, 390, 768, 1024, 1440];
const routes = ['', 'cortex', 'duet', 'summitsphere', 'oracle-bot'];

async function main() {
  await Promise.all(servers.map(ready));
  const browser = await chromium.launch({ executablePath: process.env.EDGE_PATH, headless: true });
  try {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    await context.route('https://api.github.com/**', route => route.abort());
    const page = await context.newPage();
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      for (const route of routes) {
        assert.equal((await page.goto(base + route)).status(), 200);
        assert.equal(await page.locator('h1').count(), 1);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
        assert.equal(overflow, false, route + ' at ' + width);
        const internal = await page.locator('a[href]').evaluateAll(links => links.map(link => link.href));
        for (const target of new Set(internal.filter(url => url.startsWith(base)))) {
          if (target.startsWith(page.url() + '#')) {
            assert.ok(await page.locator(new URL(target).hash).count(), target);
          } else {
            assert.ok((await page.request.get(target)).ok(), target);
          }
        }
        if (route === '' || route === 'cortex') {
          assert.ok(await page.locator('.artifact img').evaluate(img => img.complete && img.naturalWidth > 0));
          await page.screenshot({ path: out + (route || 'home') + '-' + width + '.png', fullPage: true });
        } else if (width === 390 || width === 1440) {
          await page.screenshot({ path: out + route + '-' + width + '.png', fullPage: true });
        }
      }
    }
    await page.goto(base);
    await page.keyboard.press('Tab');
    assert.ok(await page.locator('.skip').evaluate(el => el.matches(':focus-visible')));
    await page.keyboard.press('Enter');
    assert.equal(new URL(page.url()).hash, '#main');
    await page.goto(base + 'cortex.html');
    assert.equal(await page.locator('.step-controls button').first().evaluate(el => getComputedStyle(el).transitionDuration), '0s');
    for (let i = 0; i < 4; i++) {
      const button = page.locator('[data-step="' + i + '"]');
      await button.focus();
      assert.ok(await button.evaluate(el => el.matches(':focus-visible') && getComputedStyle(el).outlineStyle !== 'none'));
      await page.keyboard.press('Space');
      assert.equal(await button.getAttribute('aria-pressed'), 'true');
      assert.ok(await page.locator('#step-' + i).isVisible());
      assert.equal(await page.locator('.step-panel:visible').count(), 1);
      assert.equal(await page.locator('.runtime-map [aria-current]').count(), 1);
    }
    const downloadPromise = page.waitForEvent('download');
    await page.locator('[data-resume]').click();
    const download = await downloadPromise;
    assert.equal(download.suggestedFilename(), 'Chaitanya Bhardwaj Resume.docx');
    const expected = fs.readFileSync('resume/current.docx');
    const file = path.join(old, 'downloaded.docx');
    await download.saveAs(file);
    assert.ok(fs.readFileSync(file).equals(expected), 'Browser download differs from the current résumé');
    const response = await page.request.get(base + 'resume-data.bin');
    assert.ok((await response.body()).equals(expected), 'Server résumé differs from the current résumé');

    const touch = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const mobile = await touch.newPage();
    await mobile.goto(base + 'cortex');
    for (const button of await mobile.locator('[data-step]').all()) {
      assert.ok((await button.boundingBox()).height >= 44);
      await button.tap();
      assert.equal(await button.getAttribute('aria-pressed'), 'true');
    }
    await touch.close();

    const noJS = await browser.newContext({ javaScriptEnabled: false });
    const fallback = await noJS.newPage();
    await fallback.goto(base + 'cortex');
    assert.equal(await fallback.locator('.step-panel:visible').count(), 4);
    assert.equal(await fallback.locator('.step-controls').isVisible(), false);
    await noJS.close();

    await page.goto(base);
    assert.match(await page.locator('[data-stars]').textContent(), /snapshot/);
    await page.getByRole('button', { name: 'Load latest merged PRs' }).click();
    await page.getByText('GitHub is unavailable.', { exact: false }).waitFor();
    await context.unroute('https://api.github.com/**');
    await context.route('https://api.github.com/**', route => route.fulfill({ json: route.request().url().includes('/repos/') ?
      { stargazers_count: 42 } : { items: [{ html_url: 'https://github.com/x1-xh/cortex/pull/39', title: 'Verified test item' }, { html_url: 'https://example.com/project/pull/1', title: 'Invalid host' }] } }));
    await page.goto(base);
    await page.getByText('42 GitHub stars').waitFor();
    await page.getByRole('button', { name: 'Load latest merged PRs' }).click();
    await page.getByText('Verified test item').waitFor();
    assert.equal(await page.getByText('Invalid host').count(), 0);
    assert.equal(await page.locator('a[href^="mailto:"]').count(), 1);

    for (const direction of ['editorial', 'exhibit', 'notebook']) {
      for (const width of [390, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(pathToFileURL(path.resolve('review/concepts/index.html')).href + '?direction=' + direction);
        assert.ok(await page.locator('#' + direction).isVisible());
        await page.screenshot({ path: out + direction + '-' + width + '.png', fullPage: true });
      }
    }

    const perf = {};
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const [name, origin] of [['before', 'http://127.0.0.1:8877/'], ['after', base]]) {
      perf[name] = [];
      for (let run = 0; run < 5; run++) {
        await page.goto(origin + '?run=' + run);
        perf[name].push(await page.evaluate(() => ({
          domContentLoadedMs: Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd),
          htmlBytes: performance.getEntriesByType('navigation')[0].decodedBodySize
        })));
      }
    }
    fs.writeFileSync('review/local-performance.json', JSON.stringify(perf, null, 2) + '\n');
    console.log('Passed 25 route/viewport combinations, keyboard, touch, reduced motion, JavaScript-free fallback, GitHub success and failure, local links, and byte-exact résumé download.');
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => {
  for (const server of servers) server.kill();
  fs.rmSync(old, { recursive: true, force: true });
});
