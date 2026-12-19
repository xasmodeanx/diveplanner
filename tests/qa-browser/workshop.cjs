// Run against a local stage in an isolated browser. Synthetic inputs only.
const { chromium } = require('playwright'),
  assert = require('node:assert/strict'),
  path = require('node:path');
const base = 'https://example.invalid/diveplanner-beta/';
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
    async function tools() {
      if (await p.getAttribute('#pro', 'aria-pressed') === 'false') {
        await tap('#settings > summary');
        await tap('#pro');
      }
      if (!await p.isVisible('#dive-tools')) await tap('#toolbox');
    }
    // JB-114/115. Private tools use one dialog. Never touch draft, URL or storage.
    const privateState = () =>
      p.evaluate(() =>
        JSON.stringify([
          location.href,
          localStorage,
          sessionStorage,
          document.getElementById('include').checked,
          ...['depth', 'duration', 'blend'].map((k) => document.getElementById(k).value),
        ]),
      );
    const baseline = await privateState();
    async function quick() {
      await tools();
      await tap('#quick-tools');
    }
    await p.setViewportSize({ width: 320, height: 568 });
    await quick();
    assert.equal(await p.inputValue('#sac-tank'), 'AL80');
    await p.selectOption('#sac-units', 'SI');
    await p.selectOption('#sac-tank', 'custom');
    for (const [key, v] of Object.entries({ water: 12, start: 200, end: 160, mean: 10, time: 10 }))
      await p.fill('#sac-' + key, String(v));
    const output = () => text('#sac-answer');
    assert.match(await output(), /2.21 bar\/min/);
    assert.match(await output(), /26.2 L\/min/);
    async function toolShot(id) {
      const box = p.locator('.quick');
      assert.ok(await box.evaluate((n) => n.scrollWidth <= n.clientWidth + 1));
      await p.setViewportSize({ width: 390, height: 1260 });
      await shot(id, '.quick');
      await p.setViewportSize({ width: 320, height: 568 });
    }
    await toolShot('sac');
    await p.selectOption('#sac-units', 'US');
    assert.match(await output(), /32.1 psi\/min/);
    await p.selectOption('#sac-units', 'SI');
    assert.equal(await p.inputValue('#sac-mean'), '10');
    for (const [name, val] of [
      ['end', '201'],
      ['time', '0'],
      ['mean', ''],
      ['station', '850'],
    ]) {
      const id = '#sac-' + name,
        old = await p.inputValue(id);
      await p.fill(id, val);
      assert.doesNotMatch(await output(), /L\/min/);
      await p.fill(id, old);
    }
    await p.selectOption('#sac-tank', 'AL80');
    await p.fill('#sac-start', '240');
    assert.match(await output(), /exceeds this cylinder/);
    await p.fill('#sac-start', '200');
    assert.doesNotMatch(await output(), /exceeds this cylinder/);
    const preset = await output();
    await p.selectOption('#sac-tank', 'rated');
    assert.doesNotMatch(await output(), /L\/min/);
    await p.fill('#sac-rated', '77.4');
    await p.fill('#sac-fill', '3000');
    assert.equal(await output(), preset);
    await p.getByRole('button', { name: 'Weight check', exact: true }).press('Enter');
    await p.fill('#weight-body', '180');
    await p.selectOption('#weight-suit', 'heavy');
    assert.match(await text('#weight-answer'), /25–32 lb\s+11.3–14.5 kg/);
    await toolShot('weight');
    await p.fill('#weight-last', '22');
    await p.selectOption('#weight-units', 'kg');
    assert.match(await text('#weight-answer'), /10 kg\s+22 lb/);
    await p.selectOption('#weight-suit', 'wet3');
    assert.equal(await p.inputValue('#weight-last'), '');
    assert.match(await text('#weight-answer'), /4.1 kg\s+9 lb/);
    await p.fill('#weight-body', '');
    assert.doesNotMatch(await text('#weight-answer'), /9 lb/);
    assert.equal(await privateState(), baseline);
    await p.keyboard.press('Escape');
    await p.waitForSelector('.quick', { state: 'detached' });
    assert.ok(await p.locator('#quick-tools').evaluate((n) => n === document.activeElement));
    await quick();
    assert.equal(await p.inputValue('#sac-start'), '');
    assert.equal(await p.inputValue('#weight-body'), '');
    await p.evaluate(() => {
      document.getElementById('close').click();
      document.getElementById('quick-tools').click();
    });
    await p.fill('#sac-start', '2539');
    await p.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
    );
    assert.equal(await p.inputValue('#sac-start'), '2539');
    await tap('#close');
    await p.waitForSelector('.quick', { state: 'detached' });
    await p.setViewportSize(options.viewport);

    await tools();
    await tap('#dive-replay');
    // JB-107
    await tap('#gas-scenario > summary');
    // JB-107. Exercise the actual 12 L gauge in the team setup below.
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
    assert.ok(await p.isVisible('#apply-swim'));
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
    // JB-111. Rehearse from the phone, including the return from showing a public map.
    await p.setViewportSize({ width: 320, height: 568 });
    await tap('#present');
    await tap('#size-cards');
    await tap('#cue-next');
    const article = p.locator('#cards article');
    const enter = (sel) => p.press(sel, 'Enter');
    const passage = async () => {
      assert.equal(await article.evaluate((n) => document.activeElement === n), true);
      assert.equal(await article.evaluate((n) => n.scrollTop), 175);
      assert.ok(await article.evaluate((n) => n.clientWidth >= n.scrollWidth - 1));
    };
    await article.evaluate((n) => (n.scrollTop = 175));
    await enter('#show-group');
    assert.doesNotMatch(await text('#cards'), /PRIVATE-DRILL|THINK|SAY/);
    await p.keyboard.press('Escape');
    assert.equal(await text('#cue-heading'), 'Group view closed');
    await enter('#return-private');
    await passage();
    await enter('#end-cards');
    await enter('#return-private');
    await enter('#resume-cards');
    await passage();
    await shot('resume', '#cards');
    await enter('#cue-next');
    await enter('#cue-next');
    assert.match(await text('#cue-lines .script-plan'), /32:30 · Surface/);
    assert.match(await text('#cue-lines .script-think'), /turn pressure and reserve/);
    await enter('#end-cards');
    await enter('#return-private');
    await p.setViewportSize(options.viewport);

    async function pro(sel) {
      if (!(await p.isVisible(sel))) await tools();
      await tap(sel);
    }
    await pro('#share');
    await p.fill('#date', '2027-07-07');
    await p.fill('#time', '09:00');
    await p.fill('#meet', 'Example cove');
    await p.check('#include');
    await tap('#outgoing summary');
    assert.match(await text('#outgoing-proposal'), /32:30 · Surface/);
    await tap('#preview');
    await tap('#send-proof');
    await tap('#copyLink');
    await p.waitForFunction(() => window.sent);
    const url = await p.evaluate(() => window.sent);
    const decoded = require('../../src/outing.js').decode(new URL(url).hash);
    assert.deepEqual(decoded.swim, [20, 80, 75, 80, 20, 30, 20, 9144000, 15240000, 4572000]);
    assert.ok(!JSON.stringify(decoded).includes('PRIVATE-DRILL'));
    await tap('#close');
    await tap('#edit-proof');
    await pro('#pro-actions [data-tab=brief]');
    assert.match(await text('#brief-source'), /Pro Mode · Current plan/i);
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
    // JB-112. Switch before reading, identify the change, retain focus.
    await g.setViewportSize({ width: 320, height: 568 });
    const toggle = g.locator('#guest-units');
    assert.ok(await toggle.evaluate((n) => n.nextElementSibling.nextElementSibling.tagName === 'DL'));
    assert.equal(
      await g
        .getByRole('listitem')
        .filter({ hasText: /Turn for home/ })
        .count(),
      1,
    );
    await toggle.press('Enter');
    assert.equal(await toggle.evaluate((n) => n === document.activeElement), true);
    assert.match(await g.innerText('.unit-status'), /metres/);
    assert.match(await g.innerText('.swim-card'), /4\.6 m for 3 min/);
    assert.ok(await g.locator('.swim-card').evaluate((n) => n.scrollWidth <= n.clientWidth));
    await toggle.press('Enter');
    assert.match(await g.innerText('.unit-status'), /feet/);
    assert.match(await g.innerText('.swim-card'), /17:30 · Turn for home/);
    await g.getByRole('switch', { name: 'Metric units', exact: true }).click();
    assert.match(await g.innerText('.swim-card'), /15\.24 m/);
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
    await pro('#pro-actions [data-tab=plan]');
    await p.fill('#duration', '35');
    assert.match(await text('#draft-swim'), /Timing removed/);
    await p.locator('#review-panel').scrollIntoViewIfNeeded();
    assert.ok(!(await p.isChecked('#include')));
    await p.check('#include');
    await tap('#preview');
    await tap('#send-proof');
    assert.doesNotMatch(await text('#edition-text'), /32:30/);

    await p.evaluate(() => (window.sent = null));
    await tap('#copyLink');
    await p.waitForFunction(() => window.sent);
    const next = await p.evaluate(() => window.sent);
    assert.notEqual(next, url);
    const other = await browser.newContext(options);
    await other.route('**/*', intercept);
    const reading = await other.newPage();
    reading.setDefaultTimeout(5500);
    reading.on('pageerror', (e) => errors.push(e.message));
    for (const [link, timed] of [
      [next, false],
      [url, true],
    ]) {
      await reading.goto('about:blank');
      await reading.goto(link);
      await reading.tap('#enter');
      await reading.tap('nav [data-tab=dossier]');
      assert.equal(await reading.locator('.swim-card').count(), Number(timed));
      assert.match(await reading.innerText('#itinerary dl'), timed ? /32\.5 min/ : /35 min/);
    }
    await other.close();
    await tap('#close');
    await tap('#edit-proof');
    await pro('#pro-actions [data-tab=plan]');
    const gear = (k) => p.locator('[data-gear=' + k + ']').first();
    if (!(await gear('kind').isVisible())) await tap('#tank-notes summary');
    await gear('kind').selectOption('Other');
    await gear('label').fill('Trial');
    await gear('water').fill('12');
    await gear('unit').selectOption('bar');
    await gear('start').fill('81.31');
    await gear('amount').fill('18');
    await tap('#team-replay');
    await p.selectOption('#replay-route', 'custom');
    await p.selectOption('#replay-stage', '7');
    await tap('#gas-scenario > summary');
    await p.fill('#case-marker', '0');
    await tap('#gas-scenario details > summary');
    for (const [system, trace] of [
      ['US', '< 1 psi'],
      ['SI', '< 0.1 bar'],
    ]) {
      await p.selectOption('#replay-units', system);
      assert.equal(await text('.gas-pair strong'), trace);
      assert.ok((await text('#gas-scenario .trial-result')).includes(trace));
      assert.ok((await text('#gas-scenario details')).includes(trace));
    }
    await shot('trace', '#gas-scenario .trial-result');
    assert.deepEqual(errors, []);
    console.log('PASS workshop');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
