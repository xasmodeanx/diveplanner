// Local, packaged surface and underwater checks. Use a new CAPTURES directory
// outside the checkout. Only the in-memory beta origin can answer a request.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { join, resolve, sep } = require('node:path');
const { readFileSync, realpathSync } = require('node:fs');
const { chromium } = require('playwright');
const { encode } = require('../../src/outing.js');
const { STAGE, CAPTURES, CHROME_PATH } = process.env;
const base = 'https://lake.invalid/diveplanner-beta/';
const manifest = JSON.parse(readFileSync(join(STAGE, '../manifest.json')));
assert.ok(!(realpathSync(CAPTURES) + sep).startsWith(resolve(__dirname, '../..') + sep));

// Hold only the changed graphics dependency. All other requests, including
// lazy-loaded files, use the exact candidate in both success and fault cases.
async function open(t, { width = 320, height = 568, link = '', delay = false } = {}) {
  // A lost context or delayed import must not carry graphics state or a
  // busy software renderer into the next independent visit.
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    args: ['--enable-unsafe-swiftshader'],
  });
  console.log('Chromium', browser.version());
  const context = await browser.newContext({
    viewport: { width, height },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  });
  const errors = [];
  const held = Promise.withResolvers(),
    started = Promise.withResolvers();
  const page = await context.newPage();
  t.after(async () => {
    held.resolve(false);
    try {
      await context.close();
    } finally {
      await browser.close();
    }
    assert.deepEqual(errors, []);
  });
  page.setDefaultTimeout(60000);
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (/shader error|INVALID_OPERATION|WebGLProgram|GL_INVALID|not a property/i.test(m.text()))
      errors.push(m.text().slice(0, 180));
  });
  await context.route('**/*', async (route) => {
    const url = route.request().url();
    const file = new URL(url).pathname.slice(new URL(base).pathname.length) || 'index.html';
    if (!url.startsWith(base) || !Object.hasOwn(manifest, 'site/' + file)) {
      errors.push('Off-package request');
      return route.abort();
    }
    if (file === 'src/ledges.js') {
      started.resolve(url);
      if (delay && !(await held.promise)) return route.abort();
    }
    return route.fulfill({ path: join(STAGE, file) });
  });
  await page.goto(base + link, { waitUntil: 'domcontentloaded' });
  assert.equal(
    await Promise.race([
      started.promise,
      page
        .waitForSelector('#scene-status:has-text("unavailable")')
        .then(() => 'missing')
        .catch(() => 'timeout'),
    ]),
    base + 'src/ledges.js?v=Shore1',
  );
  if (!delay) {
    await page.waitForSelector('body.ready #map canvas');
    await page.waitForSelector('#enter:enabled');
  }
  return { page, release: held.resolve };
}

// JB-L6. Isolate the contribution of the asphalt in the actual map camera.
// Compare two renders of one still scene, then restore the public material.
async function pavement(page) {
  const pixels = await page.evaluate(() => {
    const { renderer, scene, camera } = window.mapFrame;
    const mat = scene.getObjectByName('Parking bays').material;
    const original = mat.map;
    const gl = renderer.getContext();
    function sample() {
      renderer.render(scene, camera);
      const w = gl.drawingBufferWidth,
        h = gl.drawingBufferHeight;
      const data = new Uint8Array(4 * w * h);
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, data);
      return data;
    }
    try {
      const a = sample();
      mat.map = null;
      mat.needsUpdate = true;
      const b = sample();
      let changed = 0;
      for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) > 4) changed++;
      return changed;
    } finally {
      mat.map = original;
      mat.needsUpdate = true;
      renderer.render(scene, camera);
    }
  });
  assert.ok(pixels > 500, 'Pavement texture contributed to ' + pixels + ' pixels');
}

async function photo(page, name) {
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
  );
  assert.ok(await page.locator('body.ready #map canvas').isVisible());
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  return page.screenshot({ path: join(CAPTURES, name + '.png') });
}

