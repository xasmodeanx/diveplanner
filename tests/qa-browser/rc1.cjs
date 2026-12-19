// JB-123/124. Run against an isolated --preview stage. No network or real invitations.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { join } = require('node:path');
const { readFileSync } = require('node:fs');
const { encode } = require('../../src/outing.js');
const old = require('../beta5-links.json');
const host = 'https://lake.invalid/diveplanner-beta/';
const message = encode({
  date: '2027-07-07', host: 'Guide A', meet: 'Example shop', goal: 'Wildlife',
  system: 'US', message: 'Meet at the shop', profile: {},
});

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  try {
    const context = await browser.newContext({
      viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce',
    });
    const stage = process.env.STAGE;
    const manifest = JSON.parse(readFileSync(join(stage, '../manifest.json')));
    const leaks = [], errors = [];
    await context.route('**/*', (route) => {
      const req = route.request();
      const url = req.url();
      const name = new URL(url).pathname.slice(new URL(host).pathname.length);
      const file = name.endsWith('/') || !name ? name + 'index.html' : name;
      if (!url.startsWith(host) || !Object.hasOwn(manifest, 'site/' + file)) {
        errors.push(file);
        return route.abort();
      }
      if ((req.headers().referer || '').includes('SENTINEL') ||
          (url.includes('SENTINEL') && !name.startsWith('beta'))) leaks.push(file);
      return route.fulfill({ path: join(stage, file) });
    });
    await context.addInitScript(() =>
      Object.defineProperty(navigator, 'clipboard', { value: null, configurable: true }),
    );
    const p = await context.newPage();
    p.on('pageerror', (e) => errors.push(e.name));
    p.setDefaultTimeout(40000);
    async function visit(path, selector) {
      await p.goto(host + path, { waitUntil: 'commit' });
      await p.waitForURL(host, { waitUntil: 'domcontentloaded' });
      await p.waitForSelector(selector);
      assert.equal(await p.textContent('#edition-label'), 'Explore 4');
      assert.equal(await p.evaluate(() => document.referrer), '');
    }
    async function share() {
      await p.click('#enter');
      await p.click('#settings > summary');
      await p.click('#pro summary');
      await p.click('#share');
      await p.fill('#date', '2027-07-08');
      await p.fill('#meet', 'Next meeting');
      await p.click('#preview');
      await p.click('#copyLink');
      assert.equal(await p.inputValue('#url'), host + encode({
        date: '2027-07-08', meet: 'Next meeting', host: '', message: '',
        goal: 'To discuss', system: 'US', profile: {},
      }));
    }
    await p.goto(host + 'index.html');
    await share();
    const original =
      '#first=Ada&last=Lake&email=a%40example.org&id=A123&sweep=Sam&alt=4858&gas=32&depth=45&time=25&start=3000&turn=1500&res=500&pool=20&hdg=-10&units=metric&night=1&pro=1';
    for (const dir of ['beta9/', 'beta10/']) {
      await visit(dir, '#enter:enabled');
      await share();
      await visit(dir + original, '#arrival');
      assert.match(await p.innerText('#arrival'), /Original plan · No date/i);
      await visit(dir + '?v=9.16&other=SENTINEL' + message, '#arrival');
      assert.match(await p.innerText('#arrival'), /Example shop/);
      assert.match(await p.innerText('#meet-pin'), /Lake parking/);
      if (process.env.CAPTURES) await p.screenshot({ path: join(process.env.CAPTURES, dir.slice(0, -1) + '.png') });
      await p.reload();
      assert.ok(await p.isHidden('#arrival'));
      await visit(dir + 'index.html' + old.canceled, '#arrival');
      assert.match(await p.innerText('#arrival'), /canceled/);
      assert.ok(await p.isHidden('#meet-pin'));
      await visit(dir + '?%45mail=SENTINEL' + message, '#link-error');
      assert.ok(await p.isHidden('#arrival'));
      await visit(dir + '#invite=bad', '#link-error');
      await visit(dir + '#adventure', '#enter:enabled');
      await p.click('#enter');
      await p.waitForSelector('#cinema[open]');
      await p.goto(host + dir + 'compare.html?v=9.9', { waitUntil: 'commit' });
      await p.waitForURL(host + 'compare.html');
      assert.match(await p.innerText('header'), /Explore 4/);
      await p.waitForSelector('#badge:has-text("Example dive")', { state: 'attached' });
      assert.match(await p.textContent('#source'), /same equations/);
      assert.equal(await p.innerText('#clock'), '1:30');
    }
    await visit('offline.html', '#enter:enabled');
    const plain = await browser.newContext({ javaScriptEnabled: false });
    await plain.route('**/*', (r) => r.request().url() === host + 'beta9/'
      ? r.fulfill({ path: join(stage, 'beta9/index.html') }) : r.abort());
    const fallback = await plain.newPage();
    await fallback.goto(host + 'beta9/');
    assert.equal(await fallback.getAttribute('a', 'href'), '/diveplanner-beta/');
    assert.match(await fallback.innerText('body'), /original message/);
    await plain.close();
    assert.deepEqual(leaks, []);
    assert.deepEqual(errors, []);
    console.log('PASS Explore 4 invitation, cancellation, privacy, recovery, adventure and comparison redirects');
  } finally {
    await browser.close();
  }
})().catch((e) => { console.error(e); process.exitCode = 1; });
