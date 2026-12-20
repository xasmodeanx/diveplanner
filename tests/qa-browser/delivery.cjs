// JB-188/124. Run against an isolated --preview stage. No network or real invitations.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { join } = require('node:path');
const { readFileSync } = require('node:fs');
const { encode } = require('../../src/outing.js');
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
          (url.includes('SENTINEL') || url.includes('invite='))) leaks.push(file);
      return route.fulfill({ path: join(stage, file) });
    });
    await context.addInitScript(() =>
      Object.defineProperty(navigator, 'clipboard', { value: null, configurable: true }),
    );
    const p = await context.newPage();
    p.on('pageerror', (e) => errors.push(e.name));
    p.setDefaultTimeout(90000);
    async function visit(path, selector) {
      await p.goto('about:blank');
      await p.goto(host + 'index.html' + path, { waitUntil: 'commit' });
      await p.waitForURL(host + 'index.html', { waitUntil: 'domcontentloaded' });
      await p.waitForSelector(selector);
      assert.equal(await p.textContent('#edition-label'), 'Plan 4a');
      assert.equal(await p.evaluate(() => document.referrer), '');
    }
    async function share() {
      await p.click('#enter');
      await p.click('#settings > summary');
      await p.click('#pro');
      await p.fill('#time','11:00');
      await p.fill('#date', '2027-07-08');
      await p.fill('#meet', 'Next meeting');
      await p.click('#step-next');
      await p.click('#step-next');
      await p.selectOption('[data-gear=kind]', 'AL80');
      await p.fill('[data-gear=start]', '3000');
      await p.fill('[data-gear=amount]', '18');
      await p.click('#step-next');
      await p.click('#step-next');
      await p.click('#send-proof');
      await p.click('#copyLink');
      assert.equal(await p.inputValue('#url'), host + encode({
        date: '2027-07-08', meet: 'Next meeting', host: '', message: '',
        time: '11:00', goal: 'Truck & trailer', system: 'US', profile: {
          altitude:['4858','ft'],depth:['45','ft'],duration:['20','min'],oxygen:['21','%'],
          start:['3000','psi'],turn:['1500','psi'],reserve:['500','psi'],
        },
      }));
    }
    await p.goto(host + 'index.html');
    await share();
    for (const path of ['site/beta9/', 'site/beta10/', 'site/offline.html']) {
      assert.ok(!Object.keys(manifest).some(key => key.startsWith(path)));
    }
    await visit(message, '#arrival');
    assert.match(await p.innerText('#arrival'), /Example shop/);
    assert.match(await p.innerText('#meet-pin'), /Lake parking/);
    await p.click('#visit');
    assert.ok(await p.isVisible('#dossier'));
    assert.ok(await p.isHidden('#plan'));
    assert.equal(await p.getAttribute('#pro', 'aria-pressed'), 'false');
    await p.reload();
    await p.waitForSelector('#visit');
    assert.ok(await p.isHidden('#arrival'));
    for (const invalid of ['#first=Guest&pro=1', '#jb2=unsupported', '#invite=bad']) {
      await visit(invalid, '#link-error');
      assert.ok(await p.isHidden('#arrival'));
      assert.ok(await p.isHidden('#plan'));
    }
    await visit('#adventure', '#enter:enabled');
    await p.click('#enter');
    await p.waitForSelector('#cinema[open]');
    await p.goto(host + 'compare.html?v=Plan4a');
    assert.match(await p.innerText('header'), /Plan 4a/);
    await p.waitForSelector('#badge:has-text("Example dive")', { state: 'attached' });
    assert.match(await p.textContent('#source'), /same equations/);
    assert.equal(await p.innerText('#clock'), '1:30');
    assert.deepEqual(leaks, []);
    assert.deepEqual(errors, []);
    console.log('PASS Plan 4a invitation, privacy, retired links, adventure and comparison');
  } finally {
    await browser.close();
  }
})().catch((e) => { console.error(e); process.exitCode = 1; });