// The actual final pixels need to show a dark vertical joint flanked by
// lighter stone, even at 320 px. Read the captured PNG in a separate canvas.
// This detects a missing or badly misframed feature, not human recognition.
async function split(page, png) {
  const result = await page.evaluate(async (bytes) => {
    const image = await createImageBitmap(new Blob([Uint8Array.from(atob(bytes), (ch) => ch.charCodeAt(0))]));
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const g = canvas.getContext('2d');
    g.drawImage(image, 0, 0);
    const rect = document.querySelector('#map canvas').getBoundingClientRect();
    const x = Math.round(rect.left + rect.width / 2),
      reach = Math.round(rect.height * 0.047);
    const luma = (u, v) => {
      const [r, g0, b] = g.getImageData(u, v, 1, 1).data;
      return (r + g0 + b) / 3;
    };
    let rows = 0,
      dark = 0;
    for (let v = Math.round(rect.top + rect.height * 0.421); v < rect.top + rect.height * 0.544; v++) {
      const middle = Math.min(luma(x, v), luma(x - 1, v));
      const sides = (luma(x + reach, v) + luma(x - reach, v)) / 2;
      rows++;
      if (middle < 104 && sides - middle > 27) dark++;
    }
    return { rows, dark };
  }, png.toString('base64'));
  assert.ok(result.rows > 15 && result.dark / result.rows > 0.47, JSON.stringify(result));
  console.log('Split contrast', result);
}

const place = (id) => '#stops [data-place=' + id + ']';
async function qualification(page) {
  const text = await page.innerText('#finds');
  assert.match(text, /surface above the pickup/i);
  assert.match(text, /vertical (crack|split)/i);
  assert.match(text, /north/i);
  assert.match(text, /approximate/i);
}
async function compare(page, option = '#photo-level') {
  await page.click('#layers');
  await page.click(option);
  await page.click('#close-options');
}
async function mapLayer(page, id) {
  await page.click('#layers');
  await page.click('#map-tab');
  await page.click('#layer-' + id);
  await page.click('#close-options');
}
async function angle(page, id) {
  await page.click('#book');
  await page.click(place(id));
  if (id === 'wreck') {
    await qualification(page);
    const button = page.getByRole('button', { name: 'Look ashore from the surface' });
    assert.equal(await button.getAttribute('aria-describedby'), 'split-note');
    assert.equal(await page.locator('#split-note').count(), 1);
    await button.focus();
    await photo(page, 'entry-' + page.viewportSize().width + '-' + (await page.inputValue('#pool')));
    await button.press('Enter');
  } else await page.tap('#near-view');
  await page.waitForSelector('#angle-note');
  assert.ok(await page.isVisible('#book:focus'));
}
async function back(page, id) {
  await page.click('#book');
  await page.click('#near-view');
  assert.ok(await page.isHidden('#angle-note'));
  await page.click('#back');
  assert.ok(await page.isVisible(place(id) + ':focus'));
  if (id === 'wreck') {
    await page.click(place('parking'));
    assert.equal(await page.getAttribute('#near-view', 'aria-describedby'), null);
    assert.equal(await page.locator('#split-note').count(), 0);
    await page.click('#back');
  }
  await page.click('#fold');
}

test('JB-025 JB-030 JB-032 JB-059 JB-144 JB-205 JB-L6 five viewpoints, layers and return on a small phone', async (t) => {
  const { page: p } = await open(t);
  await p.click('#enter');
  assert.equal(await p.inputValue('#pool'), '4857.83');
  assert.equal(await p.getAttribute('#book', 'aria-expanded'), 'false');
  assert.equal(await p.locator('#stops [data-place]').count(), 7);
  await p.evaluate(() => {
    THREE.Scene.prototype.onAfterRender = function (renderer, scene, camera) {
      if (renderer.domElement.closest('#map') && !renderer.getRenderTarget())
        window.mapFrame = { renderer, scene, camera };
    };
  });
  const depth = await p.inputValue('#depth');
  await compare(p);
  assert.equal(await p.inputValue('#pool'), '4861.07');
  assert.equal(await p.innerText('#pool-badge'), 'Dec 20, 2026 preview · 4861.07 ft');
  for (const [id, subject] of [
    ['parking', 'Picnic Road pullout'],
    ['inlet', 'The V from the lake'],
    ['bluff', 'Cliff from the lake'],
    ['wall', 'Underwater wall'],
    ['wreck', 'Above the pickup'],
  ]) {
    await angle(p, id);
    assert.equal(await p.innerText('#angle-note'), subject + ' · Model');
    assert.equal(await p.getAttribute('#book', 'aria-expanded'), 'false');
    assert.match(await p.innerText('#gauge'), /Water .+°F\s+Bubbles & Wink are ≈ .+ deep/);
    const png = await photo(p, id);
    assert.ok(
      await p.evaluate(() => {
        const rect = (id) => document.getElementById(id).getBoundingClientRect();
        return (
          rect('gauge').top >= rect('north').bottom && rect('angle-note').bottom <= rect('pool-badge').top
        );
      }),
      'Readouts clear the compass and historical level at ' + id,
    );
    if (id === 'parking') await pavement(p);
    if (id === 'inlet') {
      await p.click('#layers');
      await p.locator('#pool').press('Home');
      await p.click('#close-options');
      assert.equal(await p.inputValue('#pool'), '4845');
      await photo(p, 'low-inlet');
      await compare(p);
    }
    if (id === 'wreck') {
      assert.match(await p.innerText('#gauge'), /^View N /);
      await split(p, png);
      await mapLayer(p, 'ledges');
      assert.match(await p.innerText('#angle-note'), /Shelves hidden/);
      await photo(p, 'bare-bank');
      await mapLayer(p, 'ledges');
      await split(p, await photo(p, 'shelves-restored'));
      await p.setViewportSize({ width: 749, height: 375 });
      await split(p, await photo(p, 'rotated'));
      await p.setViewportSize({ width: 320, height: 568 });
      await p.click('#night');
      await photo(p, 'night');
      await p.click('#night');
      const { x, y, width, height } = await p.locator('#map canvas').boundingBox();
      await p.mouse.move(x + width / 2, y + height / 2);
      await p.mouse.down();
      await p.mouse.move(x + width * 0.58, y + height / 2, { steps: 3 });
      await p.mouse.up();
      assert.doesNotMatch(await p.innerText('#angle-note'), /Above the pickup/);
      await p.click('#book');
      await qualification(p);
      assert.match(await p.innerText('#bubble-line'), /moved the view/);
      await p.click('#fold');
    }
    await back(p, id);
  }
  await compare(p, '#pool-reset');
  assert.equal(await p.inputValue('#pool'), '4857.83');
  assert.equal(await p.inputValue('#depth'), depth);
  await p.click('#overview');
  assert.ok(await p.isHidden('#angle-note'));
  assert.equal(new URL(p.url()).hash, '');
});

