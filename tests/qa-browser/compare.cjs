// JB-085/086. Offline test using a reviewed stage. No live requests.
'use strict';
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { join } = require('node:path');
const { readFileSync } = require('node:fs');
const { render, demo, compare } = require('../../tools/compare.cjs');
const base = 'https://example.invalid/diveplanner-beta/';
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
    assert.deepEqual(requests, [[base + 'compare.html?v=Explore4', undefined]]);
    assert.equal(
      await page.evaluate(() => window.opener === null && document.referrer === '' && location.hash === ''),
      true,
    );
    assert.match(await text('badge'), /Example dive/);
    assert.doesNotMatch(await page.locator('body').innerText(), /simulation|research only/i);
    assert.doesNotMatch(await page.locator('details').allTextContents().then(items => items.join(' ')),
      /No stop schedule|Keep these experiments|model limit/i);
    assert.equal(await text('clock'), '1:30');
    assert.equal(await text('left'), '62 min');
    assert.equal(await text('right'), '63 min');
    assert.match(await text('context'), /1:28/);
    await shot('mobile');
    // JB-106. Compare fixed dives without moving the replay.
    await page.tap('#open-engines');
    const panel = page.locator('#engines');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'engines-title');
    assert.match(await text('engine-profile'), /0.85 bar.*Air.*85%.*65.6 ft/);
    const expected = [
      ['31 min', '32 min'],
      ['36 min', '37 min'],
      ['53 min', '54 min'],
      ['23 min', '24 min'],
      ['23 min', '24 min'],
      ['1 min', '2 min'],
      ['0 min', '1 min'],
      ['Over limit', 'Now'],
      ['≥99 min', 'Not reached'],
    ];
    for (const [index, [hold, over]] of expected.entries()) {
      await page.selectOption('#engine-case', { index });
      assert.deepEqual(await panel.locator('#engine-limit td').allTextContents(), [hold, hold, over, over]);
      if (process.env.CAPTURES && [0, 6, 7, 8].includes(index))
        await panel.screenshot({ path: join(process.env.CAPTURES, 'example' + index + '.png') });
    }
    await page.selectOption('#engine-case', { index: 5 });
    await panel.locator('summary').press('Enter');
    await page.selectOption('#units', 'm');
    assert.match(await text('engine-profile'), /20\.0 m.*30 min/);
    assert.match(await text('engine-method'), /10\.0 m\/min/);
    assert.equal(await panel.locator('#engine-load tbody tr').count(), 20);
    assert.deepEqual(
      await panel
        .locator('#engine-load td')
        .allTextContents()
        .then((a) => a.slice(0, 8)),
      ['2.81133 bar', '2.81133 bar', '0.87494 bar', '0.87494 bar', '0.3 m', '0.3 m', 'T3', 'T3'],
    );
    await page.setViewportSize({ width: 320, height: 568 });
    await page.evaluate(() => (document.documentElement.style.fontSize = '150%'));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.ok(
      await panel.locator('#engine-load td').evaluateAll((cells) =>
        cells.every((cell) => {
          const range = document.createRange();
          range.selectNodeContents(cell);
          return range.getClientRects().length === 1 && cell.scrollWidth <= cell.clientWidth;
        }),
      ),
    );
    if (process.env.CAPTURES)
      await panel.screenshot({ path: join(process.env.CAPTURES, 'example-large.png') });
    await page.evaluate(() => (document.documentElement.style.fontSize = ''));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.selectOption('#units', 'ft');
    assert.match(await text('engine-method'), /32\.8 ft\/min/);
    await page.locator('#engine-back').press('Enter');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'open-engines');
    assert.ok(await panel.isHidden());
    assert.equal(await text('clock'), '1:30');
    assert.equal(await text('right'), '63 min');
    // JB-101–103. Pick an exact pair, then change the model without moving time.
    const gaps = page.locator('#gaps'),
      cards = page.locator('#gap-list article');
    await gaps.locator('summary').tap();
    assert.equal(await text('gap-total'), '108 of 296 pairs differ · 183 capped · 2 at the surface');
    assert.match(await cards.first().innerText(), /38 skipped/);
    assert.match(await cards.last().innerText(), /121 skipped/);
    assert.match(await cards.last().innerText(), /No comparable readings/);
    assert.equal(await cards.last().locator('button').count(), 0);
    await cards.nth(1).locator('button').tap();
    assert.equal(await text('clock'), '2:34');
    assert.equal(await text('delta'), 'Model 1 min higher');
    assert.ok(await page.locator('#reading').evaluate((el) => el === document.activeElement));
    await page.selectOption('#variant', '3');
    assert.equal(await text('clock'), '2:34');
    await cards.nth(2).locator('button').press('Enter');
    assert.equal(await text('clock'), '11:06');
    assert.equal(await text('left'), '97 min');
    assert.equal(await text('right'), '71 min');
    assert.equal(await text('delta'), 'Model 26 min lower');
    await page.selectOption('#variant', '0');
    await cards.nth(2).locator('button').press('Enter');
    assert.equal(await text('clock'), '10:58');
    assert.equal(await text('delta'), 'Model 22 min higher');
    await page.selectOption('#variant', '2');
    assert.equal(await gaps.locator('button').count(), 0);
    assert.match(await text('gap-total'), /^0 of 297/);
    await page.selectOption('#variant', '1');
    await page.selectOption('#group-by', 'tissues');
    assert.equal(await cards.count(), 3);
    assert.equal(await cards.first().locator('h3').innerText(), 'T4');
    await page.selectOption('#units', 'm');
    await page.click('#gf');
    assert.equal(await gaps.isVisible(), false);
    await page.click('#ndl');
    await page.setViewportSize({ width: 320, height: 568 });
    await page.evaluate(() => (document.documentElement.style.fontSize = '150%'));
    await cards.first().locator('button').press('Enter');
    assert.equal(await text('clock'), '1:44');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.ok(
      await page
        .locator('#reading')
        .evaluate(
          (el) =>
            el === document.activeElement &&
            el.getBoundingClientRect().top >= 0 &&
            el.getBoundingClientRect().bottom <= innerHeight,
        ),
    );
    if (process.env.CAPTURES) await gaps.screenshot({ path: join(process.env.CAPTURES, 'gap-large.png') });
    await page.evaluate(() => (document.documentElement.style.fontSize = ''));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.selectOption('#units', 'ft');
    await page.selectOption('#group-by', 'legs');
    await cards.first().locator('button').press('Enter');
    await gaps.locator('summary').press('Enter');
    assert.equal(await text('clock'), '1:30');
    // JB-098–100. Same model in both units, separate travel and NDL.
    const rise = page.locator('#rise');
    const estimates = () => rise.locator('dd').allTextContents();
    const transit = () => rise.locator('dt small').allTextContents();
    const trip = async (t) => page.locator('[data-rise="' + t + '"]').press('Enter');
    await rise.locator('summary').tap();
    assert.deepEqual(await estimates(), ['NDL 62 min', 'NDL 63 min', 'NDL 60 min']);
    assert.match(await text('rise-time'), /Dive time 1:30/);
    assert.match(await text('rise-effect'), /1 min more.*2 min less/);
    assert.match(await text('rise-list'), /32.8 ft\/min/);
    assert.deepEqual((await transit()).slice(0, 2), ['1:30 travel (min:sec)', '1:40 travel (min:sec)']);
    await page.selectOption('#units', 'm');
    await trip(130);
    assert.equal(await page.locator('[data-rise="130"]').getAttribute('aria-pressed'), 'true');
    assert.match(await text('rise-list'), /10 m\/min/);
    assert.deepEqual((await transit()).slice(0, 2), ['2:00 travel (min:sec)', '2:13 travel (min:sec)']);
    assert.deepEqual(await estimates(), ['NDL 31 min', 'NDL 31 min', 'NDL 27 min']);
    assert.match(await text('rise-effect'), /same whole minutes/);
    await page.selectOption('#variant', '3');
    assert.equal(await text('clock'), '2:10');
    assert.match(await text('rise-context'), /GF high 75/);
    assert.deepEqual(await estimates(), ['NDL 23 min', 'NDL 24 min', 'NDL 20 min']);
    await page.selectOption('#variant', '0');
    assert.equal(await text('clock'), '2:10');
    assert.deepEqual(await estimates(), ['NDL 36 min', 'NDL 36 min', 'NDL 33 min']);
    await page.selectOption('#variant', '1');
    await trip(610);
    assert.deepEqual(await estimates(), ['NDL 27 min', 'NDL 27 min', 'NDL 24 min']);
    await page.click('#next');
    assert.match(await text('rise-time'), /Interpolated/);
    await page.click('#gf');
    assert.equal(await rise.isVisible(), false);
    await page.click('#ndl');
    await page.locator('#seek').press('Home');
    assert.deepEqual(await estimates(), []);
    await page.selectOption('#units', 'ft');
    await trip(90);
    await rise.locator('summary').press('Enter');
    // JB-095/096/097. Same instant, same history, different projection.
    const smooth = page.locator('#smooth');
    const readings = () => smooth.locator('dd').allTextContents();
    const captureDepth = async (name) => {
      if (process.env.CAPTURES) await smooth.screenshot({ path: join(process.env.CAPTURES, name + '.png') });
    };
    await smooth.locator('summary').tap();
    assert.deepEqual(await readings(), ['49.2 ft', '63 min', '46.5 ft', '70 min', '47.4 ft', '68 min']);
    await captureDepth('descent');
    await page.selectOption('#units', 'm');
    const gotoDepth = async (t) => page.locator('[data-second="' + t + '"]').press('Enter');
    await gotoDepth(130);
    assert.deepEqual(await readings(), ['20.0 m', '31 min', '20.0 m', '31 min', '20.0 m', '31 min']);
    await gotoDepth(610);
    assert.equal(await text('clock'), '10:10');
    assert.deepEqual(await readings(), ['18.8 m', '27 min', '19.4 m', '25 min', '19.2 m', '26 min']);
    assert.match(await text('smooth-effect'), /2 min less/);
    await captureDepth('ascent');
    await page.selectOption('#variant', '0');
    assert.equal((await readings())[3], '31 min');
    await page.selectOption('#variant', '3');
    assert.equal((await readings())[3], '17 min');
    await page.click('#gf');
    assert.equal(await smooth.isVisible(), false);
    await page.click('#ndl');
    assert.equal((await readings())[3], '17 min');
    await page.selectOption('#variant', '2');
    await page.locator('#seek').press('Home');
    assert.match(await text('smooth-effect'), /surface/);
    const toSecond = async (t) =>
      page.locator('#seek').evaluate((el, t) => {
        el.value = t;
        el.dispatchEvent(new Event('input'));
      }, t);
    await toSecond(8);
    assert.match(await text('smooth-effect'), /0:10/);
    await toSecond(74);
    assert.deepEqual(await estimates(), ['NDL 98 min', 'NDL 99+ min', 'NDL 96 min']);
    await rise.locator('summary').press('Enter');
    assert.match(await text('rise-effect'), /99\+ min/);
    await rise.locator('summary').press('Enter');
    assert.equal((await readings())[1], '98 min');
    assert.equal((await readings())[3], '99+ min');
    assert.match(await text('smooth-effect'), /No exact/);
    await toSecond(241);
    assert.deepEqual(await readings(), []);
    assert.match(await text('smooth-effect'), /Between/);
    await page.locator('#seek').press('ArrowLeft');
    assert.equal((await readings()).length, 6);
    await page.locator('#seek').press('End');
    assert.deepEqual(await readings(), []);
    assert.match(await text('smooth-effect'), /surface/);
    await page.selectOption('#variant', '1');
    await page.selectOption('#units', 'ft');
    await gotoDepth(90);
    await page.setViewportSize({ width: 320, height: 568 });
    await page.evaluate(() => (document.documentElement.style.fontSize = '150%'));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await captureDepth('narrow');
    await rise.locator('summary').press('Enter');
    await page.locator('#timing summary').press('Enter');
    await trip(90);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    if (process.env.CAPTURES) await rise.screenshot({ path: join(process.env.CAPTURES, 'rise-large.png') });
    await page.locator('#timing summary').press('Enter');
    await rise.locator('summary').press('Enter');
    await page.evaluate(() => (document.documentElement.style.fontSize = ''));
    await page.setViewportSize({ width: 390, height: 844 });
    await smooth.locator('summary').press('Enter');
    assert.equal(await text('left'), '62 min');
    assert.equal(await text('right'), '63 min');
    // JB-093/094. A scheduled value always comes from its own instant.
    await page.tap('#timing summary');
    const timingShot = async (id) => {
      if (process.env.CAPTURES)
        await page.locator('#timing').screenshot({ path: join(process.env.CAPTURES, id + '.png') });
    };
    const pair = async () =>
      Promise.all(['then-time', 'then-ndl', 'then-tissue', 'now-time', 'now-ndl', 'now-tissue'].map(text));
    assert.deepEqual(await pair(), [
      'Display · 1:28',
      '66 min',
      'T6 furthest over',
      'Model · 1:30',
      '63 min',
      'T5 furthest over',
    ]);
    await timingShot('timing');
    await page.click('#next');
    assert.equal(await text('left'), '—');
    assert.equal(await text('now-ndl'), '61 min');
    assert.match(await text('timing-gap'), /5 min higher/);
    await page.click('#next');
    assert.equal(await text('then-ndl'), '59 min');
    assert.match(await text('age'), /just refreshed/);
    await page.click('#back');
    await page.selectOption('#refresh', '12');
    assert.equal(await text('then-time'), 'Display · 1:24');
    assert.equal(await text('then-ndl'), '72 min');
    await page.selectOption('#variant', '3');
    assert.equal(await text('then-ndl'), '59 min');
    assert.equal(await text('now-ndl'), '49 min');
    await page.click('#gf');
    assert.equal(await page.isVisible('#timing'), false);
    await page.click('#ndl');
    await page.selectOption('#variant', '1');
    await page.selectOption('#refresh', '5');
    assert.equal(await text('then-time'), 'Display · 1:30');
    await page.setViewportSize({ width: 320, height: 568 });
    await page.evaluate(() => (document.documentElement.style.fontSize = '150%'));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await timingShot('timing-large');
    await page.evaluate(() => (document.documentElement.style.fontSize = ''));
    await page.setViewportSize({ width: 390, height: 844 });
    const seekTime = async (t) =>
      page.locator('#seek').evaluate((el, t) => {
        el.value = t;
        el.dispatchEvent(new Event('input'));
      }, t);
    await seekTime(121);
    assert.match(await text('timing-gap'), /different times/);
    await seekTime(74);
    assert.equal(await text('then-ndl'), '99+ min');
    assert.match(await text('timing-gap'), /No exact/);
    await page.selectOption('#variant', '2');
    assert.equal(await text('now-ndl'), '98 min');
    assert.match(await text('timing-gap'), /No exact/);
    await page.locator('#seek').press('End');
    assert.equal(await text('now-ndl'), 'Surface');
    await page.locator('#seek').press('Home');
    assert.equal(await text('then-ndl'), 'Surface');
    await page.locator('#refresh').evaluate((el) => {
      el.selectedIndex = -1;
      el.dispatchEvent(new Event('change'));
    });
    assert.equal(await text('then-ndl'), '');
    assert.equal(await text('now-time'), '');
    await page.selectOption('#refresh', '1');
    await page.selectOption('#variant', '1');
    await seekTime(90);
    assert.equal(await text('then-ndl'), '63 min');
    await page.locator('#timing summary').press('Enter');
    assert.equal(await page.isVisible('#refresh'), false);
    // JB-092. Both examples use the active assumptions. A second profile
    // cannot move the trace, invent an observation or alter a snapshot.
    await page.tap('#open-matrix');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'matrix-title');
    const card = (i) => page.locator('#cases article').nth(i).locator('dd').allTextContents();
    assert.deepEqual(await card(0), ['63 min', '64 min · T5']);
    assert.deepEqual(await card(3), ['60 min', '61 min · T5']);
    await page.selectOption('#example', 'deep');
    await page.selectOption('#variant', '2');
    assert.match(await text('scenario'), /98.4 ft in 2:00.*0.85 bar/);
    assert.deepEqual(await card(0), ['11 min', '12 min · T2']);
    assert.deepEqual(await card(3), ['9 min', '10 min · T1']);
    if (process.env.CAPTURES)
      await page.locator('#matrix').screenshot({ path: join(process.env.CAPTURES, 'matrix.png') });
    await page.locator('#matrix summary').press('Enter');
    assert.match(await text('matrix'), /T1’s half-time and pressure limits/);
    await page.locator('#matrix summary').press('Enter');
    await page.selectOption('#round', 'nearest');
    assert.deepEqual(await card(3), ['10 min', '10 min · T1']);
    await page.selectOption('#units', 'm');
    assert.match(await text('scenario'), /30.0 m/);
    for (const width of [1100, 320]) {
      await page.setViewportSize({ width, height: 650 });
      await page.evaluate(() => (document.documentElement.style.fontSize = '150%'));
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      if (process.env.CAPTURES)
        await page
          .locator('#matrix')
          .screenshot({ path: join(process.env.CAPTURES, 'matrix' + width + '.png') });
    }
    await page.evaluate(() => (document.documentElement.style.fontSize = ''));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.selectOption('#example', 'trace');
    await page.selectOption('#round', 'whole');
    await page.locator('#seek').press('Home');
    assert.deepEqual(await card(0), ['Surface', 'At surface']);
    await page.locator('#seek').press('ArrowRight');
    assert.deepEqual(await card(0), ['99+ min', 'None through 99 min']);
    assert.match(await text('scenario'), /interpolated/);
    await page.selectOption('#variant', '3');
    assert.match(await text('scenario'), /GF high 75/);
    await page.locator('#matrix-back').press('Enter');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'open-matrix');
    await page.reload();
    await page.selectOption('#units', 'ft');
    assert.equal(await text('clock'), '1:30');
    await page.tap('#open-matrix');
    // JB-089. The tissue and NDL pairs have independent availability.
    await page.tap('#open-shots');
    assert.equal(await text('clock'), '4:01');
    assert.match(await text('moment'), /interpolated/);
    assert.equal(await text('saved'), '1.1483 bar');
    assert.equal(await text('four'), '1.2482 bar');
    assert.equal(await text('five'), await text('saved'));
    assert.match(await text('local-reference'), /No paired NDL/);
    assert.equal(await text('initial-hold'), '29 min');
    assert.match(await text('scenario'), /4:01.*interpolated/);
    await page.click('#next');
    assert.match(await text('scenario'), /4:02/);
    assert.equal(await page.isVisible('#sample'), false);
    await page.click('#back');
    assert.match(await text('scenario'), /4:01.*interpolated/);
    assert.match(await text('local-reference'), /No paired NDL/);
    await page.click('#matrix-back');
    await page.locator('#all-tissues summary').press('Enter');
    assert.equal(await page.locator('#values tr').count(), 16);
    for (const [i, v] of d.runs[1].snapshots[1].n2.entries()) {
      assert.equal(await page.locator('#values tr').nth(i).locator('td').first().textContent(), v.toFixed(4));
    }
    await page.selectOption('#variant', '0');
    assert.equal(await text('saved'), '1.1483 bar');
    assert.notEqual(await text('four'), '1.2482 bar');
    await page.selectOption('#variant', '1');
    await page.selectOption('#shot', '0');
    assert.match(await text('peak'), /automatic/);
    await page.selectOption('#shot', '480');
    assert.equal(await text('clock'), '8:00');
    assert.match(await text('local-reference'), /Reference NDL/);
    await page.click('#return');
    await page.keyboard.press('ArrowLeft');
    assert.equal(await text('clock'), '7:59');
    assert.equal(await page.isVisible('#sample'), false);
    assert.equal(await page.textContent('#saved'), '');
    assert.equal(await page.locator('#values tr').count(), 0);
    await page.tap('#open-shots');
    assert.equal(await text('clock'), '8:00');
    await page.selectOption('#shot', '241');
    await page.setViewportSize({ width: 320, height: 568 });
    await page.evaluate(() => (document.documentElement.style.fontSize = '150%'));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const sheet = page.locator('#audit .sheet');
    await sheet.focus();
    await page.keyboard.press('End');
    const last = page.locator('#values tr').last();
    assert.equal(await last.locator('th').textContent(), 'T16');
    assert.equal(await last.locator('td').last().textContent(), '0.0000');
    assert.ok(await sheet.evaluate((e) => e.scrollWidth <= e.clientWidth));
    await last.tap();
    assert.ok(
      await last.evaluate((e) =>
        Array.from(e.children).every(
          (c) => c.getBoundingClientRect().right <= innerWidth && c.getBoundingClientRect().left >= 0,
        ),
      ),
    );
    await shot('tissue-large');
    await page.click('#return');
    await page.keyboard.press('ArrowRight');
    await page.selectOption('#variant', '2');
    assert.equal(await text('clock'), '4:02');
    assert.equal(await page.isVisible('#sample'), false);
    assert.match(await text('open-shots'), /8:00/);
    await page.locator('#seek').press('ArrowLeft');
    assert.equal(await text('saved'), '1.1483 bar');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => (document.documentElement.style.fontSize = ''));
    await page.reload();
    assert.equal(await page.isVisible('#audit'), false);
    assert.equal(await text('clock'), '1:30');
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
    // A separately rendered synthetic recorded-mode page has no demo controls.
    const local = await ctx.newPage();
    const fixture = compare(
      {
        unit: 'm',
        stationBar: 0.85,
        low: 50,
        high: 85,
        oxygen: 21,
        rows: [
          [0, 0, null, null],
          [2, 1, null, null],
        ],
      },
      [[0.85, 10]],
    );
    await local.setContent(render(fixture, true));
    assert.match(await local.innerText('#badge'), /Private log/);
    assert.equal(await local.isVisible('#open-matrix'), false);
    assert.equal(await local.isVisible('#open-engines'), false);
    assert.equal(await local.isVisible('#engines'), false);
    assert.equal(await local.isVisible('#matrix'), false);
    assert.equal(await local.isVisible('#timing'), false);
    assert.equal(await local.isVisible('#smooth'), false);
    assert.equal(await local.isVisible('#rise'), false);
    assert.equal(await local.isVisible('#gaps'), false);
    await local.close();
    await page.close();
    if (!(await link.isVisible())) {
      await main.click('#settings > summary');
      if (!(await link.isVisible())) await main.click('#pro > summary');
    }
    missing = true;
    const fail = await popup();
    assert.equal(await fail.innerText('body'), 'missing');
    await fail.close();
    assert.equal(await main.textContent('#edition-label'), 'Explore 4');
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
