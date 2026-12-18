// Run against a local stage in an isolated browser. Synthetic inputs only.
const { chromium } = require('playwright'),
  assert = require('node:assert/strict'),
  path = require('node:path');
const base = 'https://example.invalid/beta9/';
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  try {
    const options = {
      viewport: { width: 320, height: 700 },
      hasTouch: true,
      isMobile: true,
      reducedMotion: 'reduce',
    };
    const ctx = await browser.newContext(options);
    const errors = [];
    ctx.on('page', (p) => {
      p.on('pageerror', (e) => errors.push(e.message));
      p.setDefaultTimeout(5500);
    });
    const intercept = (r) => {
      const url = r.request().url().split('?')[0];
      if (!url.startsWith(base) || url.endsWith('three.min.js')) return r.abort();
      return r.fulfill({ path: path.join(process.env.STAGE, url.slice(base.length) || 'index.html') });
    };
    await ctx.route('**/*', intercept);
    const p = await ctx.newPage();
    const tap = (s) => p.tap(s),
      text = (s) => p.innerText(s),
      shot = async (id, sel) => {
        if (process.env.CAPTURES)
          await p.locator(sel).screenshot({ path: path.join(process.env.CAPTURES, id + '.png') });
      };
    await p.goto(base);
    await tap('#enter');
    await tap('#settings > summary');
    await tap('#pro > summary');
    await tap('#dive-replay');
    // JB-107
    await tap('#gas-scenario > summary');
    await p.fill('#case-marker', '500');
    await p.fill('#case-delay', '2');
    await p.selectOption('#case-source', '1');
    assert.match(await text('#gas-scenario'), /32:00/);
    assert.match(await text('#gas-scenario'), /Cylinder offline/);
    assert.ok(await p.isDisabled('#case-units'));
    await p.fill('#case-factor', '5');
    await p.fill('#case-delay', '20');
    await p.selectOption('#replay-units', 'SI');
    assert.match(await text('#gas-scenario'), /10 L cylinder · First at reserve/);
    assert.match(await text('#gas-scenario'), /0.0 bar · reserve shortfall includes unmet demand/);
    await shot('gas', '#gas-scenario .trial-result');
    await tap('#gas-scenario details > summary');
    assert.match(await text('#gas-scenario'), /15:00–38:00 · Turn for home incl. 20 min delay/);
    await p.selectOption('#replay-units', 'US');
    await p.fill('#case-marker', '');
    assert.doesNotMatch(await text('#gas-scenario'), /Cylinder offline/);
    await tap('#gas-scenario > summary');
    // JB-108
    await p.selectOption('#replay-route', 'custom');
    await tap('#gas-scenario > summary');
    await p.selectOption('#case-when', '2');
    await tap('#gas-scenario > summary');
    await p.fill('#leg-2', '7.5');
    assert.equal(await p.inputValue('#case-when'), '2');
    await p.fill('#leg-depth-1', '50');
    assert.match(await text('#legs'), /32.5 min total/);
    await p.selectOption('#replay-stage', '2');
    const marker = () => p.getAttribute('#replay-marker', 'cx');
    const truck = await marker();
    assert.match(await text('.replay-board'), /50 ft/);
    await p.selectOption('#replay-units', 'SI');
    assert.equal(await p.inputValue('#leg-depth-1'), '15.24');
    await p.selectOption('#replay-stage', '5');
    assert.notEqual(await marker(), truck);
    assert.match(await text('.replay-board'), /3:00 left/);
    await shot('route', '.replay-board');
    await p.fill('#leg-2', '');
    assert.ok(!(await p.isVisible('.replay-board')));
    await p.fill('#leg-2', '7.5');
    await p.selectOption('#replay-stage', '2');
    assert.equal(await marker(), truck);
    assert.equal(await p.inputValue('#case-when'), '2');
    await p.fill('#leg-depth-1', '15.');
    assert.ok(await p.isDisabled('#replay-units'));
    await p.fill('#leg-depth-1', '15.24');
    assert.ok(await p.isEnabled('#replay-units'));
    // JB-109
    await tap('#limits-lab > summary');
    await p.selectOption('#study-measure', 'm');
    await p.fill('#study-depth', '14');
    await p.fill('#study-buffer', '4');
    await p.fill('#study-ata', '1.4');
    assert.match(await text('#limits-lab'), /Over your depth limit/);
    await p.selectOption('#study-prior', 'repeat');
    await p.fill('#study-gap', '90');
    assert.match(await text('#limits-lab'), /Repeat swim/);
    await shot('limits', '#limits-lab .trial-result');
    await p.fill('#study-high', '0');
    assert.doesNotMatch(await text('#limits-lab'), /Repeat swim/);
    await p.fill('#study-high', '75');
    await p.selectOption('#replay-mix', '32');
    assert.match(await text('#limits-lab'), /32% oxygen/);
    await p.fill('#study-depth', '');
    await p.selectOption('#study-measure', 'ft');
    await p.selectOption('#replay-units', 'US');
    await p.fill('#leg-depth-1', '40.8');
    await p.fill('#study-depth', '40.8');
    assert.match(await text('.trial:has(#apply-swim)'), /40\.8 ft/);
    assert.doesNotMatch(await text('#limits-lab'), /Over your depth limit/);
    await p.fill('#study-depth', '40.7999');
    assert.match(await text('#limits-lab'), /Over your depth limit/);
    await p.fill('#study-depth', '60');
    await p.fill('#leg-depth-1', '50');
    await tap('#limits-lab > summary');
    // JB-110
    await p.evaluate(() =>
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: async (s) => {
            window.sent = s;
          },
        },
      }),
    );
    await shot('transfer', '.trial:has(#apply-swim)');
    await tap('#apply-swim');
    assert.equal(await p.inputValue('#duration'), '32.5');
    assert.equal(await p.inputValue('#blend'), '32');
    assert.match(await text('#draft-swim'), /32.5 min/);
    await tap('#build-swim');
    assert.equal(await p.inputValue('#leg-2'), '7.5');
    await tap('#close');
    await tap('#tank-notes summary');
    await p.locator('.tank-row input').first().fill('PRIVATE-DRILL');
    await tap('#rehearse-draft');
    assert.match(await text('.written-cues'), /32:30 · Surface/);
    async function pro(sel) {
      await tap('#settings > summary');
      if (!(await p.isVisible(sel))) await tap('#pro > summary');
      await tap(sel);
    }
    await pro('#share');
    await p.fill('#date', '2027-07-07');
    await p.fill('#time', '09:00');
    await p.fill('#meet', 'Example cove');
    await p.check('#include');
    assert.match(await text('#outgoing-proposal'), /32:30 · Surface/);
    await tap('#preview');
    await tap('#copyLink');
    await p.waitForFunction(() => window.sent);
    const url = await p.evaluate(() => window.sent);
    const decoded = require('../../src/outing.js').decode(new URL(url).hash);
    assert.deepEqual(decoded.swim, [20, 80, 75, 80, 20, 30, 20, 9144000, 15240000, 4572000]);
    assert.ok(!JSON.stringify(decoded).includes('PRIVATE-DRILL'));
    await tap('#close');
    await pro('#pro [data-tab=brief]');
    assert.match(await text('#brief-source'), /Group/i);
    assert.match(await text('.written-cues'), /32:30 · Surface/);
    assert.match(await text('.written-cues'), /Depth limit · 50 ft/);
    const guest = await browser.newContext(options);
    await guest.route('**/*', intercept);
    const g = await guest.newPage();
    g.on('pageerror', (e) => errors.push(e.message));
    g.setDefaultTimeout(6000);
    await g.goto(url);
    await g.tap('#enter');
    await g.tap('nav [data-tab=dossier]');
    assert.match(await g.innerText('.swim-card'), /32:30 · Surface/);
    assert.match(await g.innerText('.swim-card'), /50 ft/);
    assert.doesNotMatch(await g.innerText('body'), /PRIVATE-DRILL/);
    await g.getByRole('button', { name: 'Show m / bar', exact: true }).click();
    assert.match(await g.innerText('.swim-card'), /15.24 m/);
    await g.setViewportSize({ width: 390, height: 980 });
    await g.locator('.swim-card').evaluate((n) => n.scrollIntoView({ block: 'center' }));
    if (process.env.CAPTURES)
      await g.locator('.swim-card').screenshot({ path: path.join(process.env.CAPTURES, 'guest.png') });
    await g.close();
    await guest.route('**/itinerary.js*', async (r) => {
      const js = require('node:fs').readFileSync(path.join(process.env.STAGE, 'src/itinerary.js'), 'utf8');
      assert.ok(js.includes('compile, timeline'));
      return r.fulfill({
        contentType: 'application/javascript',
        body: js.replace('compile, timeline', 'compile'),
      });
    });
    const stale = await guest.newPage();
    stale.on('pageerror', (e) => errors.push(e.message));
    stale.setDefaultTimeout(6000);
    await stale.goto(url);
    await stale.tap('#enter');
    await stale.tap('nav [data-tab=dossier]');
    assert.equal(await stale.locator('.swim-card').count(), 0);
    assert.doesNotMatch(await stale.innerText('body'), /Example cove/);
    await guest.close();
    await pro('#pro [data-tab=plan]');
    await p.fill('#duration', '35');
    assert.match(await text('#draft-swim'), /Timing removed/);
    await tap('#create-link');
    assert.ok(!(await p.isChecked('#include')));
    await p.check('#include');
    await tap('#preview');
    assert.doesNotMatch(await text('#edition-text'), /32:30/);

    assert.deepEqual(errors, []);
    console.log('PASS workshop');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