test('JB-025 JB-059 JB-116 JB-117 touch and right-click wait for a fresh, unobscured bed choice', async (t) => {
  const { page: p } = await open(t, { width: 390, height: 844 });
  await p.click('#enter');
  const original = await p.inputValue('#depth');
  await compare(p);
  await angle(p, 'wreck');
  const canvas = p.locator('#map canvas');
  const { x, y, width, height } = await canvas.boundingBox();
  const center = { x: x + width / 2, y: y + height / 2 };
  const cdp = await p.context().newCDPSession(p);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [center] });
  const hidden = 'Rock detail hidden. Pick a point on the surveyed slope.';
  await p.getByText(hidden, { exact: true }).waitFor();
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await photo(p, 'touch-measure');
  assert.equal(await p.innerText('#gauge'), hidden);
  assert.ok(await p.isHidden('#modal'));
  assert.ok(await p.isHidden('#tape'));
  await p.click('#measure');
  await p.click('#layers');
  await p.locator('#pool').press('End');
  assert.equal(await p.inputValue('#pool'), '4870');
  await p.click('#close-options');
  await photo(p, 'high');
  await p.mouse.click(center.x, center.y, { button: 'right' });
  assert.equal(await p.innerText('#gauge'), hidden);
  // At High the independent (-3, -24) survey control has 8.6 ft of
  // water above it. Project the control through the 44-degree map lens.
  const pitch = Math.atan2(71.4 - 65.1, 58);
  const delta = Math.atan2(71.4 - 61.371, 61.5) - pitch;
  const py = center.y + (height * 0.5 * Math.tan(delta)) / Math.tan((22 * Math.PI) / 180);
  await p.mouse.click(center.x, py);
  assert.match(await p.innerText('#gauge'), /8\.[567] ft deep/);
  await p.click('#spans');
  assert.match(await p.innerText('#content'), /Last point · 8\.[567] ft deep/);
  await p.click('#close');
  assert.equal(await p.inputValue('#depth'), original);
  await p.click('#settings > summary');
  await p.click('#display-units');
  await p.keyboard.press('Escape');
  await p.waitForFunction(() => document.querySelector('#gauge').textContent.includes('2.6 m deep'));
  await photo(p, 'metric-measure');
  // A bed zoom retires the surface viewpoint. Inspect after Done too,
  // since measurement temporarily hides all angle labels with CSS.
  await p.click('#spans');
  await p.getByRole('button', { name: 'Zoom to this point' }).click();
  await p.click('#measure');
  assert.equal(await p.getAttribute('#measure', 'aria-pressed'), 'false');
  await photo(p, 'after-bed-zoom');
  assert.ok(await p.isHidden('#angle-note'), 'Surface title survived a bed zoom');
  await p.click('#book');
  assert.equal(await p.innerText('#near-view'), 'Look ashore from the surface');
  await p.locator('#near-view').press('Enter');
  assert.ok(await p.isVisible('#book:focus'));
  await p.click('#measure');
  await p.mouse.click(center.x, py);
  assert.match(await p.innerText('#gauge'), /2\.6 m deep/);
  await p.click('#layers');
  await p.locator('#pool').press('Home');
  assert.equal(await p.inputValue('#pool'), '4845');
  await p.click('#close-options');
  assert.ok(await p.isHidden('#tape'));
  assert.equal(await p.getAttribute('#measure', 'aria-pressed'), 'false');
  await photo(p, 'low');
  await compare(p, '#pool-reset');
  await p.click('#book');
  await p.locator('#near-view').press('Enter');
  await p.locator('#back').press('Enter');
  assert.ok(await p.isVisible(place('wreck') + ':focus'));
});

