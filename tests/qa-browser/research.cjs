// JB-083. Render the generated document offline with no project server.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs'),
  path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const { render } = require('../../tools/lab.cjs');
async function check() {
  const tmp = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'research-'));
  const file = path.join(tmp, 'lab.html');
  const html = render();
  fs.writeFileSync(file, html);
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 1050 } });
    const errors = [];
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text().slice(0, 200));
    });
    page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
    page.on('request', (r) => {
      if (!r.url().startsWith('file:')) errors.push('Unexpected network request');
    });
    page.setDefaultTimeout(3000);
    const text = (id) => page.locator('#' + id).innerText();
    const shot = async (name) => {
      if (process.env.CAPTURES)
        await page.screenshot({ fullPage: true, path: path.join(process.env.CAPTURES, name + '.png') });
    };
    const select = (id, v) => page.selectOption('#' + id, v);
    const scrub = async (value) =>
      page.locator('#elapsed').evaluate((e, v) => {
        e.value = v;
        e.dispatchEvent(new Event('input'));
      }, value);
    const bars = () => page.locator('#rows .row').allTextContents();
    await page.goto(pathToFileURL(file).href);
    assert.deepEqual(errors, []);
    assert.equal((await bars()).length, 16);
    assert.equal(await text('phase'), 'Dive 2 · Cove');
    await shot('01');
    // Round once for display. A seven-decimal intermediate rounds this down.
    await select('gf', '100');
    await scrub(7);
    assert.equal(await page.locator('#rows .row').nth(9).locator('span').last().textContent(), '0.679');
    await select('gf', '85');
    await scrub(20);
    assert.match(await text('result'), /Research only · Excludes gas supply and oxygen exposure/);
    const original = await bars();
    const delta = await text('delta');
    assert.match(delta, /bar more/);
    assert.match(await text('surface'), /% · T/);
    await select('gap', '180');
    assert.notEqual(await text('delta'), delta);
    await select('gap', '0');
    assert.notDeepEqual(await bars(), original);
    assert.match(await text('delta'), /First dive/);
    await select('gap', '60');
    assert.deepEqual(await bars(), original);
    await select('route', 'bench');
    await select('gap', '0');
    assert.equal(await text('depth'), '98.4 ft');
    await select('units', 'm');
    assert.equal(await text('depth'), '30.0 m');
    assert.equal(await text('limit'), '4 min');
    await select('station', '1.01325');
    assert.equal(await text('limit'), '6 min');
    await select('station', '0.85');
    await select('mix', '32');
    assert.notEqual(await text('limit'), '4 min');
    await select('mix', '21');
    await select('gf', '70');
    assert.notEqual(await text('limit'), '4 min');
    await select('gf', '85');
    await scrub(28);
    assert.equal(await text('limit'), '0 min');
    await page.getByRole('slider', { name: 'Elapsed dive time' }).press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    assert.match(await text('limit'), /exceeds/);
    await shot('deep');
    await scrub(1);
    assert.match(await text('limit'), /99/);
    await scrub(0);
    assert.match(await text('limit'), /surface/);
    await page.click('#play');
    await page.waitForFunction(() => +document.getElementById('elapsed').value > 0);
    await page.click('#play');
    assert.match(await text('play'), /^Play/);
    await scrub(49);
    await page.click('#play');
    await page.getByText('Replay · 30×', { exact: true }).waitFor();
    await page.click('#play');
    assert.equal(await page.inputValue('#elapsed'), '0');
    await select('route', 'cove');
    assert.equal(await text('clock'), '10:00 / 30:00');
    await page.waitForTimeout(1150);
    assert.equal(await text('clock'), '10:00 / 30:00');
    await page.reload();
    assert.deepEqual(await bars(), original);
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 568 });
      await shot('phone' + width);
      for (const percent of ['100%', '150%']) {
        await page.evaluate((s) => {
          document.documentElement.style.fontSize = s;
        }, percent);
        if (percent === '150%' && width === 320) await shot('large');
        assert.ok(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
          width + ' ' + percent,
        );
      }
      await page.evaluate(() => {
        document.documentElement.style.fontSize = '';
      });
    }
    assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length), 0);
    const broken = path.join(tmp, 'broken.html');
    fs.writeFileSync(broken, html.replace('cove/0.85/21/60/85', 'removed'));
    await page.goto(pathToFileURL(broken).href);
    assert.match(await page.innerText('main'), /Example unavailable/);
    assert.equal(await page.locator('#limit').count(), 0);
    assert.deepEqual(errors, []);
    console.log(
      'Passed offline Chrome · research controls, exposure, thresholds, timeline, reflow, recovery and isolation',
    );
  } finally {
    await browser.close();
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}
check().catch((e) => {
  console.error(e.stack.slice(0, 700));
  process.exitCode = 1;
});
