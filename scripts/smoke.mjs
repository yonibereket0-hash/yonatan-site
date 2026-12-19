import { chromium } from 'playwright-core';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const axe = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const errors = [];
const report = (label, error) => {
  errors.push(label + ': ' + error);
  console.error(errors.at(-1));
};
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] });
const server = spawn(process.execPath, ['server.js'], {
  windowsHide: true,
  env: { ...process.env, PORT: '0' },
});
try {
  const [message] = await once(server.stdout, 'data');
  const origin = message.toString().trim().split(' ').at(-1);
  const page = await browser.newPage();
  await page.addInitScript({ content: axe });
  page.setDefaultTimeout(30000);
  page.on('pageerror', (e) => report('page error', e.message));
  page.on('console', (m) => {
    if (/content security policy/i.test(m.text())) report('CSP', m.text());
  });
  const $ = (s) => page.locator(s).first();
  const click = (s) => $(s).click();
  const key = (k) => page.keyboard.press(k);
  async function check(label) {
    await page.evaluate(() => document.fonts.ready);
    const info = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - innerWidth,
      headings: document.querySelectorAll('h1').length,
      missing: [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src),
    }));
    if (info.overflow > 1 || info.headings !== 1 || info.missing.length) report(label, JSON.stringify(info));
    if (label.endsWith('work') || label.endsWith('home')) {
      await $('.showroom').scrollIntoViewIfNeeded();
      await $('.views').waitFor();
      assert.equal(await page.locator('.showroom .device-frame:visible').count(), 2, label);
      assert.equal(await $('.phone-topline').innerText(), '9:41', label);
      assert.ok((await $('.phone-battery').isVisible()) && (await $('.phone-nav span').isVisible()), label);
      await page
        .locator('.showroom img:visible')
        .evaluateAll((imgs) => Promise.all(imgs.map((i) => i.decode())));
    }
    if (process.env.SHOTS)
      await page.screenshot({ path: process.env.SHOTS + '/' + label + '.jpg', fullPage: true, quality: 78 });
    const issues = await page.evaluate(async () => {
      const result = await window.axe.run({
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
      });
      return result.violations.map(
        (v) => v.id + ' ' + v.nodes.map((n) => n.target + ' ' + n.failureSummary).join(', ')
      );
    });
    if (issues.length) report(label, issues.join(' | '));
  }
  async function menu() {
    const button = $('.nav-toggle');
    await button.focus();
    await key('Enter');
    assert.ok(await $('#navigation a').evaluate((a) => a === document.activeElement));
    await key('Shift+Tab');
    await key('Shift+Tab');
    assert.ok(await $('#navigation a:last-child').evaluate((a) => a === document.activeElement));
    await key('Tab');
    await key('Escape');
    assert.ok(await button.evaluate((a) => a === document.activeElement));
    assert.equal(await button.getAttribute('aria-expanded'), 'false');
    await key('Enter');
  }
  for (const width of [375, 430, 768, 1440]) {
    const phone = width <= 820;
    await page.setViewportSize({ width, height: phone ? 844 : 950 });
    await page.goto(origin);
    await page.waitForLoadState('load');
    await key('Tab');
    await key('Enter');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'main-content');
    await $('.model canvas').waitFor();
    await $('.model').focus();
    await key('ArrowRight');
    await $('.rotate').focus();
    await key('Space');
    assert.equal(await $('.rotate').getAttribute('aria-pressed'), 'true');
    await check(width + '-home');
    await key('Enter');
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    if (phone) await menu();
    await click('#navigation a[href="/work"]');
    await $('.views').waitFor();
    await check(width + '-work');
    for (const n of [2, 3, 4, 1]) {
      await click('.views button:nth-child(' + n + ')');
      assert.equal(await $('.views button:nth-child(' + n + ')').getAttribute('aria-pressed'), 'true');
      if (n !== 1) await $('.shot picture:not([hidden]) img').evaluate((i) => i.decode());
    }
    for (const slug of ['about', 'product-development', 'product-scoping', 'process', 'start-a-project']) {
      if (slug === 'process' && phone) await menu();
      await click('a[href="/' + slug + '"]:visible');
      await page.waitForURL(origin + '/' + slug);
      if (slug === 'start-a-project') await $('#contact-form').waitFor();
      await check(width + '-' + slug);
    }
    await click('.submit-button');
    assert.equal(await $('#inq-name').getAttribute('aria-invalid'), 'true');
    await $('#inq-name').fill('Ava');
    await $('#inq-email').fill('ava@example.com');
    await click('[data-inquiry-example=debug]');
    let wrong = true;
    await page.route('**/api/inquiry', async (route) => {
      const { action } = route.request().postDataJSON();
      const invalid = action === 'verify' && wrong;
      if (invalid) wrong = false;
      await route.fulfill({
        json: invalid ? { ok: false, code: 'invalid_code' } : { ok: true, retryAfter: 0 },
      });
    });
    await click('.submit-button');
    await $('#inq-code').waitFor();
    await click('#inq-edit-email');
    await click('.submit-button');
    await click('#inq-resend');
    await page.getByText('A new code was sent.', { exact: true }).waitFor();
    await $('#inq-code').fill('00000000');
    await click('.submit-button');
    await $('#inq-code[aria-invalid=true]').waitFor();
    await check(width + '-verify');
    await $('#inq-code').fill('01234567');
    await click('.submit-button');
    await page.waitForURL(origin + '/inquiry-sent');
    await check(width + '-sent');
    await page.unroute('**/api/inquiry');
    await click('.inquiry-confirmation-actions a');
    assert.equal((await page.goto(origin + '/lost/path')).status(), 404);
    await check(width + '-404');
    await click('.missing a');
    console.log(width + 'px completed');
  }
  await page.close();
  const fallback = await browser.newPage();
  await fallback.addInitScript(() => {
    HTMLCanvasElement.prototype.transferControlToOffscreen = undefined;
  });
  await fallback.goto(origin);
  await fallback.locator('.model canvas').waitFor();
  await fallback.emulateMedia({ reducedMotion: 'reduce' });
  await fallback.locator('.model canvas').waitFor({ state: 'detached' });
  await fallback.close();
  for (const mode of ['low-memory', 'reduced', 'failed', 'no-js']) {
    const p = await browser.newPage({
      javaScriptEnabled: mode !== 'no-js',
      reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference',
      viewport: { width: 375, height: 812 },
    });
    if (mode === 'low-memory')
      await p.addInitScript(() => Object.defineProperty(navigator, 'deviceMemory', { value: 2 }));
    const requests = [];
    p.on('request', (r) => requests.push(r.url()));
    if (mode === 'failed') await p.route('**/loop.js', (r) => r.abort());
    await p.goto(origin, { waitUntil: 'networkidle' });
    assert.ok(await p.locator('.model img').isVisible());
    assert.equal(await p.locator('.rotate').isVisible(), false);
    assert.equal(
      requests.some((s) => s.endsWith('/loop.js')),
      mode === 'failed'
    );
    await p.goto(origin + '/start-a-project');
    assert.ok(await p.locator('.direct-contact-links a').first().isVisible());
    await p.close();
  }
  assert.deepEqual(errors, []);
  console.log('Static, keyboard, motion, fallback, axe and mocked form checks passed.');
} finally {
  server.kill();
  await browser.close();
}