for (const recover of [true, false])
  test(
    'JB-004 JB-060 JB-126 held shelves ' + (recover ? 'recover' : 'fail') + ' after a new meeting',
    async (t) => {
      const invitation = (meet) =>
        encode({
          date: '2027-06-19',
          time: '10:00',
          system: 'US',
          goal: 'Wildlife',
          host: 'Guide A',
          message: 'Practice meeting',
          meet,
          profile: {
            altitude: ['4858', 'ft'],
            depth: ['45', 'ft'],
            duration: ['20', 'min'],
            oxygen: ['21', '%'],
            start: ['3000', 'psi'],
            turn: ['1500', 'psi'],
            reserve: ['500', 'psi'],
          },
        });
      const { page: p, release } = await open(t, { link: invitation('First meeting'), delay: true });
      await p.waitForSelector('#arrival');
      assert.match(await p.innerText('#arrival'), /First meeting/);
      await p.click('#visit');
      assert.ok(await p.isHidden('#map canvas'));
      await p.click('#settings > summary');
      await p.click('#pro');
      await p.fill('#meet', 'Local draft only');
      await p.evaluate((hash) => (location.hash = hash), invitation('Revised shop'));
      await p.waitForSelector('#edition-view');
      assert.match(await p.innerText('#edition-text'), /Revised shop/);
      assert.ok(await p.isHidden('#copyLink'));
      await p.click('#close');
      await p.waitForSelector('#dossier');
      const check = async () => {
        assert.match(await p.innerText('#dossier'), /Revised shop/);
        assert.doesNotMatch(await p.innerText('#dossier'), /First meeting|Local draft only/);
        assert.match(await p.innerText('#meet-pin'), /Lake parking/);
        assert.equal(await p.inputValue('#meet'), 'Local draft only');
        assert.equal(await p.getAttribute('#pro', 'aria-pressed'), 'false');
        assert.equal(await p.inputValue('#url'), '');
        assert.ok(await p.isHidden('#manual'));
      };
      await check();
      release(recover);
      if (recover) await p.waitForSelector('body.ready #map canvas', { state: 'attached' });
      else
        await p.waitForFunction(() =>
          document.querySelector('#scene-status').textContent.includes('unavailable'),
        );
      await check();
      await p.click('#open-world');
      if (recover) {
        await angle(p, 'wreck');
        await split(p, await photo(p, 'late-success'));
        const lost = await p.evaluate(() => {
          const canvas = document.querySelector('#map canvas');
          const ext = (canvas.getContext('webgl2') || canvas.getContext('webgl')).getExtension(
            'WEBGL_lose_context',
          );
          ext?.loseContext();
          return !!ext;
        });
        assert.ok(lost);
        await p.waitForFunction(() => !document.body.classList.contains('ready'));
      } else {
        await p.click(place('wreck'));
      }
      assert.ok(await p.isHidden('#near-view'));
      assert.ok(await p.isHidden('#angle-note'));
      assert.ok(await p.isVisible('#story'));
      await qualification(p);
      await p.locator('#finds').scrollIntoViewIfNeeded();
      await p.screenshot({ path: join(CAPTURES, recover ? 'graphics-loss.png' : 'no-shelves.png') });
      await p.click('[data-tab=dossier]');
      await check();
    },
  );

