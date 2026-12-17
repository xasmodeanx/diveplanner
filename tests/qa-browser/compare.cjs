// JB-085/086. Offline test using a reviewed stage. No live requests.
'use strict';
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { join } = require('node:path');
const { readFileSync } = require('node:fs');
const { render, demo } = require('../../tools/compare.cjs');
const base = 'https://example.invalid/diveplanner-beta/beta9/';
const stage = process.env.STAGE;
async function test() {
  const d = demo();
  assert.equal(readFileSync(join(stage, 'compare.html'), 'utf8'), render(d));
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  try {
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
      reducedMotion: 'reduce',
    });
    let missing = false;
    const errors = [],
      requests = [];
    ctx.on('page', (p) => p.on('pageerror', (e) => errors.push(e.message.slice(0, 100))));
    await ctx.route('**/*', (r) => {
      const req = r.request(),
        url = req.url();
      if (!url.startsWith(base)) {
        errors.push('Unexpected network');
        return r.abort();
      }
      const file = url.slice(base.length).split('?')[0] || 'index.html';
      if (file === 'compare.html') {
        requests.push([url, req.headers().referer]);
        if (missing) return r.fulfill({ status: 404, contentType: 'text/html', body: 'missing' });
      }
      if (file === 'vendor/three.min.js') return r.abort();
      return r.fulfill({ path: join(stage, file) });
    });
    const main = await ctx.newPage();
    await main.goto(base);
    await main.click('#enter');
    await main.click('#settings > summary');
    await main.click('#pro > summary');
    const link = main.locator('#compare-readings');
    assert.equal(await link.getAttribute('rel'), 'noopener noreferrer');
    const popup = async () => {
      const [p] = await Promise.all([ctx.waitForEvent('page'), link.click()]);
      await p.waitForLoadState('load');
      return p;
    };
    const page = await popup();
    const text = (id) => page.innerText('#' + id);
    const shot = async (name) => {
      if (process.env.CAPTURES)
        await page.screenshot({ path: join(process.env.CAPTURES, name + '.png'), fullPage: true });
    };
    assert.deepEqual(requests, [[base + 'compare.html?v=9.4', undefined]]);
    assert.equal(
      await page.evaluate(() => window.opener === null && document.referrer === '' && location.hash === ''),
      true,
    );
    assert.match(await text('badge'), /Synthetic/);
    assert.equal(await text('clock'), '1:30');
    assert.equal(await text('left'), '62 min');
    assert.equal(await text('right'), '63 min');
    assert.match(await text('context'), /1:28/);
    await shot('mobile');
    await page.tap('#back');
    assert.equal(await text('left'), '—');
    assert.match(await text('detail'), /interpolated/);
    await page.locator('#seek').press('ArrowRight');
    assert.equal(await text('clock'), '1:30');
    await page.click('#cap');
    assert.equal(await text('clock'), '1:14');
    assert.match(await text('detail'), /unknown/);
    await page.click('#jump');
    await page.selectOption('#units', 'm');
    assert.equal(await text('depth'), '15.0 m');
    await page.selectOption('#variant', '2');
    assert.equal(await text('clock'), '1:30');
    assert.equal(await text('right'), await text('left'));
    assert.equal(await page.isDisabled('#jump'), true);
    assert.equal(await page.isVisible('#cap'), false);
    await page.selectOption('#variant', '3');
    assert.match(await text('surface'), /GF high 75/);
    assert.match(await text('ceilings'), /GF 50 .*GF 75/);
    assert.match(await text('delta'), /lower/);
    await page.click('#gf');
    assert.match(await text('context'), /All comparable/);
    await page.selectOption('#variant', '0');
    await page.click('#largest');
    assert.match(await text('delta'), /percentage points/);
    await page.click('#ndl');
    await page.click('#largest');
    assert.equal(await text('delta'), 'Model 22 min higher');
    for (const width of [320, 390, 1100]) {
      await page.setViewportSize({ width, height: 650 });
      for (const percent of [100, 150]) {
        await page.evaluate((x) => (document.documentElement.style.fontSize = x + '%'), percent);
        assert.ok(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
          width + ' ' + percent,
        );
      }
    }
    await page.setViewportSize({ width: 320, height: 568 });
    for (const [index, label, setting] of [
      ['2', 'Match reference', '50/85'],
      ['3', 'GF high 75', '50/75'],
    ]) {
      await page.selectOption('#variant', index);
      assert.equal(await text('assumptions'), 'Model · 0.85 bar · 10 m/min · GF ' + setting);
      assert.equal(await page.locator('#variant option:checked').textContent(), label);
      assert.ok(
        await page
          .locator('#assumptions')
          .evaluate((e) => e.scrollWidth <= e.clientWidth && e.scrollHeight <= e.clientHeight),
      );
      await shot('large' + index);
    }
    await page.reload();
    assert.equal(await text('clock'), '1:30');
    assert.equal(await page.evaluate(() => sessionStorage.length + localStorage.length), 0);
    await page.close();
    if (!(await link.isVisible())) {
      await main.click('#settings > summary');
      if (!(await link.isVisible())) await main.click('#pro > summary');
    }
    missing = true;
    const fail = await popup();
    assert.equal(await fail.innerText('body'), 'missing');
    await fail.close();
    assert.equal(await main.textContent('#edition-label'), 'Beta 9.4');
    assert.deepEqual(errors, []);
    console.log(
      'PASS Pro link, isolation, touch/keyboard, GF, pressure, units, caps, missing page, reflow, reload.',
    );
  } finally {
    await browser.close();
  }
}
test().catch((e) => {
  console.error(e.stack.slice(0, 550));
  process.exitCode = 1;
});
