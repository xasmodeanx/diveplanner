// Run against a local stage in an isolated browser. Synthetic inputs only.
const { chromium } = require('playwright'),
  assert = require('node:assert/strict'),
  path = require('node:path');
const base = 'https://example.invalid/beta9/';
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  try {
    const ctx = await browser.newContext({
      viewport: { width: 320, height: 700 },
      hasTouch: true,
      isMobile: true,
      reducedMotion: 'reduce',
    });
    const errors = [];
    ctx.on('page', (p) => {
      p.on('pageerror', (e) => errors.push(e.message));
      p.setDefaultTimeout(5500);
    });
    await ctx.route('**/*', (r) => {
      const url = r.request().url().split('?')[0];
      if (!url.startsWith(base) || url.endsWith('three.min.js')) return r.abort();
      return r.fulfill({ path: path.join(process.env.STAGE, url.slice(base.length) || 'index.html') });
    });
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
    assert.doesNotMatch(await text('#limits-lab'), /Over your depth limit/);
    await p.fill('#study-depth', '40.7999');
    assert.match(await text('#limits-lab'), /Over your depth limit/);
    await p.fill('#study-depth', '60');
    await p.fill('#leg-depth-1', '50');
    await tap('#limits-lab > summary');
    // NEXT
    assert.deepEqual(errors, []);
    console.log('PASS workshop');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