// JB-017, JB-053, JB-054, JB-188. Exercise the browser's navigation and
// retained fragment using stale interfaces, without depending on a remote
// host or keeping a second, historical copy of the app in this repository.
test('JB-054 JB-188 a partial update can retry once before the guide opens', async (t) => {
  const browser = await chromium.launch({ executablePath: CHROME_PATH });
  t.after(() => browser.close());
  // Same scheduled dive and complete proposal as the writer in delivery.cjs.
  const link = encode({
    date: '2027-07-08',
    time: '11:00',
    meet: 'Practice shop',
    host: '',
    message: '',
    goal: 'Truck & trailer',
    system: 'US',
    profile: {
      altitude: ['4858', 'ft'],
      depth: ['45', 'ft'],
      duration: ['20', 'min'],
      oxygen: ['21', '%'],
      start: ['3000', 'psi'],
      turn: ['1500', 'psi'],
      reserve: ['500', 'psi'],
    },
  });
  const html = readFileSync(join(STAGE, 'index.html'), 'utf8');
  const prior = html.replace('id="photo-level"', 'id="no-date-button"');
  const current = readFileSync(join(STAGE, 'src/outing.js'), 'utf8');
  const older = current.replace(/\n\s*pressureLabels,/, '');
  assert.notEqual(prior, html);
  assert.notEqual(older, current);
  for (const variant of ['update', 'old reader', 'query', 'closed', 'offline']) {
    const p = await browser.newPage({ viewport: { width: 320, height: 568 }, reducedMotion: 'reduce' });
    // The test host can have no network interfaces. Control the browser
    // signal independently of the responses served from our local fixture.
    await p.addInitScript(
      (online) => Object.defineProperty(navigator, 'onLine', { value: online }),
      variant !== 'offline',
    );
    const requests = [],
      errors = [];
    const blocked = Promise.withResolvers(),
      release = Promise.withResolvers();
    p.on('pageerror', (e) => errors.push(e.name));
    const query = variant === 'query' ? '?v=older' : '';
    const parked = variant === 'closed';
    let restored = false;
    await p.route('**/*', async (route) => {
      const req = route.request();
      const url = req.url();
      const file = new URL(url).pathname.slice(new URL(base).pathname.length) || 'index.html';
      if (
        !url.startsWith(base) ||
        !Object.hasOwn(manifest, 'site/' + file) ||
        /invite=|Practice/.test(url + JSON.stringify(req.headers()))
      ) {
        errors.push('Off-package request or invitation in request');
        return route.abort();
      }
      if (file === 'index.html') {
        requests.push(url);
        if (requests.length > 3) return route.abort();
        if (!restored && variant !== 'old reader' && requests.length === 1)
          return route.fulfill({ contentType: 'text/html', body: prior });
      }
      if (file === 'src/outing.js' && variant === 'old reader' && !restored)
        return route.fulfill({ contentType: 'text/javascript', body: older });
      if (file === 'src/app.js' && parked) {
        blocked.resolve();
        await release.promise;
      }
      if (file === 'vendor/three.min.js') return route.abort();
      return route.fulfill({ path: join(STAGE, file) });
    });
    await p.goto(base + query + link, { waitUntil: 'commit' });
    if (parked) {
      await blocked.promise;
      await p.click('#enter');
      release.resolve();
    }
    if (variant !== 'update') {
      const status = variant === 'closed' ? '#static-guide' : '#pending';
      await p
        .locator(status)
        .filter({ hasText: /No invitation has opened/ })
        .waitFor();
      await p.waitForFunction(() => document.getElementById('edition-label').textContent === 'Update needed');
      assert.equal(new URL(p.url()).hash, link);
      assert.ok(await p.isEnabled('#enter'));
      assert.equal(await p.textContent('#load-label'), 'Open the guide');
      assert.ok(await p.isHidden('#hello'));
      assert.ok(await p.isHidden('#arrival'));
      assert.ok(await p.isHidden('#received'));
      assert.ok(await p.isHidden('#visit'));
      assert.ok(await p.isHidden('#plan'));
      assert.deepEqual(requests, variant === 'old reader' ? [base, base + '?v=Shore1'] : [base + query]);
      if (variant === 'old reader') {
        await p.screenshot({ path: join(CAPTURES, 'mixed-version.png') });
        restored = true;
        await p.getByRole('button', { name: 'Reload this page' }).click();
      }
    }
    if (variant === 'update' || variant === 'old reader') {
      await p.waitForSelector('#arrival');
      assert.match(await p.innerText('#arrival'), /Practice shop/);
      assert.match(await p.innerText('#arrival'), /11:00 AM MT/);
      assert.equal(await p.textContent('#edition-label'), 'Shore 1');
      assert.equal(new URL(p.url()).hash, '');
      const urls = [base, base + '?v=Shore1'];
      if (restored) urls.push(base + '?v=Shore1');
      assert.deepEqual(requests, urls);
      await p.click('#visit');
      assert.match(await p.innerText('#dossier'), /Practice shop/);
      assert.match(await p.innerText('#dossier'), /45 ft/);
      assert.equal(await p.getAttribute('#pro', 'aria-pressed'), 'false');
    }
    await p.context().close();
    assert.deepEqual(errors, []);
  }
});
