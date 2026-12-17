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
