// Replay with local files and invented data. No requests leave this browser.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { join, resolve } = require('node:path');
const { readFileSync } = require('node:fs');
const { pathToFileURL } = require('node:url');
const O = require('../../src/outing.js');
const root = resolve(__dirname, '../..'),
  base = 'https://lake.invalid/juniper/';
const oldLinks = require('../beta5-links.json');
const received = {
  date: '2027-06-15',
  system: 'SI',
  host: 'Guide A',
  message: 'Look for the wheels',
  meet: 'Bay A',
  goal: O.goals[1],
  profile: { altitude: ['0', 'm'], depth: ['14.2', 'm'] },
};
const hash = O.encode(received);
let browser;
before(async () => {
  browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || undefined,
    args: ['--enable-unsafe-swiftshader'],
  });
  console.log('Chromium', browser.version());
});
after(async () => {
  await browser?.close();
});
async function open(
  t,
  { url = '', phone = false, missing = '', noJS = false, hold = false, rawFile = false, localDate } = {},
) {
  const context = await browser.newContext({
    ...(localDate ? { timezoneId: 'America/Denver' } : {}),
    javaScriptEnabled: !noJS,
    viewport: phone ? { width: 390, height: 844 } : { width: 1366, height: 850 },
    isMobile: phone,
    hasTouch: phone,
    reducedMotion: 'reduce',
  });
  const p = await context.newPage();
  if (localDate) await p.clock.setFixedTime(new Date(localDate));
  p.setDefaultTimeout(15000);
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => {
    if (/shader error|INVALID_OPERATION/.test(m.text())) errors.push(m.text().slice(0, 100));
  });
  let release;
  const wait = new Promise((r) => (release = r));
  t.after(async () => {
    release();
    await context.close();
    assert.deepEqual(errors, []);
  });
  await context.route('**/*', async (route) => {
    const req = route.request(),
      u = req.url().split('#')[0];
    if (rawFile && u.startsWith('file:')) return route.continue();
    if (!u.startsWith(base) || req.method() !== 'GET') {
      errors.push('External request');
      return route.abort();
    }
    const name = u.slice(base.length).split('?')[0] || 'index.html';
    if (name === missing) return route.abort();
    if (hold && name === (hold === true ? 'vendor/three.min.js' : hold)) await wait;
    if (missing === 'corrupt basin' && name === 'src/basin.js')
      return route.fulfill({ contentType: 'text/javascript', body: "globalThis.JuniperBasin = 'bad';" });
    if (missing === 'corrupt' && name === 'src/grid.js')
      return route.fulfill({
        contentType: 'text/javascript',
        body: 'globalThis.JuniperGrid = {};',
      });
    return route.fulfill({ path: join(root, name) });
  });
  if (missing === '32-bit indices') {
    await p.addInitScript(() => {
      const getContext = HTMLCanvasElement.prototype.getContext;
      const getExtension = WebGLRenderingContext.prototype.getExtension;
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        return type === 'webgl2' ? null : getContext.call(this, type, ...args);
      };
      WebGLRenderingContext.prototype.getExtension = function (name) {
        if (name === 'OES_element_index_uint') {
          window.indexRequest = true;
          return null;
        }
        return getExtension.call(this, name);
      };
    });
    p.on('console', (message) => {
      if (message.text().includes('Missing WebGL extension OES_element_index_uint')) p.indexFallback = true;
    });
  }
  if (missing === 'webgl')
    await p.addInitScript(() => {
      const orig = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        return type.includes('webgl') ? null : orig.call(this, type, ...args);
      };
    });
  if (!noJS)
    await p.addInitScript(() =>
      Object.defineProperty(navigator, 'clipboard', { value: null, configurable: true }),
    );
  await p.goto((rawFile ? pathToFileURL(join(root, 'index.html')).href : base) + url, {
    waitUntil: hold === 'src/app.js' ? 'commit' : 'domcontentloaded',
  });
  p.release = release;
  p.snap = async (name) => {
    if (process.env.CAPTURES) await p.screenshot({ path: join(process.env.CAPTURES, name + '.png') });
  };
  return p;
}
async function nextWater(p) {
  if (await p.isHidden('#options')) await p.click('#layers');
  await p.click('#water-tab');
  const index = await p.locator('#water').evaluate((e) => (e.selectedIndex + 1) % e.length);
  await p.selectOption('#water', { index });
  await p.click('#close-options');
}
async function guideHome(p) {
  for (const id of ['#shelf', '#back']) if (await p.isVisible(id)) await p.click(id);
}
async function menu(p, button) {
  if (button === '#codes') await p.click('nav [data-tab=dossier]');
  if (!(await p.isVisible(button))) {
    if (!(await p.locator('#settings').evaluate((e) => e.open))) await p.click('#settings > summary');
    if (
      ['#share', '#guide-desk', '#gas-examples', '#dive-replay'].includes(button) &&
      !(await p.isVisible(button))
    )
      await p.click('#pro summary');
  }
  await p.click(button);
}
async function starter(p) {
  if (!(await p.isVisible('#player'))) {
    await openSection(p, 'extras');
    await p.click('#solo');
  }
}
async function seekAt(p, n) {
  await starter(p);
  await openSection(p, 'profile-toggle');
  await p.click('[data-position="' + n + '"]');
  await p.click('#profile-toggle summary');
}
async function openSection(p, box) {
  if (
    ['extras', 'places', 'field'].includes(box) &&
    (await p.isVisible('#book')) &&
    !(await p.isVisible('#fold'))
  )
    await p.click('#book');
  const sel = '#' + box;
  if (['extras', 'places', 'field'].includes(box) && !(await p.isVisible(sel))) await guideHome(p);
  if (['extras', 'places', 'field'].includes(box)) return p.waitForSelector(sel);
  if (!(await p.locator(sel).evaluate((e) => e.open))) await p.click(sel + ' > summary');
}
async function switchTo(p, name) {
  if (['plan', 'brief'].includes(name)) {
    if (!(await p.locator('#settings').evaluate((n) => n.open))) await p.click('#settings > summary');
    if (!(await p.locator('#pro').evaluate((n) => n.open))) await p.click('#pro > summary');
    return p.click('#pro [data-tab="' + name + '"]');
  }
  await p.click('nav [data-tab="' + name + '"]');
}
// JB-159, JB-171. An available action must not claim to be the current tool.
async function cleanMap(p) {
  await p.waitForSelector('#book');
  assert.equal(await p.getAttribute('#book', 'aria-expanded'), 'false');
  assert.ok(await p.isHidden('#fold'));
  assert.ok(await p.isHidden('#options'));
  assert.equal(await p.locator('#pins .active,.dock [aria-pressed=true]').count(), 0);
}
async function dismiss(p) {
  await p.click('#enter');
  await p.waitForSelector('#welcome', { state: 'hidden' });
}
test('V01–05 V13 V18 V24 copy only the selected details and fall back on damage', async (t) => {
  const p = await open(t, { missing: 'vendor/three.min.js' });
  await dismiss(p);
  await switchTo(p, 'brief');
  await p.fill('#before', 'PRIVATE');
  await switchTo(p, 'plan');
  await p.selectOption('#units', 'SI');
  await p.fill('#depth', '14.2');
  await p.fill('#altitude', '0');
  await menu(p, '#share');
  await p.fill('#date', '2027-06-15');
  await p.fill('#meet', 'Bay A');
  await p.check('#personalize');
  await p.fill('#host', 'Guest host');
  await p.fill('#message', 'Meet at A');
  await p.uncheck('#personalize');
  await p.click('#preview');
  await p.click('#copyLink');
  const readCopy = async () => O.decode(new URL(await p.inputValue('#url')).hash);
  const partial = await readCopy();
  assert.deepEqual(partial.profile, {});
  assert.equal(partial.message, '');
  assert.equal(partial.host, '');
  await p.click('#editInvite');
  await p.check('#personalize');
  await p.check('#include');
  await p.click('#preview');
  await p.click('#copyLink');
  const original = await readCopy();
  assert.equal(original.message, 'Meet at A');
  assert.deepEqual(original.profile, received.profile);
  assert.equal(await p.innerText('#edition-text'), O.describe(original));
  await p.click('#editInvite');
  await p.evaluate(() => (location.hash = 'bad=edition'));
  await p.waitForSelector('#status');
  assert.match(await p.innerText('#status'), /example dive/);
  assert.ok(await p.isHidden('#received'));
  assert.ok(await p.isHidden('#modal'));
  await switchTo(p, 'brief');
  assert.equal(await p.inputValue('#before'), 'PRIVATE');
});
test('V02–04 V15 V16 V19 changed and canceled edition keeps an independent draft', async (t) => {
  const p = await open(t, { url: hash, missing: 'webgl', phone: true });
  assert.match(await p.innerText('#arrival'), /Look for the wheels/);
  await contrast(p, '#arrival p');
  await p.snap('welcome-guest');
  await p.evaluate((h) => (location.hash = h), oldLinks.changed);
  await p.waitForFunction(() => !location.hash);
  assert.match(await p.innerText('#arrival'), /Bay B/);
  assert.equal(p.url(), base);
  await dismiss(p);
  await switchTo(p, 'plan');
  assert.equal(await p.inputValue('#depth'), '');
  p.once('dialog', (d) => d.accept());
  await p.click('#copyGroup');
  await p.fill('#depth', '13.9');
  await switchTo(p, 'brief');
  await p.fill('#during', 'My note');
  await p.selectOption('#sweep', 'No sweep');
  assert.match(await p.innerText('#spoken'), /without a sweep/);
  await p.selectOption('#outcome', 'Ended early');
  assert.doesNotMatch(await p.innerText('#spoken'), /Before entering|13.9|saw the pickup/);
  await p.selectOption('#outcome', 'Preparing');
  for (const status of ['Changed', 'Canceled']) {
    p.once('dialog', (d) => d.accept());
    await p.evaluate(
      (h) => (location.hash = h),
      status === 'Canceled' ? oldLinks.canceled : oldLinks.changed,
    );
    await p.waitForSelector('#modal[open]');
    const text = await p.innerText('#edition-text');
    if (status === 'Changed') assert.match(text, /Bay B/);
    else assert.doesNotMatch(text, /Bay B|14.2|Look for/);
    await p.click('#close');
  }
  assert.equal(await p.inputValue('#during'), 'My note');
  assert.match(await p.innerText('#spoken'), /canceled/);
  assert.doesNotMatch(await p.innerText('#spoken'), /Welcome to|Before entering|13.9/);
  await contrast(p, '#spoken article p');
  await p.snap('canceled');
  await p.click('#brief-context button');
  assert.match(await p.innerText('#spoken'), /13.9/);
  await switchTo(p, 'plan');
  assert.equal(await p.inputValue('#depth'), '13.9');
  assert.ok(await p.isHidden('#welcome'));
});
test('V06 V08–11 V17 V20 pause, inspect, change views, resume and lose context', async (t) => {
  const p = await open(t);
  await p.waitForSelector('body.ready');
  await contrast(p, '#limits');
  await p.snap('welcome');
  // V20. Let screen readers start at the heading. Neither Tab should activate the parking link.
  for (const id of ['welcome-title', 'meet-pin', 'walk', 'enter']) {
    if (id !== 'welcome-title') await p.keyboard.press('Tab');
    assert.equal(await p.evaluate(() => document.activeElement.id), id);
  }
  await p.keyboard.press('Enter');
  await p.waitForSelector('#welcome', { state: 'hidden' });
  await cleanMap(p);
  await p.snap('overview');
  await p.setViewportSize({ width: 1280, height: 720 });
  await p.click('#overview');
  await p.click('#layers');
  await p.click('#map-tab');
  await p.uncheck('#layer-labels');
  assert.ok(await p.isHidden('#pins'));
  await p.check('#layer-labels');
  await p.keyboard.press('Escape');
  await p.waitForTimeout(350);
  await p.snap('short');
  await p.setViewportSize({ width: 1366, height: 850 });
  await switchTo(p, 'plan');
  // Expand belongs to the split planner. Free swim already fills the map area.
  await p.fill('#depth', '45');
  await p.click('#expand');
  await p.waitForSelector('body.full');
  await p.keyboard.press('Escape');
  assert.ok(await p.isVisible('aside'));
  assert.equal(await p.getAttribute('#expand', 'aria-label'), 'Expand view');
  await switchTo(p, 'brief');
  await p.fill('#before', 'before');
  await p.fill('#after', 'after');
  await switchTo(p, 'explore');
  await openSection(p, 'places');
  await p.click('#stops [data-place=wreck]');
  assert.match(await p.innerText('#place'), /Pickup and trailer/);
  await p.click('#fold');
  await nextWater(p);
  await p.click('#night');
  await p.click('#dive');
  await p.waitForSelector('#computer');
  await p.snap('diver');
  await p.click('#leave-swim');
  assert.equal(await p.getAttribute('#book', 'aria-expanded'), 'false');
  await switchTo(p, 'plan');
  assert.equal(await p.inputValue('#depth'), '45');
  await p.locator('#map canvas').evaluate((e) => e.dispatchEvent(new Event('webglcontextlost')));
  await p.waitForSelector('#scene-status');
  await switchTo(p, 'brief');
  assert.equal(await p.inputValue('#before'), 'before');
  assert.equal(await p.inputValue('#after'), 'after');
  await p.evaluate(() => (location.hash = 'depth=60&first=OldMarker'));
  await p.waitForSelector('#status');
  assert.equal(await p.inputValue('#before'), 'before');
  assert.doesNotMatch(await p.innerText('body'), /OldMarker|Safe Rec Profile|within NDL/);
});
test('V06 V08 V20 phone walkthrough and briefing at narrow widths', async (t) => {
  const p = await open(t, { phone: true });
  await p.waitForSelector('body.ready');
  await p.tap('#enter');
  await cleanMap(p);
  await p.waitForTimeout(400);
  assert.ok(await p.isVisible('#pins button:nth-child(5)'), 'wreck pin in portrait');
  await orderedLandmarks(p);
  await p.snap('phone');
  await p.tap('#north');
  await orderedLandmarks(p);
  await p.snap('phone-north');
  await p.tap('#layers');
  await p.locator('#pool').press('Home');
  await p.tap('#pool-reset');
  await p.tap('#layers');
  await openSection(p, 'places');
  await p.tap('#stops [data-place=wreck]');
  await p.tap('#fold');
  await p.tap('#dive');
  await p.waitForSelector('#computer');
  await p.snap('phone-diver');
  await p.tap('#leave-swim');
  await p.tap('#adventure-tab');
  assert.ok(await p.isVisible('#cinema'));
  await p.tap('#exit-beat');
  assert.equal(await p.locator('#logbook').count(), 0);
  await switchTo(p, 'brief');
  assert.ok(await p.isVisible('#before'));
  for (const width of [320, 390, 768]) {
    await p.setViewportSize({ width, height: 740 });
    for (const tab of ['plan', 'brief', 'explore']) {
      await switchTo(p, tab);
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), tab + width);
    }
  }
});
for (const missing of [
  'vendor/three.min.js',
  'vendor/OrbitControls.js',
  'src/scene.js',
  'src/grid.js',
  'src/basin.js',
  'src/terrain.js',
  'src/geography.js',
  'src/shore.js',
  'src/habitat.js',
  'src/scenery.js',
  'src/wreck.js',
  'src/lake.js',
  'corrupt',
  'corrupt basin',
  '32-bit indices',
  'webgl',
]) {
  test('V13 V17 V19 legacy link and ' + missing + ' failure', async (t) => {
    const p = await open(t, { missing, url: '#depth=65&first=TestMarker' });
    assert.ok(await p.isVisible('#link-error'));
    assert.equal(p.url(), base);
    await p.waitForSelector('#enter:enabled');
    await p.keyboard.press('Escape');
    await p.waitForSelector('#welcome', { state: 'hidden' });
    await p.waitForFunction(() =>
      document.querySelector('#scene-status').textContent.includes('unavailable'),
    );
    if (missing === '32-bit indices') {
      assert.ok(await p.evaluate(() => window.indexRequest));
      assert.ok(p.indexFallback, 'the intended graphics capability check ran');
      assert.equal(await p.locator('#map canvas').count(), 0);
      await openSection(p, 'places');
      assert.ok(await p.isVisible('#stops'));
    }
    await switchTo(p, 'plan');
    // The public example survives a failed scene. The legacy 65 ft input must not.
    assert.equal(await p.inputValue('#depth'), '45');
    await switchTo(p, 'brief');
    assert.ok(await p.isVisible('#before'));
    assert.equal(await p.inputValue('#before'), '');
  });
}
test('V11–14 V19 plan integrity, processing order and reload', async (t) => {
  const p = await open(t, { missing: 'vendor/three.min.js' });
  await dismiss(p);
  await switchTo(p, 'plan');
  await p.selectOption('#units', 'SI');
  await p.fill('#depth', '14.2');
  await p.fill('#altitude', '0');
  await p.selectOption('#units', 'US');
  await p.fill('#duration', '35');
  await p.fill('#start', '3000');
  await p.fill('#turn', '3500');
  await switchTo(p, 'brief');
  assert.match(await p.innerText('#spoken'), /Check the pressures/);
  assert.doesNotMatch(await p.innerText('body'), /within NDL|safe rec profile|ready to dive/i);
  await switchTo(p, 'plan');
  await p.fill('#turn', '');
  await p.selectOption('#units', 'SI');
  assert.equal(await p.inputValue('#depth'), '14.2');
  assert.equal(await p.inputValue('#altitude'), '0');
  await p.selectOption('#goal', { index: 1 });
  await p.click('#findGoal');
  assert.match(await p.innerText('#place'), /Pickup and trailer/);
  p.once('dialog', (d) => d.accept());
  await p.reload();
  await p.waitForSelector('#welcome[open]');
  await dismiss(p);
  await switchTo(p, 'plan');
  assert.equal(await p.inputValue('#depth'), '');
});
test('V17 pending 3D cannot block the editor', async (t) => {
  const p = await open(t, { url: hash, hold: true, missing: 'vendor/OrbitControls.js' });
  await dismiss(p);
  await switchTo(p, 'brief');
  await p.fill('#before', 'Unsent');
  p.release();
  await p.waitForFunction(() => document.querySelector('#scene-status').textContent.includes('unavailable'));
  assert.equal(await p.inputValue('#before'), 'Unsent');
});
test('V17 interrupted core download leaves native notes and no fake edition', async (t) => {
  const p = await open(t, { url: hash, missing: 'src/outing.js' });
  assert.ok(await p.isVisible('#pending'));
  await dismiss(p);
  assert.ok(await p.isVisible('#before'));
  assert.ok(await p.isHidden('#received'));
});
test('V17 V20 scripts off, native notice and notes', async (t) => {
  const p = await open(t, { url: hash, noJS: true });
  await dismiss(p);
  assert.match(await p.innerText('body'), /Scripts are off/);
  await p.fill('#after', 'Question');
  assert.equal(await p.inputValue('#after'), 'Question');
});
async function contrast(p, selector) {
  const ratio = await p
    .locator(selector)
    .first()
    .evaluate((node) => {
      const lum = (color) => {
        const rgb = color
          .match(/\d+/g)
          .slice(0, 3)
          .map(Number)
          .map((value) => {
            const c = value / 255;
            return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
          });
        return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
      };
      let panel = node;
      while (getComputedStyle(panel).backgroundColor === 'rgba(0, 0, 0, 0)') panel = panel.parentElement;
      const fg = lum(getComputedStyle(node).color),
        bg = lum(getComputedStyle(panel).backgroundColor);
      return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
    });
  assert.ok(ratio >= 4.5, selector + ' contrast ' + ratio);
}

// A fixed central region excludes controls, progress, labels and the cursor.
// Ambient motion and animation are off. Require both change and restoration.
async function sampleFrame(p) {
  await p.mouse.move(0, 0);
  await p.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
  );
  const { x, y, width, height } = await p.locator('#map canvas').boundingBox();
  return p.screenshot({
    clip: {
      x: Math.floor(x + width * 0.27),
      y: Math.floor(y + height * 0.25),
      width: Math.floor(width * 0.46),
      height: Math.floor(height * 0.42),
    },
  });
}
async function views(p) {
  await openSection(p, 'places');
  await p.click('#stops [data-place=wreck]');
  await p.snap('truck');
  await p.click('#jump');
  await p.click('#layers');
  await p.click('#map-tab');
  await p.uncheck('#layer-labels');
  await p.keyboard.press('Escape');
  const diver = await sampleFrame(p);
  assert.ok(diver.length > 5000);
  await p.click('#perspective');
  const site = await sampleFrame(p);
  assert.ok(!site.equals(diver), 'camera must change the image');
  await p.click('#perspective');
  assert.ok(diver.equals(await sampleFrame(p)), 'return to the same wreck view');
  assert.equal(await p.inputValue('#progress'), '535');
  return diver;
}
test('V09–11 V25–26 scene changes, theme isolation and exact reset', async (t) => {
  const p = await open(t);
  await dismiss(p);
  await switchTo(p, 'plan');
  await p.fill('#depth', '44.3');
  await switchTo(p, 'explore');
  await p.waitForSelector('body.ready');
  const original = await views(p);
  await menu(p, '#theme');
  await p.snap('light');
  assert.equal(await p.getAttribute('html', 'data-theme'), 'day');
  assert.ok(original.equals(await sampleFrame(p)));
  await menu(p, '#theme');
  await p.click('#night');
  assert.ok(!original.equals(await sampleFrame(p)));
  await p.snap('night');
  await p.click('#night');
  assert.ok(original.equals(await sampleFrame(p)));
  await nextWater(p);
  const hazy = await sampleFrame(p);
  assert.ok(!original.equals(hazy));
  await p.snap('lake');
  await nextWater(p);
  const cutaway = await sampleFrame(p);
  assert.ok(!hazy.equals(cutaway) && !original.equals(cutaway));
  await p.snap('cutaway');
  await nextWater(p);
  assert.ok(original.equals(await sampleFrame(p)));
  await p.click('#layers');
  await p.click('#map-tab');
  await p.uncheck('#layer-wreck');
  await p.keyboard.press('Escape');
  assert.ok(!original.equals(await sampleFrame(p)));
  await p.snap('survey');
  await p.click('#layers');
  await p.click('#map-tab');
  await p.check('#layer-wreck');
  await p.keyboard.press('Escape');
  assert.ok(original.equals(await sampleFrame(p)));
  await p.click('#perspective');
  const start = await sampleFrame(p);
  const trace = await p.getAttribute('#profile', 'd');
  await p.click('#layers');
  await p.locator('#pool').press('Home');
  await p.keyboard.press('Escape');
  assert.equal(await p.inputValue('#pool'), '4845');
  assert.notEqual(trace, await p.getAttribute('#profile', 'd'));
  const low = await sampleFrame(p);
  assert.ok(!low.equals(start));
  await p.snap('low');
  await p.click('#layers');
  await p.locator('#pool').press('End');
  await p.keyboard.press('Escape');
  assert.equal(await p.inputValue('#pool'), '4870');
  assert.ok(!low.equals(await sampleFrame(p)));
  await p.snap('high');
  await p.click('#layers');
  await p.click('#pool-reset');
  await p.keyboard.press('Escape');
  assert.equal(await p.inputValue('#pool'), '4857.83');
  assert.equal(await p.getAttribute('#profile', 'd'), trace);
  assert.ok(start.equals(await sampleFrame(p)));
  assert.equal(await p.inputValue('#progress'), '535');
  await switchTo(p, 'plan');
  assert.equal(await p.inputValue('#depth'), '44.3');
});
test('V17 pending survey cannot interrupt editing', async (t) => {
  const p = await open(t, { hold: 'src/grid.js' });
  await dismiss(p);
  await switchTo(p, 'brief');
  await p.fill('#before', 'Keep this question');
  p.release();
  await p.waitForSelector('body.ready');
  assert.equal(await p.inputValue('#before'), 'Keep this question');
  assert.ok(await p.isHidden('#welcome'));
});
test('V20 short landscape controls remain reachable', async (t) => {
  const p = await open(t);
  await dismiss(p);
  await p.waitForSelector('body.ready');
  await cleanMap(p);
  for (const [width, height] of [
    [844, 390],
    [915, 412],
    [1024, 540],
    [1280, 720],
  ]) {
    await p.setViewportSize({ width, height });
    await p.click('#overview');
    await sampleFrame(p);
    await p.snap('landscape-' + width);
    if (width === 844 || width === 915) await orderedLandmarks(p);
    assert.ok(
      await p.evaluate(() => {
        const all = [...document.querySelectorAll('#pins button, .controls > button, #player')].filter(
          (e) => getComputedStyle(e).visibility === 'visible' && e.offsetWidth,
        );
        return all.every((a, i) =>
          all.slice(i + 1).every((b) => {
            const x = a.getBoundingClientRect(),
              y = b.getBoundingClientRect();
            return x.right <= y.left || x.left >= y.right || x.top >= y.bottom || x.bottom <= y.top;
          }),
        );
      }),
      'overlap at ' + width,
    );

    for (const id of ['overview', 'night', 'north', 'layers', 'expand', 'closer', 'farther']) {
      const accessible = await p.locator('#' + id).evaluate((e) => {
        const b = e.getBoundingClientRect();
        return e.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2));
      });
      assert.ok(accessible, id + ' at ' + width);
    }
    await p.click('#layers');
    assert.ok(await p.isVisible('#water'));
    await p.locator('#pool').press('End');
    assert.ok(
      await p.evaluate(
        () =>
          document.getElementById('options').getBoundingClientRect().bottom <=
          document.getElementById('stage').getBoundingClientRect().bottom,
      ),
      'open layers panel at ' + width,
    );
    await p.snap('options-' + width);
    await p.click('#pool-reset');
    await p.keyboard.press('Escape');
    await p.click('#expand');
    await p.click('#layers');
    await p.click('#map-tab');
    await p.uncheck('#layer-wreck');
    await p.check('#layer-wreck');
    await p.keyboard.press('Escape');
    await p.keyboard.press('Escape');
  }
});
async function orderedLandmarks(p) {
  await p.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
  );
  const boxes = [];
  for (const i of [1, 2, 5]) {
    const pin = p.locator('#pins button:nth-child(' + i + ')');
    assert.ok(await pin.isVisible(), 'visible landmark ' + i + ' at ' + p.viewportSize().width);
    boxes.push(await pin.boundingBox());
  }
  const [park, inlet, wreck] = boxes.map((b) => ({ x: b.x + b.width / 2, y: b.y + b.height }));
  assert.ok(park.x < inlet.x && park.y < inlet.y && inlet.x < wreck.x && inlet.y < wreck.y);
}
test('V30 V31 north reset after orbit preserves plan, cursor and water level', async (t) => {
  const p = await open(t);
  await dismiss(p);
  await p.waitForSelector('body.ready');
  await switchTo(p, 'plan');
  await p.fill('#depth', '37.5');
  await switchTo(p, 'explore');
  await seekAt(p, 535);
  await p.click('#layers');
  await p.locator('#pool').press('End');
  await p.keyboard.press('Escape');
  await p.click('#north');
  await p.snap('north-high');
  await orderedLandmarks(p);
  const angle = () => p.locator('#needle').evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).a);
  assert.ok((await angle()) > 0.9999);
  const start = await sampleFrame(p);
  const { x, y, width, height } = await p.locator('#map canvas').boundingBox();
  await p.mouse.move(x + width * 0.52, y + height * 0.39);
  await p.mouse.down();
  await p.mouse.move(x + width * 0.63, y + height * 0.28, { steps: 4 });
  await p.mouse.up();
  assert.ok(!start.equals(await sampleFrame(p)));
  assert.ok((await angle()) < 0.95);
  await p.locator('#north').press('Enter');
  assert.ok(start.equals(await sampleFrame(p)));
  assert.equal(await p.inputValue('#progress'), '535');
  assert.equal(await p.inputValue('#pool'), '4870');
  await switchTo(p, 'plan');
  assert.equal(await p.inputValue('#depth'), '37.5');
});

test('V32 V33 rock garden wildlife and underwater motion on a reduced-motion phone', async (t) => {
  const p = await open(t, { phone: true });
  await dismiss(p);
  await p.waitForSelector('body.ready');
  async function layer(name, on) {
    await p.click('#layers');
    await p.click('#map-tab');
    await p.setChecked('#layer-' + name, on);
    await p.keyboard.press('Escape');
  }
  assert.equal(await p.isChecked('#layer-motion'), false);
  await openSection(p, 'places');
  await p.click('#stops [data-place=rocks]');
  const garden = await sampleFrame(p);
  await p.snap('phone-garden');
  await layer('animals', false);
  assert.ok(
    !garden.equals(await sampleFrame(p)),
    'hiding wildlife must affect the center of the rock garden',
  );
  await layer('animals', true);
  assert.ok(garden.equals(await sampleFrame(p)));
  await layer('motion', true);
  const swim = await sampleFrame(p);
  await p.snap('moving-fish');
  assert.ok(!swim.equals(await sampleFrame(p)));
  await layer('motion', false);
  assert.ok(garden.equals(await sampleFrame(p)));
  await p.click('#back');
  await openSection(p, 'places');
  await p.click('#stops [data-place=wreck]');
  await p.click('#jump');
  const clear = await sampleFrame(p);
  const profile = await p.getAttribute('#profile', 'd');
  await p.snap('phone-clear');
  await nextWater(p);
  const lake = await sampleFrame(p);
  await p.snap('phone-lake');
  assert.ok(!clear.equals(lake));
  assert.ok(lake.equals(await sampleFrame(p)));
  await layer('motion', true);
  const moving = await sampleFrame(p);
  assert.ok(!moving.equals(await sampleFrame(p)));
  await layer('motion', false);
  assert.ok(lake.equals(await sampleFrame(p)));
  await nextWater(p);
  await nextWater(p);
  assert.ok(clear.equals(await sampleFrame(p)));
  assert.equal(await p.inputValue('#progress'), '535');
  assert.equal(await p.getAttribute('#profile', 'd'), profile);
});

// Only this in-memory destination changes. Successful resolution is the
// simulated external side effect, separate from the status shown in the UI.
async function delayedClipboard(p) {
  await p.evaluate(() => {
    window.deliveries = [];
    window.destination = '';
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText(link) {
          return new Promise((resolve, reject) =>
            deliveries.push({
              link,
              finish(ok) {
                if (ok) {
                  window.destination = link;
                  resolve();
                } else reject(Error('denied'));
              },
            }),
          );
        },
      },
    });
  });
  return {
    finish: async (index, ok) => {
      await p.waitForFunction((i) => deliveries.length > i, index);
      await p.evaluate(([i, didCopy]) => deliveries[i].finish(didCopy), [index, ok]);
      await p.waitForSelector('#copyLink:enabled', { state: 'attached' });
    },
    count: () => p.evaluate(() => deliveries.length),
    read: async () => O.decode(new URL(await p.evaluate(() => destination)).hash),
    write: async (i) => {
      await p.waitForFunction((index) => deliveries.length > index, i);
      return O.decode(new URL(await p.evaluate((index) => deliveries[index].link, i)).hash);
    },
  };
}
for (const how of ['late success', 'late failure', 'close and new', 'incoming link']) {
  test('V27 V29 delayed copy · ' + how, async (t) => {
    const p = await open(t, { missing: 'vendor/three.min.js', phone: true });
    const clip = await delayedClipboard(p);
    await dismiss(p);
    await menu(p, '#share');
    await p.fill('#date', '2027-06-15');
    await p.fill('#meet', 'Bay A');
    await p.check('#personalize');
    await p.fill('#message', 'Meet at A');
    await p.click('#preview');
    await p.click('#copyLink');
    const old = await clip.write(0);
    assert.equal(old.meet, 'Bay A');
    assert.equal(await clip.count(), 1);
    assert.ok(await p.isDisabled('#copyLink'));
    assert.doesNotMatch(await p.innerText('#copy-state'), /copied/i);
    if (how === 'incoming link') {
      p.once('dialog', (d) => d.accept());
      await p.evaluate((h) => (location.hash = h), hash);
      await p.waitForFunction(() => document.querySelector('#edition-text').innerText.includes('Guide A'));
    } else {
      if (how === 'close and new') {
        await p.keyboard.press('Escape');
        await menu(p, '#share');
        p.once('dialog', (d) => d.accept());
        await p.click('#clearInvite');
        assert.ok(await p.isHidden('#received'));
        assert.equal(await p.inputValue('#meet'), '');
        await p.fill('#date', '2027-06-17');
        await p.fill('#meet', 'Bay B');
      } else {
        await p.click('#editInvite');
        await p.fill('#meet', 'Bay B');
      }
      await p.click('#preview');
    }
    let visible = await p.innerText('#edition-text');
    assert.notEqual(visible, O.describe(old));
    assert.ok(await p.isDisabled('#copyLink'));
    await p.evaluate(() => document.querySelector('#copyLink').click());
    assert.equal(await clip.count(), 1);
    if (how === 'late success') await p.snap('pending-cancel');
    const ok = how !== 'late failure';
    await clip.finish(0, ok);
    if (how === 'incoming link') {
      assert.ok(await p.isHidden('#copyLink'));
      await p.click('#close');
      await menu(p, '#share');
      await p.click('#preview');
      visible = await p.innerText('#edition-text');
    }
    await p.waitForSelector('#copyLink:enabled');
    assert.equal(await clip.count(), 1);
    assert.match(await p.innerText('#copy-state'), ok ? /Earlier link copied/ : /Earlier copy failed/);
    if (ok) assert.deepEqual(await clip.read(), old);
    assert.ok(await p.isHidden('#manual'));
    assert.equal(await p.inputValue('#url'), '');
    await p.click('#copyLink');
    const target = await clip.write(1);
    assert.equal(O.describe(target), visible);
    if (how.startsWith('late')) {
      assert.equal(target.meet, 'Bay B');
      assert.doesNotMatch(visible, /Bay A|Meet at A/);
    }
    if (how === 'incoming link') assert.deepEqual(target, old);
    if (how === 'close and new') assert.notEqual(target.date, old.date);
    await clip.finish(1, false);
    await p.waitForSelector('#manual');
    const selected = await p.evaluate(() => {
      const n = document.activeElement;
      return n.value.slice(n.selectionStart, n.selectionEnd);
    });
    assert.deepEqual(O.decode(new URL(selected).hash), target);
    await p.click('#copyLink');
    assert.ok(await p.isHidden('#manual'));
    assert.equal(await p.inputValue('#url'), '');
    await clip.finish(2, true);
    await p.waitForSelector('#copyLink:enabled');
    assert.deepEqual(await clip.read(), target);
    assert.match(await p.innerText('#copy-state'), /Link copied/);
    const txt = await p.innerText('#edition-text');
    assert.ok(txt.includes(visible));
    console.log(
      how,
      'admitted one pending write, blocked overlap, decoded manual selection, retry and preview',
      target.date,
    );
    await p.click('#close');
    await switchTo(p, 'brief');
    assert.match(await p.innerText('#brief-context'), new RegExp(target.date));
    const spoken = await p.innerText('#spoken');
    assert.ok(spoken.includes(visible));
  });
}
test('V29 changed meeting, edition proposal and personal rehearsal remain distinct', async (t) => {
  const p = await open(t, { missing: 'vendor/three.min.js' });
  await dismiss(p);
  await switchTo(p, 'plan');
  await p.fill('#depth', '41');
  await menu(p, '#share');
  await p.fill('#date', '2027-06-15');
  await p.fill('#meet', 'Bay A');
  await p.check('#personalize');
  await p.fill('#message', 'Meet at A');
  await p.check('#include');
  await p.click('#preview');
  const old = await p.innerText('#edition-text');
  await p.click('#editInvite');
  await p.fill('#meet', 'Bay B');
  assert.ok(!(await p.isChecked('#personalize')));
  await p.check('#personalize');
  await p.click('#preview');
  assert.ok(await p.isVisible('#composer'));
  assert.match(await p.innerText('#modal-status'), /old welcome/);
  await p.check('#personalize');
  await p.fill('#message', 'Meet at B');
  await p.check('#include');
  await p.click('#preview');
  const next = await p.innerText('#edition-text');
  assert.notEqual(next, old);
  assert.match(next, /Bay B/);
  assert.match(next, /Meet at B/);
  assert.doesNotMatch(next, /Meet at A|Bay A/);
  await p.click('#close');
  await switchTo(p, 'brief');
  assert.ok((await p.innerText('#spoken')).includes(next));
  assert.match(await p.innerText('#spoken'), /Bay B/);
  assert.doesNotMatch(await p.innerText('#spoken'), /65 ft/);
  await p.selectOption('#sweep', 'No sweep');
  await menu(p, '#share');
  await p.click('#preview');
  const reissued = await p.innerText('#edition-text');
  await p.click('#close');
  assert.equal(await p.inputValue('#sweep'), 'No sweep');
  await switchTo(p, 'plan');
  await p.fill('#depth', '65');
  await switchTo(p, 'brief');
  assert.ok((await p.innerText('#spoken')).includes(reissued));
  await p.locator('#brief-context').scrollIntoViewIfNeeded();
  await p.snap('changed-brief');
  await p.click('#brief-context button');
  assert.match(await p.innerText('#spoken'), /65 ft/);
  await p.click('#brief-context button');
  assert.match(await p.innerText('#spoken'), /41 ft/);
});
for (const url of ['', '#adventure']) {
  test('V28 core delay keeps dismissal, selection and exit warning ' + url, async (t) => {
    const p = await open(t, { url, hold: 'src/app.js', missing: 'vendor/three.min.js' });
    await p.locator('#enter').click({ noWaitAfter: true });
    await p.fill('#before', 'Early note');
    await p.fill('#during', 'Keep typing');
    await p.locator('#during').evaluate((field) => field.setSelectionRange(5, 11));
    const warned = () => p.evaluate(() => !dispatchEvent(new Event('beforeunload', { cancelable: true })));
    assert.ok(await warned());
    p.release();
    await p.waitForSelector('body.interactive');
    assert.ok(await p.isHidden('#welcome'));
    assert.ok(await p.isVisible('#before'));
    await p.keyboard.type('going');
    assert.equal(await p.inputValue('#during'), 'Keep going');
    assert.equal(await p.inputValue('#before'), 'Early note');
    assert.ok(await warned());
  });
}
test('V28 keep unfinished work across views and re-enter conversions without leakage', async (t) => {
  const p = await open(t, { phone: true, missing: 'vendor/three.min.js' });
  await dismiss(p);
  await switchTo(p, 'plan');
  p.once('dialog', (d) => d.accept());
  await p.click('#reset');
  await p.selectOption('#units', 'SI');
  await p.fill('#depth', '14.2');
  await p.fill('#start', '200');
  await p.selectOption('#units', 'US');
  for (const id of ['#depth', '#start']) {
    const value = await p.inputValue(id);
    await p.fill(id, '');
    await p.fill(id, value);
    assert.ok(await p.isHidden('#issue'));
  }
  await menu(p, '#share');
  await p.fill('#date', '2027-06-15');
  await p.check('#include');
  await p.click('#preview');
  await p.click('#copyLink');
  const encoded = O.decode(new URL(await p.inputValue('#url')).hash);
  assert.deepEqual(encoded.profile, {
    altitude: ['4858', 'ft'],
    depth: ['14.2', 'm'],
    start: ['200', 'bar'],
  });
  await p.click('#close');
  await p.selectOption('#units', 'SI');
  assert.equal(await p.inputValue('#depth'), '14.2');
  assert.equal(await p.inputValue('#start'), '200');
  await p.fill('#turn', '210');
  await p.fill('#duration', '4.');
  await p.click('#plan details:has(#kit) summary');
  await p.check('#kit1');
  await switchTo(p, 'brief');
  await p.click('#brief-context button');
  await p.selectOption('#sweep', 'No sweep');
  await p.fill('#before', 'PRIVATE');
  await switchTo(p, 'plan');
  assert.equal(await p.inputValue('#duration'), '4.');
  assert.equal(await p.inputValue('#turn'), '210');
  assert.ok(await p.isChecked('#kit1'));
  await switchTo(p, 'brief');
  assert.equal(await p.inputValue('#before'), 'PRIVATE');
  assert.equal(await p.inputValue('#sweep'), 'No sweep');
  await menu(p, '#share');
  await p.fill('#date', '2027-06-15');
  await p.check('#include');
  await p.click('#preview');
  assert.ok(await p.isVisible('#composer'));
  await p.uncheck('#include');
  await p.click('#preview');
  await p.click('#copyLink');
  const blank = O.decode(new URL(await p.inputValue('#url')).hash);
  assert.deepEqual(blank.profile, {});
  assert.doesNotMatch(JSON.stringify(blank), /PRIVATE|No sweep/);
});

test('V27 V29 editing, Help and incoming links cannot hide or replace a pending result', async (t) => {
  const p = await open(t, { missing: 'vendor/three.min.js' });
  const clip = await delayedClipboard(p);
  await dismiss(p);
  await menu(p, '#share');
  await p.fill('#date', '2027-06-15');
  await p.fill('#meet', 'Bay A');
  await p.click('#preview');
  await p.click('#copyLink');
  const first = await clip.write(0);
  await p.click('#editInvite');
  assert.match(await p.innerText('#compose-state'), /progress/);
  await p.fill('#meet', 'Bay B');
  await clip.finish(0, true);
  assert.match(await p.innerText('#compose-state'), /Earlier link copied/);
  await p.click('#preview');
  assert.match(await p.innerText('#copy-state'), /Earlier link copied/);
  await p.click('#copyLink');
  const second = await clip.write(1);
  assert.equal(second.date, first.date);
  await p.click('#close');
  await menu(p, '#help');
  await clip.finish(1, true);
  assert.match(await p.innerText('#modal-status'), /Earlier link copied/);
  assert.deepEqual(await clip.read(), second);
  await p.click('#close');
  await menu(p, '#share');
  await p.fill('#meet', 'Unfinished update');
  p.once('dialog', (d) => d.accept());
  await p.evaluate((h) => (location.hash = h), hash);
  await p.waitForSelector('#edition-view');
  await p.click('#close');
  await menu(p, '#share');
  assert.equal(await p.inputValue('#meet'), 'Unfinished update');
  assert.ok(await p.isVisible('#composer'));
  assert.ok(await p.isHidden('#copyLink'));
});
test('V28 late invitation leaves an early note intact on acceptance', async (t) => {
  const p = await open(t, { hold: 'src/app.js', url: hash, missing: 'vendor/three.min.js' });
  await p.locator('#enter').click({ noWaitAfter: true });
  await p.fill('#during', 'Early question');
  p.once('dialog', (d) => d.accept());
  p.release();
  await p.waitForSelector('#edition-text');
  assert.ok(await p.isHidden('#welcome'));
  await p.click('#close');
  assert.ok(await p.isVisible('#during'));
  assert.equal(await p.inputValue('#during'), 'Early question');
  assert.match(await p.innerText('#brief-context'), /Jun 15, 2027/);
});

async function visiblePlate(p) {
  await p.evaluate(async () => {
    const src = getComputedStyle(document.querySelector('.plate')).backgroundImage;
    const image = new Image();
    image.src = src.slice(5, -2);
    await image.decode();
    if (image.naturalHeight !== 700) throw Error('Undecodable field plate');
  });
}
// Compare decoded pixels across two separate CSS resizes. GPU rounding
// can change one color channel by one step in an otherwise identical crop.
async function changedPixels(p, left, right, region = null) {
  return p.evaluate(
    async ([sources, crop]) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      async function decode(source) {
        const img = new Image();
        img.src = 'data:image/png;base64,' + source;
        await img.decode();
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        if (crop) {
          const [x, y, w, h] = crop.map((v, i) =>
            Math.round(v * (i % 2 ? img.height / 1024 : img.width / 1536)),
          );
          return ctx.getImageData(x, y, w, h).data;
        }
        return ctx.getImageData(0, 0, img.width, img.height).data;
      }
      const a = await decode(sources[0]),
        b = await decode(sources[1]);
      if (a.length !== b.length) throw Error('Frame size changed');
      let changed = 0;
      for (let i = 0; i < a.length; i += 4) {
        if (Math.max(...[0, 1, 2].map((j) => Math.abs(a[i + j] - b[i + j]))) > 2) changed++;
      }
      return changed;
    },
    [[left.toString('base64'), right.toString('base64')], region],
  );
}
test('V36 spotter on a phone changes the rendered view and preserves the rehearsal', async (t) => {
  const p = await open(t, { phone: true });
  await dismiss(p);
  await p.waitForSelector('body.ready');
  await switchTo(p, 'plan');
  await p.fill('#depth', '43');
  await p.fill('#turn', '1700');
  await switchTo(p, 'explore');
  await seekAt(p, 535);
  await openSection(p, 'extras');
  await p.tap('#spot');
  await visiblePlate(p);
  assert.ok(
    await p.evaluate(() => {
      const ids = Array.from(document.querySelectorAll('[id]'), (el) => el.id);
      return new Set(ids).size === ids.length;
    }),
  );
  assert.match(await p.innerText('#subject'), /pickup/);
  const pickup = await sampleFrame(p);
  await p.snap('pickup-guide');
  await p.tap('#shelf');
  await seekAt(p, 0);
  await openSection(p, 'extras');
  await p.tap('#spot');
  const inletCursor = await sampleFrame(p);
  await p.snap('pickup-0');
  assert.equal(
    await changedPixels(p, pickup, inletCursor),
    0,
    'paused buddies and cursor must not cover the subject',
  );
  await p.tap('#shelf');
  await seekAt(p, 535);
  await openSection(p, 'extras');
  await p.tap('#spot');
  assert.ok(
    await p.evaluate(
      () =>
        getComputedStyle(document.querySelector('.plate')).backgroundImage.includes('field.svg') ||
        getComputedStyle(document.querySelector('.plate')).backgroundImage.includes('data:image/svg'),
    ),
  );
  await p.tap('#later');
  assert.ok((await changedPixels(p, pickup, await sampleFrame(p))) > 5000);
  await p.snap('catfish-guide');
  await p.tap('#earlier');
  assert.equal(await changedPixels(p, pickup, await sampleFrame(p)), 0);
  let clues = 0;
  for (const term of [/pickup/, /Catfish/, /walleye/, /crayfish/, /moving V/, /Picnic Road/, /marker/]) {
    assert.match(await p.innerText('#subject'), term);
    if (await p.isVisible('#bonus')) {
      assert.ok(!(await p.isVisible('#bonus p')));
      await p.tap('#bonus summary');
      assert.ok(await p.isVisible('#bonus p'));
      clues++;
    }
    await p.tap('#later');
  }
  assert.equal(clues, 5);
  assert.ok(await p.isVisible('#spot'));
  assert.equal(await p.inputValue('#progress'), '535');
  await switchTo(p, 'plan');
  assert.equal(await p.inputValue('#depth'), '43');
  assert.equal(await p.inputValue('#turn'), '1700');
});

test('V37 JB-180 keyboard reading with no graphics and no autoplay', async (t) => {
  const p = await open(t, { missing: 'vendor/three.min.js', phone: true });
  await dismiss(p);
  await p.setViewportSize({ width: 320, height: 568 });
  await openSection(p, 'extras');
  await p.locator('#tales').press('Enter');
  assert.equal(await p.innerText('#guide-heading'), 'Cove history');
  assert.equal(await p.locator('#caption a').innerText(), 'layers of rock');
  assert.equal(await p.locator('#story-play,#bonus,#credit').count(), 0);
  await p.snap('history');
  for (const part of [/Water/, /Before/, /mystery/]) {
    await p.click('#later');
    assert.match(await p.innerText('#subject'), part);
  }
  assert.match(await p.innerText('#caption'), /when.*how/i);
  await p.click('#later');
  assert.ok(await p.isVisible('#tales:focus'));
  await p.click('#spot');
  assert.equal(await p.innerText('#guide-heading'), 'Spotter’s guide');
  await p.snap('spot');
  await p.click('#shelf');
  assert.ok(await p.isVisible('#spot:focus'));
});

test('V36 missing field script leaves tour and rehearsal available', async (t) => {
  const p = await open(t, { missing: 'src/field.js', hold: true });
  await dismiss(p);
  await p.click('#adventure-tab');
  assert.match(await p.innerText('#talker'), /Wink/);
  await p.click('#advance');
  assert.match(await p.innerText('#speech'), /love diving Pueblo/);
  await p.click('#exit-beat');
  assert.ok(!(await p.isVisible('#spot')));
  await switchTo(p, 'brief');
  await p.click('#present');
  assert.match(await p.innerText('#cards'), /Personal rehearsal/);
});

test('JB-065 keep a rehearsal privately through a second link and a damaged one', async (t) => {
  const p = await open(t, { phone: true, missing: 'webgl', url: hash });
  await p.setViewportSize({ width: 320, height: 568 });
  await dismiss(p);
  await switchTo(p, 'brief');
  await p.fill('#before', 'PRIVATE');
  await p.click('#present');
  await p.click('#size-cards');
  await p.click('#cue-next');
  const article = p.locator('#cards article');
  await p.click('#cue-map button:last-child');
  const stop = await p.innerText('#cue-map .atlas-title');
  const send = async (value) => {
    await p.evaluate((h) => (location.hash = h), value);
    await p.waitForFunction(() => !location.hash);
    await p.waitForSelector('#keep-place');
    assert.equal(await p.innerText('#cue-heading'), 'New link received');
    assert.doesNotMatch(await p.innerText('#cards'), /PRIVATE|Guide A|Bay A|Bay B|14.2|Get our bearings/);
    assert.equal(await p.locator('#cue-map').innerHTML(), '');
  };
  for (const state of ['guide', 'group', 'closed map', 'paused']) {
    await article.evaluate((node) => (node.scrollTop = 130));
    if (state === 'group' || state === 'closed map') {
      await p.click('#show-group');
      if (state === 'closed map') await p.click('#end-cards');
    }
    if (state === 'paused') await p.click('#end-cards');
    await send(oldLinks.changed);
    await send('#unsupported');
    await p.keyboard.press('Escape');
    assert.ok(await p.isVisible('#keep-place'));
    await p.click('#keep-place');
    assert.equal(await p.innerText('#cue-heading'), 'Rehearsal paused');
    assert.ok(await p.isHidden('#keep-place'));
    await p.click('#return-private');
    assert.ok(await p.isHidden('#modal'));
    assert.equal(await p.inputValue('#before'), 'PRIVATE');
    await p.click('#resume-cards');
    assert.equal(await p.innerText('#cue-heading'), 'Get our bearings');
    assert.match(await p.innerText('#cue-source'), /Guide A/);
    assert.equal(await p.innerText('#cue-map .atlas-title'), stop);
    assert.equal(await article.evaluate((node) => node.scrollTop), 130);
    assert.ok(await article.evaluate((node) => document.activeElement === node));
  }
  await send(oldLinks.changed);
  await send(oldLinks.canceled);
  await p.click('#return-private');
  await p.waitForSelector('#modal[open]');
  assert.equal(await p.innerText('#title'), 'Outing canceled');
  assert.ok(await p.isHidden('#resume-cards'));
  assert.equal(await p.inputValue('#before'), 'PRIVATE');
});

test('JB-065 a finished rehearsal has no place to keep', async (t) => {
  const p = await open(t, { phone: true, missing: 'webgl', url: hash });
  await dismiss(p);
  await switchTo(p, 'brief');
  await p.click('#present');
  for (let n = 0; n < 30 && (await p.isVisible('#cue-next')); n++) await p.click('#cue-next');
  assert.equal(await p.innerText('#cue-heading'), 'End of rehearsal');
  await p.evaluate((h) => (location.hash = h), oldLinks.changed);
  await p.waitForFunction(() => !location.hash);
  assert.equal(await p.innerText('#cue-heading'), 'New link received');
  assert.ok(await p.isHidden('#keep-place'));
  await p.click('#return-private');
  assert.ok(await p.isVisible('#modal'));
  assert.ok(await p.isHidden('#resume-cards'));
});

test('V38 cards follow live edition changes, private notes stay off screen', async (t) => {
  const p = await open(t, { missing: 'webgl', url: hash, phone: true });
  await dismiss(p);
  await switchTo(p, 'brief');
  await p.fill('#during', 'NOTE-382');
  await p.selectOption('#sweep', 'No sweep');
  await p.click('#present');
  assert.match(await p.innerText('#cue-source'), /Received · Jun 15, 2027 · Guide A/);
  for (let n = 0; n < 12 && (await p.innerText('#cue-heading')) !== 'Buddy teams'; n++)
    await p.click('#cue-next');
  assert.equal(await p.innerText('#cue-heading'), 'Buddy teams');
  assert.match(await p.innerText('#cue-lines'), /Identify the last pair and who will account for them/);
  await p.snap('no-sweep');
  await p.click('#cue-back');
  await p.evaluate((h) => (location.hash = h), O.encode({ ...received, message: 'REJECT ME' }));
  await p.waitForSelector('#return-private');
  assert.doesNotMatch(await p.innerText('#cards'), /NOTE-382|REJECT ME/);
  await p.click('#return-private');
  assert.match(await p.innerText('#edition-text'), /REJECT ME/);
  await p.click('#close');
  await p.click('#present');
  await p.evaluate(() => (location.hash = 'unsupported'));
  await p.waitForSelector('#return-private');
  assert.match(await p.innerText('#cards'), /New link received/);
  assert.match(await p.innerText('#cue-lines'), /Stop sharing.*ends this rehearsal/);
  assert.ok(await p.isVisible('#keep-place'));
  await p.snap('interruption-cover');
  await p.keyboard.press('Escape');
  assert.ok(await p.isVisible('#cards'));
  await p.click('#return-private');
  assert.match(await p.innerText('#status'), /example dive/);
  assert.ok(await p.isHidden('#resume-cards'));
  await p.click('#present');
  for (const status of ['Changed', 'Canceled']) {
    await p.evaluate(
      (h) => (location.hash = h),
      status === 'Canceled' ? oldLinks.canceled : oldLinks.changed,
    );
    await p.waitForSelector('#return-private');
    assert.doesNotMatch(await p.innerText('#cards'), /NOTE-382|Bay B|Welcome|14.2|ABC123/);
    await p.snap('interrupted-cards');
    p.once('dialog', (d) => d.accept());
    await p.click('#return-private');
    await p.waitForSelector('#modal[open]');
    assert.ok(!(await p.isVisible('#cards')));
    await p.click('#close');
    await p.click('#present');
    assert.match(await p.innerText('#cue-source'), /Received/);
    assert.equal(await p.innerText('#cue-heading'), status === 'Changed' ? 'Welcome' : 'Canceled');
    assert.doesNotMatch(await p.innerText('#cards'), /14.2|NOTE-382|Look for the wheels/);
  }
  await p.snap('canceled-cards');
  assert.match(await p.innerText('#cue-lines'), /canceled/);
  await p.click('#cue-next');
  assert.equal(await p.innerText('#cue-heading'), 'Follow up');
  assert.doesNotMatch(await p.innerText('#cards'), /Before entering|sweep|Welcome|Bay B/);
  await p.click('#cue-next');
  assert.match(await p.innerText('#cards'), /Stop sharing/);
  await p.click('#return-private');
  assert.ok(!(await p.isVisible('#cards')));
  assert.equal(await p.inputValue('#during'), 'NOTE-382');
  await p.click('#brief-context button');
  for (const outcome of ['Preparing', 'Returned', 'Ended early', 'Changed', 'Canceled']) {
    await p.selectOption('#outcome', outcome);
    await p.click('#present');
    const headings = [];
    while (await p.isVisible('#cue-next')) {
      assert.match(await p.innerText('#cue-source'), /Personal rehearsal/);
      assert.doesNotMatch(await p.innerText('#cards'), /14.2|NOTE-382|Look for the wheels/);
      // The written checklist and the read-aloud cards format their role labels differently.
      const written = await p.textContent('#spoken');
      const lines = await p.locator('#cue-lines p span').allTextContents();
      assert.ok(lines.length);
      for (const line of lines) assert.ok(written.includes(line), line);
      headings.push(await p.innerText('#cue-heading'));
      assert.equal(new Set(headings).size, headings.length, 'A card must never loop back on itself');
      assert.ok(headings.length <= (outcome === 'Changed' ? 16 : outcome === 'Preparing' ? 14 : 8));
      await p.click('#cue-next');
    }
    await p.click('#return-private');
    const preparing = ['Preparing', 'Changed'].includes(outcome);
    assert.equal(headings[0], outcome === 'Preparing' ? 'Welcome' : outcome);
    const checklist = await p.locator('#spoken h3').allTextContents();
    for (const title of ['Before entering', 'Buddy check', 'Emergency roles'])
      assert.equal(checklist.includes(title), preparing);
    for (const title of ['Welcome', 'Buddy teams', 'Recall & emergency plan', 'Ready together'])
      assert.equal(headings.includes(title), preparing);
    assert.equal(headings.includes('What’s different?'), outcome === 'Changed');
    assert.equal(headings.includes('Compare sightings'), ['Ended early', 'Returned'].includes(outcome));
    assert.equal(headings.includes('What changed?'), outcome === 'Ended early');
    assert.equal(checklist.includes('Guide feedback'), outcome !== 'Canceled');
    if (!preparing) assert.equal(headings.includes('Guide feedback'), outcome !== 'Canceled');
  }
});

test('V36 missing artwork leaves the camera story and clues readable', async (t) => {
  const p = await open(t, { missing: 'assets/field.svg', hold: true });
  await dismiss(p);
  await openSection(p, 'extras');
  await p.click('#spot');
  await p.click('#bonus summary');
  assert.match(await p.innerText('#caption'), /wheels/);
  assert.match(await p.innerText('#bonus p'), /shelf/);
  await p.click('#shelf');
  await p.click('#adventure-tab');
  assert.match(await p.innerText('#talker'), /Wink/);
  await p.click('#advance');
  assert.match(await p.innerText('#speech'), /love diving Pueblo/);
  await p.click('#exit-beat');
});

async function onScreen(p, selector) {
  await p.waitForFunction(
    (sel) => {
      const rect = document.querySelector(sel).getBoundingClientRect();
      return (
        rect.height > 0 &&
        rect.top >= document.querySelector('header').getBoundingClientRect().bottom - 1 &&
        rect.bottom <= innerHeight + 1
      );
    },
    selector,
    { timeout: 3000 },
  );
}
test('V39 Bubbles on a phone, first-person account, artwork and neutral return', async (t) => {
  const p = await open(t, { phone: true });
  await p.waitForSelector('body.ready');
  assert.match(await p.innerText('#hello'), /I’m Bubbles/);
  const art = await p.evaluate(async () => {
    const css = getComputedStyle(document.querySelector('#hello .pixel'));
    const image = new Image();
    image.src = css.backgroundImage.slice(5, -2);
    await image.decode();
    const sheet = document.querySelector('#diver-cels');
    await sheet.decode();
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 172;
    const ctx = canvas.getContext('2d');
    const row = (img) => {
      ctx.clearRect(0, 0, 512, 172);
      ctx.drawImage(img, 0, 0);
      return ctx.getImageData(0, 0, 512, 172).data;
    };
    const greeting = row(sheet);
    return [
      image.naturalWidth,
      image.naturalHeight,
      css.animationName,
      row(image).every((v, i) => v === greeting[i]),
    ];
  });
  assert.deepEqual(art, [512, 172, 'none', true]);
  await p.snap('wave');
  await dismiss(p);
  await p.snap('bubbles-home');
  await openSection(p, 'extras');
  await p.tap('#dive-log');
  await p.tap('#buoy-story summary');
  assert.match(await p.innerText('#memory'), /A buddy.*buoy/);
  await p.snap('bubbles-log');
  await openSection(p, 'extras');
  await p.tap('#dive-log');
  await p.tap('#adventure-tab');
  for (let i = 0; i < 6; i++) {
    await onScreen(p, '#advance');
    assert.ok(await p.isVisible('#talker'));
    await p.tap('#advance');
  }
  await p.tap('#exit-beat');
  await p.tap('#overview');
  await openSection(p, 'extras');
  await p.tap('#spot');
  await p.tap('#bonus summary');
  assert.ok(await p.isVisible('#bonus p'));
  await onScreen(p, '#bonus p');
  await onScreen(p, '#layers');
  await p.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
  );
  await p.snap('bubbles-clue');
  await p.tap('#shelf');
  await menu(p, '#settings .storyteller-switch');
  assert.equal(await p.getAttribute('#adventure-tab', 'aria-label'), 'Resume adventure');
  await p.tap('#adventure-tab');
  assert.equal(await p.innerText('#talker'), '');
  assert.match(await p.innerText('#speech'), /V/);
  await p.tap('#exit-beat');
  for (const tab of ['plan', 'brief']) {
    await switchTo(p, tab);
    assert.doesNotMatch(await p.innerText('#' + tab), /Bubbles|buddy found/);
  }
});

test('V39 keyboard, both palettes, missing art and small screen text', async (t) => {
  const p = await open(t, { missing: 'assets/bubbles.webp', hold: true });
  await p.setViewportSize({ width: 320, height: 720 });
  await dismiss(p);
  await openSection(p, 'extras');
  await p.locator('#dive-log').press('Enter');
  await p.snap('no-art');
  await p.locator('#buoy-story summary').press('Enter');
  assert.match(await p.innerText('#memory'), /floating/);
  for (let i = 0; i < 2; i++) {
    await contrast(p, '#memory h2');
    await menu(p, '#theme');
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  await p.click('#settings > summary');
  await p.locator('#settings .storyteller-switch').press('Enter');
  assert.ok(!(await p.isVisible('#memory')));
  await p.click('#settings > summary');
  await p.locator('#settings .storyteller-switch').press('Enter');
  assert.ok(!(await p.isVisible('#memory')));
  await p.click('#adventure-tab');
  assert.match(await p.innerText('#lines'), /Wink/);
});

test('V39 wave changes visible pixels only when motion is allowed', async (t) => {
  const p = await open(t, { hold: true });
  await p.emulateMedia({ reducedMotion: 'no-preference' });
  const pose = p.locator('#hello .pixel');
  await pose.evaluate(async (el) => {
    const img = new Image();
    img.src = getComputedStyle(el).backgroundImage.slice(5, -2);
    await img.decode();
    const a = el.getAnimations()[0];
    a.pause();
    a.currentTime = 0;
  });
  const still = await pose.screenshot();
  await pose.evaluate((el) => (el.getAnimations()[0].currentTime = 550));
  assert.ok((await changedPixels(p, still, await pose.screenshot())) > 100);
  await p.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await pose.evaluate((el) => el.getAnimations().length), 0);
});

test('V40 cancellation wins on initial load, during a story and on return', async (t) => {
  const cancel = oldLinks.canceled;
  const p = await open(t, { url: cancel, missing: 'webgl', phone: true });
  assert.match(await p.innerText('#arrival'), /canceled/i);
  assert.doesNotMatch(await p.innerText('#welcome'), /Bubbles/);
  await dismiss(p);
  assert.doesNotMatch(await p.innerText('#explore'), /Bubbles/);
  async function replace(url) {
    p.once('dialog', (d) => d.accept());
    await p.evaluate((h) => (location.hash = h), url);
    await p.waitForSelector('#modal[open]');
    await p.click('#close');
  }
  await replace(hash);
  await openSection(p, 'extras');
  await p.click('#dive-log');
  assert.ok(await p.isVisible('#memory'));
  await replace(cancel);
  await onScreen(p, '#received');
  await p.snap('bubbles-canceled');
  assert.ok(!(await p.isVisible('#memory')));
  assert.doesNotMatch(await p.innerText('#explore'), /Bubbles/);
  await replace(hash);
  await openSection(p, 'extras');
  assert.ok(await p.isVisible('#dive-log'));
  assert.ok(!(await p.isVisible('#memory')));
  await p.click('#adventure-tab');
  await replace(cancel);
  assert.ok(await p.isHidden('#cinema'));
  await switchTo(p, 'brief');
  assert.match(await p.innerText('#spoken'), /canceled/);
  await switchTo(p, 'explore');
  assert.doesNotMatch(await p.innerText('#explore'), /Bubbles/);
  await replace(hash);
  await menu(p, '#settings .storyteller-switch');
  await replace(cancel);
  await replace(hash);
  await openSection(p, 'settings');
  assert.equal(await p.innerText('#settings .storyteller-switch'), 'Show Bubbles');
  assert.ok(await p.isHidden('#cinema'));
});

test('V40 waiting for the core cannot introduce Bubbles ahead of the host', async (t) => {
  const p = await open(t, { url: hash, hold: 'src/app.js' });
  await p.waitForSelector('#pending');
  assert.doesNotMatch(await p.innerText('#welcome'), /Bubbles/);
  p.release();
  await p.waitForSelector('#arrival');
  assert.match(await p.innerText('#arrival'), /Guide A/);
  assert.doesNotMatch(await p.innerText('#welcome'), /Bubbles/);
  await dismiss(p);
  await openSection(p, 'extras');
  assert.ok(await p.isVisible('#dive-log'));
});

test('V40 missing styles cannot expose the storyteller on cancellation', async (t) => {
  const p = await open(t, {
    url: oldLinks.canceled,
    missing: 'style.css',
    hold: true,
  });
  await dismiss(p);
  assert.ok(await p.isHidden('#cinema'));
  assert.ok(!(await p.isVisible('.hero .teller')));
  assert.doesNotMatch(await p.innerText('#explore'), /Bubbles/);
  assert.ok(await p.isHidden('#walk'));
  assert.ok(!(await p.isVisible('#bubble-line')));
});

test('V41 phone log keeps the joke optional and the crew out of the briefing', async (t) => {
  const p = await open(t, { phone: true, missing: 'webgl' });
  assert.doesNotMatch(await p.innerText('#welcome'), /survey|2023/);
  assert.match(await p.innerText('#limits'), /approximate/);
  await dismiss(p);
  await openSection(p, 'extras');
  await p.tap('#dive-log');
  await p.locator('#buddies').evaluate((img) => img.decode());
  await onScreen(p, '#memory h2');
  await onScreen(p, '#buddies');
  await p.snap('wink');
  assert.match(await p.innerText('#memory'), /Wink.*If you wear a wetsuit/);
  assert.doesNotMatch(await p.innerText('#memory'), /always wears/);
  await p.tap('#punchline summary');
  await onScreen(p, '#punchline p:last-child');
  assert.match(await p.innerText('#memory'), /always wears/);
  await p.snap('punchline');
  await menu(p, '#settings .storyteller-switch');
  assert.doesNotMatch(await p.innerText('#explore'), /Wink|wetsuit|Pip/);
  await menu(p, '#settings .storyteller-switch');
  await openSection(p, 'extras');
  await p.tap('#dive-log');
  assert.doesNotMatch(await p.innerText('#memory'), /always wears/);
  await switchTo(p, 'brief');
  await menu(p, '#help');
  assert.match(await p.innerText('#content'), /2023 Pueblo Reservoir survey/);
});
test('V41 keyboard and missing crew art preserve both stories', async (t) => {
  const p = await open(t, { missing: 'assets/buddies.webp', hold: true });
  await p.setViewportSize({ width: 320, height: 720 });
  await dismiss(p);
  await openSection(p, 'extras');
  for (const sel of ['#dive-log', '#punchline summary', '#buoy-story summary'])
    await p.locator(sel).press('Enter');
  await p.waitForSelector('#buddies[hidden]', { state: 'attached' });
  assert.match(await p.innerText('#memory'), /always wears[\s\S]*buoy/);
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
});
// JB-042. Check the visible title and accessible name on reopening, including after a change.
test('V42 details follow the outing when a phone changes hands', async (t) => {
  const shore = O.encode({ ...received, goal: 'Shore orientation', profile: {} });
  const p = await open(t, { url: shore, phone: true, missing: 'webgl' });
  await p.setViewportSize({ width: 320, height: 568 });
  await dismiss(p);
  await p.click('#received');
  assert.ok(await p.getByRole('dialog', { name: 'Your shore walk', exact: true }).isVisible());
  assert.match(await p.innerText('#edition-text'), /Shore orientation/);
  assert.match(await p.innerText('#edition-text'), /No time listed/);
  assert.doesNotMatch(await p.innerText('#edition-text'), /Mountain time/);
  await p.snap('shore');
  await p.click('#close');
  await switchTo(p, 'plan');
  await p.click('#readGroup');
  assert.equal(await p.innerText('#title'), 'Your shore walk');
  await p.click('#close');
  const early = O.encode({ ...received, host: '', meet: '', goal: 'To discuss', profile: {} });
  for (const [url, title] of [
    [early, 'Outing details'],
    [O.encode({ ...received, time: '09:30' }), 'Your dive'],
    [oldLinks.canceled, 'Outing canceled'],
  ]) {
    await p.evaluate((h) => (location.hash = h), url);
    await p.getByRole('dialog', { name: title, exact: true }).waitFor();
    if (title === 'Your dive') assert.match(await p.innerText('#edition-text'), /09:30 Mountain time/);
    if (url === early) {
      assert.match(await p.innerText('#edition-text'), /Meeting details to come/);
      assert.doesNotMatch(await p.innerText('#edition-text'), /Bay A|Guide A/);
    }
    assert.ok(await p.isHidden('#copyLink'));
    await p.click('#close');
  }
});

test('V42 cancellation stays clear on arrival and in outing details', async (t) => {
  const p = await open(t, {
    url: oldLinks.canceled,
    phone: true,
    missing: 'webgl',
  });
  const welcome = await p.innerText('#welcome');
  assert.match(welcome, /outing is canceled/);
  assert.doesNotMatch(welcome, /Explore the site|will brief|for the lake|Wink|wetsuit|Bay A/);
  assert.match(welcome, /guide’s message/);
  await p.snap('canceled-notice');
  await dismiss(p);
  await p.click('#received');
  assert.ok(await p.getByRole('dialog', { name: 'Outing canceled', exact: true }).isVisible());
  await p.snap('canceled-details');
  const saved = await p.innerText('#edition-text');
  assert.match(saved, /outing is canceled/);
  assert.doesNotMatch(saved, /navigation|briefing|limits|route|Bay A|Wink/);
  assert.doesNotMatch(await p.innerText('#copyAdvice'), /for the lake|coverage/);
  await p.click('#close');
  await p.click('[data-tab=dossier]');
  assert.equal(await p.innerText('#itinerary h1'), 'Outing canceled');
});

test('V42 an early invitation leaves the meeting open and shows the proposal once', async (t) => {
  const p = await open(t, { url: O.encode({ ...received, meet: '' }), missing: 'webgl' });
  await p.click('#arrival summary');
  const text = await p.innerText('#arrival');
  assert.match(text, /Meeting details to come/);
  assert.match(text, /Jun 15, 2027/i);
  for (const phrase of [received.message, '14.2 m']) assert.equal(text.split(phrase).length, 2);
  assert.doesNotMatch(text, /Bubbles|Wink|wetsuit/);
  await dismiss(p);
  await p.click('#adventure-tab');
  await p.click('#exit-beat');
  await menu(p, '#settings .storyteller-switch');
  assert.doesNotMatch(await p.innerText('#storytext'), /invitation has the meeting/);
});

// Seek the browser's own animations. An accent or air bubble alone cannot pass either face check.
test('V43 wink, response and still pose in the phone guide', async (t) => {
  const p = await open(t, { phone: true, missing: 'webgl' });
  await p.emulateMedia({ reducedMotion: 'no-preference' });
  await dismiss(p);
  await openSection(p, 'extras');
  await p.tap('#dive-log');
  const art = p.locator('.buddy-portrait');
  await p.waitForSelector('#log-wink');
  // Regions on the new 600 x 400 layer in the illustration's coordinate system.
  const region = (...values) => values.map((v) => (v * 1536) / 600);
  const eye = region(394, 163, 15, 13),
    other = region(382, 163, 10, 13),
    face = region(186, 105, 32, 14);
  async function frame(ms, name) {
    await art.evaluate((el, time) => {
      const poses = el.getAnimations({ subtree: true });
      if (!poses.length) throw Error('No expressions');
      for (const a of poses) {
        a.pause();
        a.currentTime = time;
      }
    }, ms);
    await onScreen(p, '#buddies');
    if (name) await p.snap(name);
    return art.screenshot();
  }
  const start = await frame(0, 'offer'),
    wink = await frame(1500, 'knowing-wink'),
    end = await frame(2300);
  const eyeChange = await changedPixels(p, start, wink, eye);
  assert.ok(eyeChange > 15);
  assert.equal(await changedPixels(p, start, wink, other), 0);
  assert.equal(await changedPixels(p, start, wink, face), 0);
  assert.equal(await changedPixels(p, start, end), 0);
  await p.tap('#punchline summary');
  await onScreen(p, '#punchline p:last-child');
  const ready = await frame(100),
    pause = await frame(560),
    laugh = await frame(1050, 'reaction'),
    finish = await frame(1780);
  assert.ok((await changedPixels(p, ready, pause, eye)) > 15);
  assert.equal(await changedPixels(p, ready, pause, other), 0);
  assert.equal(await changedPixels(p, ready, pause, face), 0);
  const response = await changedPixels(p, pause, laugh, face);
  console.log('Phone changed pixels within the wink and laugh', eyeChange, response);
  assert.ok(response > 40);
  assert.equal(await changedPixels(p, pause, laugh, eye), 0);
  assert.equal(await changedPixels(p, pause, laugh, [110, 550, 1200, 340]), 0);
  assert.equal(await changedPixels(p, ready, finish, face), 0);
  await p.tap('#punchline summary');
  assert.equal(await art.evaluate((el) => el.getAnimations({ subtree: true }).length), 0);
  await p.tap('#punchline summary');
  await frame(900);
  await p.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await art.evaluate((el) => el.getAnimations({ subtree: true }).length), 0);
  assert.equal(await p.locator('#log-wink').evaluate((el) => getComputedStyle(el).opacity), '0');
  assert.equal(await changedPixels(p, finish, await art.screenshot()), 0);
});
test('V43 keyboard replay stops on hide and incoming cancellation', async (t) => {
  const p = await open(t, { missing: 'webgl' });
  await p.emulateMedia({ reducedMotion: 'no-preference' });
  await p.setViewportSize({ width: 320, height: 720 });
  await dismiss(p);
  await openSection(p, 'extras');
  const key = (sel) => p.locator(sel).press('Enter');
  await key('#dive-log');
  await p.waitForSelector('#log-wink');
  const reveal = '#punchline summary';
  for (let i = 0; i < 2; i++) {
    await key(reveal);
    await p.waitForSelector('#punchline[open]');
    assert.ok(await p.locator(reveal).evaluate((el) => el === document.activeElement));
    await onScreen(p, '#punchline p:last-child');
    await onScreen(p, '#buddies');
    assert.ok(await p.locator('#log-wink').evaluate((el) => el.getAnimations().length === 1));
    if (i === 0) {
      await key('#settings > summary');
      await key('#settings .storyteller-switch');
      assert.ok(!(await p.isVisible('#log-wink')));
      await key('#settings > summary');
      await key('#settings .storyteller-switch');
      await key('#dive-log');
      assert.ok(!(await p.locator('#punchline').evaluate((el) => el.open)));
    }
  }
  await p.snap('keyboard-wink');
  p.once('dialog', (d) => d.accept());
  await p.evaluate((h) => (location.hash = h), oldLinks.canceled);
  await p.waitForSelector('#modal[open]');
  await p.click('#close');
  await onScreen(p, '#received');
  assert.ok(!(await p.isVisible('#memory')));
  assert.equal(
    await p.locator('.buddy-portrait').evaluate((el) => el.getAnimations({ subtree: true }).length),
    0,
  );
});
for (const missing of ['assets/buddies.webp', 'style.css']) {
  test('V43 no floating expressions without ' + missing, async (t) => {
    const p = await open(t, { missing, hold: true });
    await p.emulateMedia({ reducedMotion: 'no-preference' });
    await dismiss(p);
    await openSection(p, 'extras');
    await p.click('#dive-log');
    await p.click('#punchline summary');
    assert.match(await p.innerText('#memory'), /always wears/);
    await p.waitForSelector(missing === 'style.css' ? '#log-wink[hidden]' : '#buddies[hidden]', {
      state: 'attached',
    });
    assert.ok(!(await p.isVisible('#log-wink')));
    if (missing !== 'style.css') assert.match(await p.innerText('.buddy-portrait'), /Pip watches/);
  });
}

test('V43 short phone with enlarged story text keeps the reveal readable', async (t) => {
  const p = await open(t, { phone: true, missing: 'webgl' });
  await p.setViewportSize({ width: 320, height: 568 });
  await dismiss(p);
  await p.addStyleTag({ content: '#memory {font-size: 150%}' });
  await openSection(p, 'extras');
  await p.tap('#dive-log');
  await onScreen(p, '#buddies');
  await p.tap('#punchline summary');
  await onScreen(p, '#punchline p:last-child');
  await p.snap('large-text');
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.match(await p.innerText('#punchline'), /always wears/);
});

async function brightness(p, frame) {
  return p.evaluate(async (source) => {
    const img = new Image();
    img.src = 'data:image/png;base64,' + source;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const c = canvas.getContext('2d');
    c.drawImage(img, 0, 0);
    const pixels = c.getImageData(0, 0, img.width, img.height).data;
    let total = 0;
    for (let i = 0; i < pixels.length; i += 4) total += (pixels[i] + 2 * pixels[i + 1] + pixels[i + 2]) / 4;
    return total / (pixels.length / 4);
  }, frame.toString('base64'));
}
test('V44 phone buddy view shares playback, pauses and yields to cancellation', async (t) => {
  const p = await open(t, { phone: true, url: hash });
  await dismiss(p);
  await p.waitForSelector('body.ready');
  await openSection(p, 'extras');
  await p.tap('#crew-view');
  const start = await sampleFrame(p);
  await p.snap('crew');
  assert.equal(await p.getAttribute('#crew-view', 'aria-pressed'), 'true');
  assert.equal(await p.inputValue('#progress'), '0');
  await p.tap('#play');
  await p.waitForFunction(() => +document.querySelector('#progress').value > 2);
  await p.tap('#play');
  const time = await p.inputValue('#progress');
  const moving = await sampleFrame(p);
  assert.ok((await changedPixels(p, start, moving)) > 1000);
  assert.ok(moving.equals(await sampleFrame(p)));
  assert.equal(await p.inputValue('#progress'), time);
  // The rebuilt circuit reaches the low side of the pickup around 37.8%.
  await openSection(p, 'profile-toggle');
  await p.locator('#progress').fill('378');
  await p.click('#profile-toggle summary');
  const deep = await sampleFrame(p);
  await p.snap('deep');
  await nextWater(p);
  const fade = await sampleFrame(p);
  await p.snap('fade');
  assert.ok((await brightness(p, fade)) < (await brightness(p, deep)) * 0.4);
  await nextWater(p);
  await nextWater(p);
  assert.ok(deep.equals(await sampleFrame(p)));
  await openSection(p, 'extras');
  await p.tap('#crew-view');
  assert.equal(await p.inputValue('#progress'), '378');
  assert.ok(!deep.equals(await sampleFrame(p)));
  await openSection(p, 'extras');
  await p.tap('#crew-view');
  assert.ok(deep.equals(await sampleFrame(p)));
  await openSection(p, 'extras');
  await p.tap('#dive-log');
  await p.tap('#twilight summary');
  await p.snap('story');
  p.once('dialog', (d) => d.accept());
  await p.evaluate((h) => (location.hash = h), oldLinks.canceled);
  await p.waitForSelector('#modal[open]');
  await p.click('#close');
  assert.ok(!(await p.isVisible('#crew-view')));
  assert.ok(!(await p.isVisible('#memory')));
  assert.equal(await p.getAttribute('#crew-view', 'aria-pressed'), 'false');
  await onScreen(p, '#received');
});
test('V44 submerged camera follows lake elevation and returns to clear at the same point', async (t) => {
  const p = await open(t, { phone: true });
  await dismiss(p);
  await p.waitForSelector('body.ready');
  await starter(p);
  await nextWater(p);
  const shallow = await brightness(p, await sampleFrame(p));
  // The rebuilt circuit reaches the low side of the pickup around 37.8%.
  await openSection(p, 'profile-toggle');
  await p.locator('#progress').fill('378');
  await p.click('#profile-toggle summary');
  const deep = await brightness(p, await sampleFrame(p));
  await p.snap('diver-dim');
  assert.ok(deep < shallow * 0.38);
  const height = async (value) => {
    await p.click('#layers');
    await p.locator('#pool').fill(value);
    await p.keyboard.press('Escape');
    return brightness(p, await sampleFrame(p));
  };
  const low = await height('4845');
  const high = await height('4870');
  console.log('Lake view brightness · shallow, wreck, low and high pool', shallow, deep, low, high);
  assert.ok(low > deep && deep > high && high < 4);
  await p.tap('#night');
  assert.ok((await brightness(p, await sampleFrame(p))) > high + 5);
  await p.tap('#night');
  await nextWater(p);
  await nextWater(p);
  await p.snap('diver-reset');
  assert.ok((await brightness(p, await sampleFrame(p))) > high + 25);
  assert.equal(await p.inputValue('#progress'), '378');
  await p.tap('#perspective');
  assert.equal(await p.locator('#map canvas').evaluate((el) => el.style.filter), '');
});
test('V45 separate illustration works when 3D is unavailable', async (t) => {
  const p = await open(t, { missing: 'webgl', phone: true });
  await dismiss(p);
  await p.waitForFunction(() => document.querySelector('#scene-status').textContent.includes('unavailable'));
  assert.ok(!(await p.isVisible('#crew-view')));
  await openSection(p, 'extras');
  await p.tap('#dive-log');
  await p.tap('#twilight summary');
  const sketch = p.locator('#memory-light');
  const dim = await brightness(p, await sketch.screenshot());
  await p.snap('simple');
  await p.locator('#memory-depth').press('End');
  assert.equal(await p.innerText('#memory-feet'), '60 ft');
  const black = await brightness(p, await sketch.screenshot());
  await p.snap('dark');
  await p.locator('#memory-depth').press('Home');
  const clear = await brightness(p, await sketch.screenshot());
  assert.ok(clear > 100 && dim > 5 && dim < 40 && black < 2);
  assert.equal(await p.inputValue('#progress'), '0');
  await switchTo(p, 'plan');
  assert.equal(await p.inputValue('#depth'), '');
  await switchTo(p, 'brief');
});
test('V44 original tour survives an unavailable pair module', async (t) => {
  const p = await open(t, { phone: true, missing: 'src/crew.js' });
  await dismiss(p);
  await p.waitForSelector('body.ready');
  assert.ok(!(await p.isVisible('#crew-view')));
  await starter(p);
  const inlet = await sampleFrame(p);
  await p.snap('fallback-inlet');
  await seekAt(p, 535);
  const wreck = await sampleFrame(p);
  await p.snap('fallback-wreck');
  assert.ok((await changedPixels(p, inlet, wreck)) > 2000);
  assert.ok(wreck.length > 5000);
  await seekAt(p, 0);
  assert.ok(inlet.equals(await sampleFrame(p)));
  await openSection(p, 'extras');
  await p.tap('#dive-log');
  await p.tap('#twilight summary');
  assert.ok(await p.isVisible('#memory-light'));
});
test('V44 keyboard and layers restore the previous view without a jump in time', async (t) => {
  const p = await open(t);
  await dismiss(p);
  await p.waitForSelector('body.ready');
  await starter(p);
  await seekAt(p, 535);
  const original = await sampleFrame(p);
  await openSection(p, 'extras');
  await p.locator('#crew-view').press('Enter');
  const paired = await sampleFrame(p);
  await p.snap('both');
  assert.ok(!original.equals(paired));
  assert.equal(await p.evaluate(() => document.activeElement.id), 'play');
  await openSection(p, 'extras');
  await p.locator('#crew-view').press('Enter');
  assert.ok(original.equals(await sampleFrame(p)));
  await openSection(p, 'extras');
  await p.click('#crew-view');
  await p.click('#layers');
  await p.click('#map-tab');
  await p.uncheck('#layer-buddies');
  await p.keyboard.press('Escape');
  assert.equal(await p.getAttribute('#crew-view', 'aria-pressed'), 'false');
  await openSection(p, 'extras');
  await p.click('#crew-view');
  assert.ok(await p.isChecked('#layer-buddies'));
  await menu(p, '#settings .storyteller-switch');
  assert.ok(!(await p.isVisible('#crew-view')));
  assert.ok(!(await p.isChecked('#layer-buddies')));
  assert.equal(await p.inputValue('#progress'), '535');
  await menu(p, '#settings .storyteller-switch');
  await p.click('#north');
  await p.click('#closer');
  const north = await sampleFrame(p);
  await openSection(p, 'extras');
  await p.click('#crew-view');
  assert.ok(!north.equals(await sampleFrame(p)));
  await openSection(p, 'extras');
  await p.click('#crew-view');
  assert.ok(north.equals(await sampleFrame(p)));
  assert.ok(!(await p.isChecked('#layer-buddies')));
});

test('V46 JB-181 one wreck reveal with no identification gate', async (t) => {
  const p = await open(t, { phone: true });
  await dismiss(p);
  await cleanMap(p);
  await openSection(p, 'extras');
  await p.tap('#trip-open');
  for (const [i, title] of ['Picnic Road','inlet','surface','ripples','rocks','pickup','Daylight','buddies'].entries()) {
    assert.equal(await p.innerText('#trip-count'), (i + 1) + ' / 8');
    assert.match(await p.innerText('#trip-title'), new RegExp(title, 'i'));
    assert.equal(await p.locator('#trip-spot,#trip-reveal,#trip-home').count(), 0);
    if (i === 5) {
      await p.snap('hunt');
      await p.tap('#trip-back');
      assert.match(await p.innerText('#trip-title'), /rocks/);
      await p.tap('#trip-next');
    }
    await p.tap('#trip-next');
  }
  await p.waitForSelector('#outing-trip', { state: 'hidden' });
});
test('V46 keyboard reveal, sound off on exit, invitation interruption and context loss', async (t) => {
  const p = await open(t, { url: hash });
  await dismiss(p);
  await p.waitForSelector('body.ready');
  await openSection(p, 'extras');
  await p.locator('#trip-open').press('Enter');
  await p.click('#trip-sound');
  await p.waitForSelector('#trip-sound[aria-pressed="true"]');
  for (let i = 0; i < 5; i++) await p.locator('#trip-next').press('Enter');
  await p.snap('trip-reveal');
  assert.match(await p.innerText('#trip-title'), /pickup/);
  await p.keyboard.press('Escape');
  await p.waitForSelector('#outing-trip', { state: 'hidden' });
  assert.equal(await p.getAttribute('#trip-sound', 'aria-pressed'), 'false');
  await openSection(p, 'extras');
  await p.click('#trip-open');
  await p.setViewportSize({ width: 844, height: 390 });
  await p.click('#trip-next');
  await p.snap('trip-wide');
  await p.evaluate(() => (location.hash = '#unknown'));
  await p.waitForSelector('#status');
  assert.ok(!(await p.isVisible('#outing-trip')));
  await p.click('#status button');
  await openSection(p, 'extras');
  await p.click('#trip-open');
  await p
    .locator('#trip-frame canvas')
    .first()
    .evaluate((e) => e.dispatchEvent(new Event('webglcontextlost')));
  assert.ok(!(await p.isVisible('#trip-open')));
  assert.ok(!(await p.isVisible('#outing-trip')));
  await switchTo(p, 'plan');
  assert.ok(await p.isVisible('#numbers'));
});
test('V46 a late sound start cannot reopen a trip or play over cancellation', async (t) => {
  const p = await open(t, { phone: true, url: hash });
  await dismiss(p);
  await p.waitForSelector('body.ready');
  await p.evaluate(() => {
    window.audioEvents = [];
    AudioContext.prototype.resume = function () {
      return new Promise((done) => (window.finishSound = done));
    };
    const close = AudioContext.prototype.close;
    AudioContext.prototype.close = function () {
      audioEvents.push('closed');
      return close.call(this);
    };
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function () {
      audioEvents.push('started');
      return start.call(this);
    };
  });
  await openSection(p, 'extras');
  await p.tap('#trip-open');
  await p.tap('#trip-sound');
  assert.match(await p.innerText('#trip-sound'), /Starting/);
  p.once('dialog', (d) => d.accept());
  await p.evaluate((h) => (location.hash = h), oldLinks.canceled);
  await p.waitForSelector('#modal[open]');
  await p.evaluate(() => window.finishSound());
  await p.click('#close');
  assert.deepEqual(await p.evaluate(() => window.audioEvents), ['closed']);
  assert.ok(!(await p.isVisible('#trip-open')));
  assert.match(await p.innerText('#received'), /Canceled/);
});
test('V46 active glide, reduced motion interruption and a missing journey', async (t) => {
  const p = await open(t, { phone: true });
  await dismiss(p);
  await p.waitForSelector('body.ready');
  await p.emulateMedia({ reducedMotion: 'no-preference' });
  await openSection(p, 'extras');
  await p.tap('#trip-open');
  // A slow software renderer can finish the entire glide during a Playwright
  // screenshot. Sample the composited WebGL drawing inside successive frames.
  const frames = await p.evaluate(async () => {
    const canvas = document.querySelector('#trip-frame canvas');
    const capture = () =>
      new Promise((done) => requestAnimationFrame(() => done(canvas.toDataURL().split(',')[1])));
    document.getElementById('trip-next').click();
    const first = await capture();
    await new Promise((done) => setTimeout(done, 300));
    const middle = await capture();
    await new Promise((done) => setTimeout(done, 1900));
    // The drawing buffer is discarded once presented. Re-render the final view
    // by going back from the surface without a glide.
    document.getElementById('trip-next').click();
    document.getElementById('trip-back').click();
    return [first, middle, await capture()];
  });
  const [start, moving, settled] = frames.map((s) => Buffer.from(s, 'base64'));
  assert.ok((await changedPixels(p, start, moving)) > 3000);
  assert.ok((await changedPixels(p, moving, settled)) > 3000);
  assert.ok((await changedPixels(p, start, settled)) > 3000);
  await p.tap('#trip-next');
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.waitForSelector('#outing-trip', { state: 'hidden' });
  const q = await open(t, { missing: 'src/journey.js' });
  await dismiss(q);
  await q.waitForSelector('body.ready');
  assert.equal(await q.isVisible('#trip-open'), false);
  await openSection(q, 'extras');
  await q.click('#crew-view');
  assert.equal(await q.getAttribute('#crew-view', 'aria-pressed'), 'true');
});
test('V46 inspect Wink at a fixed lens and return to a zoomed map after a short screen trip', async (t) => {
  const p = await open(t, { phone: true });
  await dismiss(p);
  await p.waitForSelector('body.ready');
  await p.setViewportSize({ width: 320, height: 568 });
  await cleanMap(p);
  await p.locator('#map canvas').scrollIntoViewIfNeeded();
  const initial = await sampleFrame(p);
  await p.locator('#map canvas').dispatchEvent('wheel', { deltaY: -140, cancelable: true });
  const before = await sampleFrame(p);
  assert.ok((await changedPixels(p, initial, before)) > 100);
  await p.snap('trip-before');
  await openSection(p, 'extras');
  await p.tap('#trip-open');
  await p.addStyleTag({ content: '#outing-trip {font-size:130%}' });
  await p.tap('#trip-next');
  await p.snap('trip-small');
  assert.ok(
    await p.evaluate(() => {
      const d = document.querySelector('#outing-trip');
      return d.scrollWidth <= d.clientWidth;
    }),
  );
  await p.tap('#trip-exit');
  await p.evaluate(() => {
    document.querySelector('aside').scrollTop = 0;
    window.scrollTo(0, 0);
  });
  await p.locator('#map canvas').scrollIntoViewIfNeeded();
  const after = await sampleFrame(p);
  await p.snap('trip-after');
  assert.equal(await changedPixels(p, before, after), 0);
  await p.setViewportSize({ width: 390, height: 844 });
  await starter(p);
  const scene = async () => {
    await sampleFrame(p);
    return p.locator('#map canvas').screenshot();
  };
  const buddy = await scene();
  await p.tap('#layers');
  await p.click('#map-tab');
  await p.uncheck('#layer-buddies');
  await p.tap('#layers');
  const plain = await scene();
  const center = [0, 210, 1300, 575];
  assert.ok((await changedPixels(p, buddy, plain, center)) > 150);
  await p.tap('#layers');
  await p.click('#map-tab');
  await p.check('#layer-buddies');
  await p.tap('#layers');
  assert.equal(await changedPixels(p, buddy, await scene(), center), 0);
});

test('V46 local file displays the original pair even without upload access', async (t) => {
  const p = await open(t, { phone: true, rawFile: true });
  await dismiss(p);
  await openSection(p, 'extras');
  await p.tap('#crew-view');
  await seekAt(p, 535);
  await sampleFrame(p);
  await p.snap('local-pair');
  const projected = await p.locator('.swim-overlay').count();
  console.log('Local file rendering', projected ? 'projected' : 'texture');
  await openSection(p, 'extras');
  await p.tap('#trip-open');
  for (let j = 0; j < 3; j++) await p.tap('#trip-next');
  await p.snap('local-friends');
  await p.tap('#trip-exit');
  assert.equal(await p.inputValue('#progress'), '535');
  await openSection(p, 'extras');
  await p.tap('#crew-view');
  await menu(p, '#settings .storyteller-switch');
  assert.ok(!(await p.isVisible('#trip-open')));
});
test('V46 missing diver sheet keeps the plain pair and story', async (t) => {
  const p = await open(t, { missing: 'assets/divers.webp' });
  await dismiss(p);
  await p.waitForSelector('body.ready');
  assert.equal(await p.isVisible('#crew-view'), false);
  assert.equal(await p.isVisible('#trip-open'), false);
  await openSection(p, 'extras');
  await p.click('#dive-log');
  assert.match(await p.innerText('#memory'), /wetsuit/);
  await starter(p);
  assert.ok(await p.isVisible('#map canvas'));
});
test('V47 personal differences respond to mixed units and reset', async (t) => {
  const p = await open(t, { phone: true, missing: 'vendor/three.min.js' });
  await dismiss(p);
  await switchTo(p, 'plan');
  p.once('dialog', (d) => d.accept());
  await p.click('#reset');
  await p.click('#differences summary');
  const text = () => p.innerText('#comparison');
  assert.match(await text(), /Enter start/);
  await p.fill('#start', '3000');
  await p.selectOption('#units', 'SI');
  await p.fill('#turn', '120');
  await p.selectOption('#units', 'US');
  await p.fill('#reserve', '600');
  assert.match(await text(), /1259\.55 psi/);
  await p.selectOption('#units', 'SI');
  assert.match(await text(), /86\.84 bar/);
  assert.equal(await p.isVisible('#gap-note'), true);
  assert.match(await text(), /78\.63 bar/);
  await p.locator('#differences').scrollIntoViewIfNeeded();
  await p.snap('plan-pressure');
  await p.fill('#turn', '210');
  assert.match(await text(), /Correct/);
  assert.equal(await p.isVisible('#gap-note'), false);
  assert.doesNotMatch(await text(), /86\.84/);
  await p.snap('plan-inverted');
  await p.fill('#turn', '');
  assert.match(await text(), /Enter start/);
  await p.fill('#turn', '100');
  await p.fill('#start', '100.000001');
  assert.match(await text(), /< 0.01 bar/);
  p.once('dialog', (d) => d.accept());
  await p.click('#reset');
  assert.match(await text(), /Enter start/);
  await p.selectOption('#units', 'US');
  await p.fill('#start', '3000');
  await p.fill('#reserve', '600');
  await p.selectOption('#units', 'SI');
  await p.fill('#turn', '120');
  assert.match(await text(), /86\.84 bar/);
  await menu(p, '#share');
  await p.fill('#date', '2027-06-15');
  await p.check('#include');
  await p.click('#preview');
  await p.click('#copyLink');
  const proposal = O.decode(new URL(await p.inputValue('#url')).hash);
  assert.deepEqual(proposal.profile, {
    altitude: ['4858', 'ft'],
    start: ['3000', 'psi'],
    turn: ['120', 'bar'],
    reserve: ['600', 'psi'],
  });
  await p.click('#close');
  await switchTo(p, 'brief');
  assert.doesNotMatch(await p.innerText('#spoken'), /86\.84|78\.63|Start −/);
});
test('V47 worksheet refreshes when the received proposal is copied', async (t) => {
  const p = await open(t, { url: hash });
  await dismiss(p);
  await switchTo(p, 'plan');
  await p.click('#differences summary');
  for (const [k, n] of Object.entries({ start: 2400, turn: 1400, reserve: 700 }))
    await p.fill('#' + k, String(n));
  assert.match(await p.innerText('#comparison'), /1000 psi/);
  p.once('dialog', (d) => d.accept());
  await p.click('#copyGroup');
  assert.doesNotMatch(await p.innerText('#comparison'), /1000 psi/);
  assert.match(await p.innerText('#comparison'), /Enter start/);
  assert.equal(await p.inputValue('#depth'), '14.2');
});

test('V48 both objectives and all seven proposal entries keep their source', async (t) => {
  const profile = {
    altitude: ['0', 'm'],
    depth: ['14.2', 'm'],
    duration: ['31', 'min'],
    oxygen: ['32', '%'],
    start: ['200', 'bar'],
    turn: ['120', 'bar'],
    reserve: ['55', 'bar'],
  };
  const p = await open(t, { url: O.encode({ ...received, profile }), phone: true, missing: 'webgl' });
  await dismiss(p);
  await switchTo(p, 'plan');
  await p.selectOption('#goal', 'East wall');
  await p.selectOption('#blend', 'custom');
  const draft = { depth: '42', duration: '24', oxygen: '30', start: '3100', turn: '1600', reserve: '600' };
  for (const [key, value] of Object.entries(draft)) await p.fill('#' + key, value);
  await p.click('#side-by-side summary');
  for (const units of ['US', 'SI', 'US']) {
    await p.selectOption('#units', units);
    const original = await p
      .locator('#proposals tbody tr')
      .evaluateAll((rows) =>
        rows.map((row) => Array.from(row.cells, (cell) => cell.textContent.split('\n')[0])),
      );
    assert.deepEqual(original, [
      ['Objective', 'Truck & trailer', 'East wall'],
      ['Elevation', '0 m', '4858 ft'],
      ['Depth limit', '14.2 m', '42 ft'],
      ['Duration', '31 min', '24 min'],
      ['Oxygen', '32 %', '30 %'],
      ['Start', '200 bar', '3100 psi'],
      ['Turn', '120 bar', '1600 psi'],
      ['Reserve', '55 bar', '600 psi'],
    ]);
  }
  await p.snap('comparison');
  for (const [key, value] of Object.entries(draft)) assert.equal(await p.inputValue('#' + key), value);
});

test('V48 personal edits, group changes and cancellation refresh both columns', async (t) => {
  const p = await open(t, { phone: true, missing: 'vendor/three.min.js', url: hash });
  await dismiss(p);
  await switchTo(p, 'plan');
  await p.selectOption('#goal', O.goals[2]);
  await p.fill('#depth', '42');
  await p.click('#side-by-side summary');
  const table = p.locator('#proposals');
  assert.match(await table.innerText(), /14.2 m\s*≈ 46.587927 ft/);
  assert.match(await table.innerText(), /East wall/);
  await p.locator('#side-by-side').scrollIntoViewIfNeeded();
  await p.snap('proposal');
  await p.selectOption('#units', 'SI');
  assert.match(await table.innerText(), /42 ft\s*≈ 12.8016 m/);
  await p.fill('#depth', '-');
  assert.match(await table.innerText(), /Check draft/);
  assert.doesNotMatch(await table.innerText(), /12.8016/);
  for (const status of ['Changed', 'Canceled']) {
    p.once('dialog', (d) => d.accept());
    await p.evaluate(
      (h) => (location.hash = h),
      status === 'Canceled'
        ? oldLinks.canceled
        : O.encode({ ...received, goal: O.goals[3], profile: { duration: ['21', 'min'] } }),
    );
    await p.waitForSelector('#modal[open]');
    await p.click('#close');
    assert.equal(await p.inputValue('#depth'), '-');
    if (status === 'Changed') assert.match(await table.innerText(), /21 min/);
  }
  assert.equal(await table.isVisible(), false);
  assert.equal(await table.locator('tbody').textContent(), '');
  assert.equal(await p.isVisible('#copyGroup'), false);
});
test('V49 outside logging, changed plan and early return work in the same tab', async (t) => {
  const p = await open(t, {
    phone: true,
    url: oldLinks.changed,
  });
  await dismiss(p);
  await switchTo(p, 'brief');
  await p.selectOption('#sweep', 'With a sweep');
  assert.match(await p.innerText('#spoken'), /Ask the sweep/);
  await p.click('#present');
  await p.click('#cue-next');
  await p.click('#cue-next');
  assert.match(await p.innerText('#cards'), /Conditions today/);
  assert.match(await p.innerText('#cue-source'), /Your rehearsal · Preparing · With a sweep/);
  await p.snap('changed');
  await p.click('#end-cards');
  await p.click('#return-private');
  await p.selectOption('#outcome', 'Ended early');
  await p.fill('#after', 'SCRATCH');
  assert.equal(await p.locator('#logbook, #entry').count(), 0);
  assert.match(await p.innerText('#spoken'), /finished early/);
  p.once('dialog', (d) => d.accept());
  await p.evaluate((h) => (location.hash = h), oldLinks.canceled);
  await p.waitForSelector('#modal[open]');
  assert.doesNotMatch(await p.innerText('#edition-text'), /Catfish|SCRATCH/);
  assert.equal(await p.inputValue('#after'), 'SCRATCH');
  await p.click('#close');
});

test('V51 read larger guide cards in both palettes without losing the current question', async (t) => {
  const p = await open(t, { phone: true, missing: 'webgl', url: hash });
  await dismiss(p);
  await switchTo(p, 'brief');
  await p.fill('#before', 'PRIVATE');
  await p.click('#present');
  await p.click('#cue-next');
  const card = p.locator('#cue-lines');
  const font = () =>
    card
      .locator('p')
      .first()
      .evaluate((n) => parseFloat(getComputedStyle(n).fontSize));
  const original = await font(),
    question = await card.innerText();
  await p.focus('#size-cards');
  await p.keyboard.press('Space');
  assert.ok((await font()) > original * 1.25);
  assert.equal(await card.innerText(), question);
  await contrast(p, '#size-cards');
  await contrast(p, '#cue-lines p');
  await p.snap('large-dark');
  await p.click('#end-cards');
  await p.click('#return-private');
  await menu(p, '#theme');
  await p.click('#present');
  await p.click('#cue-next');
  assert.equal(await p.getAttribute('#size-cards', 'aria-pressed'), 'true');
  await contrast(p, '#size-cards');
  await contrast(p, '#cue-lines p');
  await p.snap('large-light');
  await p.setViewportSize({ width: 320, height: 510 });
  await p.addStyleTag({ content: ':root{font-size:20px}' });
  for (let i = 0; i < 3; i++) {
    assert.ok(await p.locator('#cards').evaluate((n) => n.scrollWidth <= n.clientWidth + 1));
    await p.click('#cue-next');
  }
  await p.keyboard.press('Escape');
  assert.doesNotMatch(await p.innerText('#cards'), /PRIVATE/);
  await p.click('#return-private');
  assert.equal(await p.inputValue('#before'), 'PRIVATE');
  await p.click('#present');
  await p.click('#size-cards');
  assert.equal(await p.getAttribute('#size-cards', 'aria-pressed'), 'false');
});

test('V51 guest and facilitator print on separate sheets', async (t) => {
  const p = await browser.newPage({ viewport: { width: 320, height: 710 }, offline: true });
  t.after(() => p.close());
  await p.goto(pathToFileURL(join(root, 'docs/shore.html')).href);
  assert.equal(await p.locator('section').count(), 2);
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const pdf = await p.pdf({ preferCSSPageSize: true });
  assert.equal((pdf.toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length, 2);
  if (process.env.CAPTURES) {
    require('node:fs').writeFileSync(join(process.env.CAPTURES, 'shore.pdf'), pdf);
    await p.screenshot({ path: join(process.env.CAPTURES, 'guest.png') });
  }
});

test('V52 isolated Pages project path, holding page and return', async (t) => {
  const { mkdtempSync, rmSync, writeFileSync, symlinkSync, unlinkSync } = require('node:fs');
  const { spawnSync } = require('node:child_process');
  const dir = mkdtempSync(join(require('node:os').tmpdir(), 'cove-'));
  t.after(() => rmSync(dir, { force: true, recursive: true }));
  const bundle = dir + '/../' + require('node:path').basename(dir) + '/bundle';
  function stage(...args) {
    const result = spawnSync('python3', [join(root, 'tools/stage.py'), bundle, ...args], {
      encoding: 'utf8',
    });
    assert.equal(result.error, undefined);
    return result;
  }
  const first = stage();
  assert.equal(first.status, 0, first.stderr);
  console.log(first.stdout.trim());
  assert.notEqual(stage().status, 0);
  const extra = join(bundle, 'site', 'old.js');
  writeFileSync(extra, 'outdated');
  assert.match(stage('--check').stderr, /Unexpected/);
  unlinkSync(extra);
  symlinkSync('index.html', extra);
  assert.match(stage('--check').stderr, /Unexpected/);
  unlinkSync(extra);
  const css = join(bundle, 'site', 'style.css'),
    original = readFileSync(css);
  writeFileSync(css, 'changed');
  assert.match(stage('--check').stderr, /Changed file/);
  writeFileSync(css, original);
  assert.equal(stage('--check').status, 0);

  const manifest = JSON.parse(readFileSync(join(bundle, 'manifest.json')));
  const prefix = 'https://lake.invalid/diveplanner-beta/';
  const context = await browser.newContext({
    reducedMotion: 'reduce',
    viewport: { width: 390, height: 844 },
  });
  t.after(() => context.close());
  const rejected = [],
    errors = [];
  let source = 'site';
  await context.route('**/*', async (route) => {
    const url = route.request().url().split(/[?#]/)[0];
    const name = source + '/' + (url.slice(prefix.length) || 'index.html');
    if (!url.startsWith(prefix) || !Object.hasOwn(manifest, name)) {
      rejected.push(url);
      return route.abort();
    }
    return route.fulfill({ path: join(bundle, name) });
  });
  await context.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: null, configurable: true }),
  );
  const p = await context.newPage();
  p.setDefaultTimeout(25000);
  p.on('pageerror', (e) => errors.push(e.message));
  assert.ok(Object.hasOwn(manifest, 'site/.nojekyll'));
  assert.ok(!Object.hasOwn(manifest, 'site/offline.html'));
  assert.ok(!Object.hasOwn(manifest, 'site/src/worksheet.js'));
  for (const script of ['gas', 'comparison', 'planner', 'presenter', 'profile', 'replay', 'conditions'])
    assert.ok(Object.hasOwn(manifest, 'site/src/' + script + '.js'));
  assert.ok(!Object.keys(manifest).some((path) => path.includes('pressure.cjs')));
  await p.goto(prefix + hash);
  await p.waitForSelector('body.ready');
  assert.match(await p.innerText('#arrival'), /Bay A/);
  await dismiss(p);
  await menu(p, '#share');
  await p.fill('#date', received.date);
  await p.fill('#meet', received.meet);
  await p.click('#preview');
  await p.click('#copyLink');
  assert.equal(
    await p.inputValue('#url'),
    prefix + O.encode({ ...received, profile: {}, host: '', message: '', goal: O.goals[0], system: 'US' }),
  );
  const reopen = await context.newPage();
  await reopen.goto(await p.inputValue('#url'));
  await reopen.waitForSelector('#arrival');
  assert.match(await reopen.innerText('#arrival'), /Bay A/);
  await dismiss(reopen);
  await menu(reopen, '#help');
  assert.equal(await reopen.locator('input[type=file], [download], #offline-guide').count(), 0);
  await reopen.close();
  await p.click('#close');
  const existing = p;
  source = 'hold';
  const fresh = await context.newPage();
  await fresh.goto(prefix + hash);
  assert.match(await fresh.innerText('body'), /guide is unavailable/);
  assert.doesNotMatch(await fresh.innerText('body'), /ABC123|Bay A/);
  if (process.env.CAPTURES) await fresh.screenshot({ path: join(process.env.CAPTURES, 'holding.png') });
  assert.match(await existing.innerText('#received'), /Jun 15, 2027/);
  source = 'site';
  await fresh.goto(prefix + '?depth=60&first=Sample');
  await fresh.waitForSelector('#link-error');
  assert.equal(fresh.url(), prefix);
  await fresh.goto(prefix + 'index.html' + oldLinks.canceled);
  await fresh.waitForSelector('#arrival');
  assert.match(await fresh.innerText('#arrival'), /canceled/);
  assert.equal(await fresh.isVisible('#copyGroup'), false);
  assert.deepEqual(rejected, []);
  assert.deepEqual(errors, []);
});

test('V53 candidate identity, retired feedback and cancellation stay separate', async (t) => {
  for (const canceled of [false, true]) {
    const p = await open(t, {
      phone: true,
      missing: 'webgl',
      url: canceled ? oldLinks.canceled : '',
    });
    assert.match(await p.innerText('#welcome'), /Explore 4\b/i);
    assert.doesNotMatch(await p.innerText('#welcome'), /fictional details|truck|feedback/i);
    await p.snap(canceled ? 'beta-canceled' : 'beta-arrival');
    if (canceled) assert.match(await p.innerText('#arrival'), /practice outing is canceled/);
    await dismiss(p);
    await switchTo(p, 'brief');
    await p.fill('#before', 'PRIVATE');
    await menu(p, '#help');
    assert.match(await p.innerText('#title'), /Explore 4\b/);
    assert.equal(await p.locator('#feedback').count(), 0);
    await p.click('#close');
    assert.equal(await p.inputValue('#before'), 'PRIVATE');
    if (canceled) {
      await p.click('#received');
      const txt = await p.innerText('#edition-text');
      assert.match(txt, /canceled/);
      assert.doesNotMatch(txt, /catfish|PRIVATE/);
    }
  }
});

// Phase changes follow discoveries, even when several shots share a map landmark.
const storyPhases = [
  ...Array(6).fill('Gearing up'),
  ...Array(3).fill('Entry'),
  ...Array(4).fill('Descent'),
  ...Array(10).fill('Bottom'),
  'The truck',
  'The truck',
  'The turn',
  ...Array(5).fill('Return'),
  'Safety stop',
  'Ascent',
  'Ascent',
  'Surface',
  'Surface',
  'Surface',
];
async function checkPhase(p, i) {
  assert.equal(await p.textContent('#dive-phase'), storyPhases[i]);
  await onScreen(p, '#dive-phase');
  if (i === 9) assert.match(await p.innerText('#speech'), /deeper.*darker/i);
  if (i === 31) assert.match(await p.innerText('#speech'), /15 ft for 3 minutes/);
  if (i === 33) assert.match(await p.innerText('#speech'), /bright.*back up/i);
}

test('JB-G1 G2 G3 adventure, reveal and exact reduced-motion detour on a phone', async (t) => {
  const p = await open(t, { phone: true, localDate: '2027-03-01T02:00:00Z' });
  await p.setViewportSize({ width: 360, height: 700 });
  await p.waitForSelector('#walk');
  await onScreen(p, '#walk');
  await onScreen(p, '#enter');
  assert.equal(await p.locator('#player, #own').count(), 0);
  await p.tap('#walk');
  assert.equal(await p.innerText('#talker'), 'Wink');
  assert.equal(await p.innerText('#audio-toggle'), 'Sound off');
  for (let i = 0; i < storyPhases.length; i++) {
    await onScreen(p, '#advance');
    await checkPhase(p, i);
    const instrument = await p.getAttribute('#instruments', 'aria-label');
    assert.equal(await p.isVisible('#instruments'), i >= 8 && i <= 35, 'display at ' + i);
    if (i < 22) assert.doesNotMatch(instrument || '', /wreck|pickup|truck/i);
    if (i === 22) assert.match(instrument, /wreck/);
    if (i === 8) assert.match(instrument, /View SE, about 0 ft deep, water 59°F/);
    if (i === 9) assert.match(instrument, /View SE, about 5 ft deep, water 59°F/);
    if (i === 12) assert.match(instrument, /View E, about 26 ft deep, water 59°F, East wall/);
    if (i === 19) assert.match(instrument, /59°F/);
    if (i === 34) assert.match(instrument, /View NW, about 0 ft deep, water 59°F, The V/);
    if (i === 8) assert.doesNotMatch(await p.innerText('#instruments'), /sim/i);
    const line = await p.innerText('#lines');
    if (i < 21) assert.doesNotMatch(line, /truck|trailer|tire|wreck/i);
    if (i === 0) assert.ok(await p.isDisabled('#prev-beat'));
    if (i === 16) {
      assert.match(line, /whiskers/);
      const view = p.locator('#vista canvas');
      await p.waitForTimeout(360);
      await p.snap('before-return');
      const image = await view.screenshot();
      await p.tap('#exit-beat');
      await cleanMap(p);
      await p.tap('#adventure-tab');
      assert.equal(await p.innerText('#lines'), line);
      await p.waitForTimeout(360);
      await p.snap('after-return');
      assert.equal(await changedPixels(p, image, await view.screenshot()), 0);
    }
    if ([9, 12, 18, 19, 26, 27].includes(i)) {
      const rim = await p.locator('#foreground').evaluate((c) => {
        const bottom = Math.floor(document.querySelector('#lines').getBoundingClientRect().top);
        const data = c
          .getContext('2d')
          .getImageData(0, Math.floor(bottom * 0.65), c.width, Math.floor(bottom * 0.35)).data;
        return data.some(
          (v, j) => j % 4 === 0 && v > 220 && data[j + 1] > 160 && data[j + 2] < 60 && data[j + 3] === 255,
        );
      });
      assert.ok(rim, 'visible flashlight rim at ' + i);
    }
    if (i === 21) assert.match(line, /tire/);
    if (i === 23) assert.match(line, /parking/);
    if (i === 35) assert.match(line, /wetsuit/);
    // JB-008. The guest returns to exploration. The guide leads the debrief in V49.
    if (i === storyPhases.length - 1) {
      assert.equal(await p.innerText('#advance'), 'Explore the cove ›');
      assert.ok(await p.isHidden('#brief'));
    }
    await p.tap('#advance');
  }
  assert.ok(await p.isHidden('#cinema'));
  assert.match(await p.getAttribute('#adventure-tab', 'aria-label'), /Replay/);
  await cleanMap(p);
  await openSection(p, 'places');
  await p.tap('#stops button:first-child');
  assert.match(await p.getAttribute('#directions', 'href'), /destination=38\.2714019,-104\.7580870$/);
});
// Copied from the public map writer at 589ad3c on a 390 × 844 viewport.
const legacyWreck = '#view=54.65,22.5,75.01,-2.5,10,37.5,4857.83,0,0@4';
test('JB-G7 public entry links, cancellation and free movement', async (t) => {
  const p = await open(t, { phone: true, url: '#adventure' });
  await dismiss(p);
  await p.waitForSelector('#cinema[open]');
  await p.click('#advance');
  await p.click('#prev-beat');
  assert.match(await p.innerText('#speech'), /Who/);
  await p.keyboard.press('Escape');
  if (await p.isVisible('#fold')) await p.tap('#fold');
  await p.tap('#dive');
  assert.ok(await p.isHidden('#dive-phase'));
  const view = p.locator('#vista canvas');
  const first = await view.screenshot();
  await p.keyboard.down('w');
  await p.waitForTimeout(650);
  await p.keyboard.up('w');
  assert.ok((await changedPixels(p, first, await view.screenshot())) > 1000);
  async function toggle(button) {
    await p.tap('#pocket');
    await p.tap(button);
    await p.tap('#resume-swim');
  }
  await toggle('#wet');
  // The two controls change hover colour. Compare only water above the deck.
  const frame = await view.boundingBox();
  const deck = await p.locator('#deck').boundingBox();
  const water = () => p.screenshot({ clip: { ...frame, height: deck.y - frame.y } });
  assert.equal(await p.getAttribute('#lamp', 'aria-pressed'), 'true');
  await toggle('#lamp');
  const unlit = await water();
  await toggle('#lamp');
  assert.ok((await changedPixels(p, unlit, await water())) > 1000);
  await toggle('#lamp');
  assert.equal(await changedPixels(p, unlit, await water()), 0);
  await p.click('#leave-swim');
  assert.equal(await p.locator('#send-view').count(), 0);
  await p.goto(base + legacyWreck);
  await p.waitForSelector('#story');
  await p.click('#adventure-tab');
  await p.click('#audio-toggle');
  p.once('dialog', (d) => d.accept());
  await p.evaluate((h) => (location.hash = h), oldLinks.canceled);
  await p.waitForSelector('#modal[open]');
  assert.ok(await p.isHidden('#cinema'));
  await p.click('#close');
  assert.ok(await p.isHidden('#walk'));
});
test('JB-G7 a new guest gets the wreck close-up without the overview swim path', async (t) => {
  const p = await open(t, { phone: true });
  await dismiss(p);
  await cleanMap(p);
  await p.tap('#pins button:nth-child(5)');
  const before = await sampleFrame(p);
  const q = await open(t, { phone: true, url: legacyWreck });
  await dismiss(q);
  await q.waitForSelector('#story');
  assert.equal(await q.innerText('#step'), 'THE WRECK');
  const after = await sampleFrame(q);
  assert.equal((await q.innerText('#story')).match(/Pickup and trailer/g)?.length, 1);
  await q.snap('received-wreck');
  // Camera coordinates round to 0.01 ft. A segment of the route would mask the bed.
  const fraction = await changedPixels(q, before, after);
  assert.ok(fraction < 9000, 'Changed pixels at the wreck: ' + fraction);
});
test('JB-G4 pro shares one URL with optional codes, rechecks consent on change', async (t) => {
  const p = await open(t, { phone: true, missing: 'vendor/three.min.js' });
  await dismiss(p);
  await switchTo(p, 'brief');
  await p.fill('#before', 'PRIVATE');
  await menu(p, '#share');
  await p.fill('#date', '2027-06-01');
  await p.check('#add-leader');
  for (const [id, v] of Object.entries({
    'first-name': 'River',
    'last-name': 'Lake',
    member: 'TEST111',
    mail: 'test@example.invalid',
  }))
    await p.fill('#' + id, v);
  await p.click('#preview');
  await p.click('#copyLink');
  const h = new URL(await p.inputValue('#url')).hash;
  const e = O.decode(h);
  assert.equal(e.leader.email, 'test@example.invalid');
  assert.doesNotMatch(JSON.stringify(e), /PRIVATE/);
  const guest = await open(t, { phone: true, url: h, missing: 'vendor/three.min.js' });
  await dismiss(guest);
  await menu(guest, '#codes');
  await guest.click('#content summary');
  assert.equal(await guest.locator('#content canvas').count(), 2);
  await guest.snap('codes');
  await p.click('#editInvite');
  await p.fill('#date', '2027-06-02');
  assert.ok(!(await p.isChecked('#add-leader')));
  await p.click('#preview');
  await p.click('#copyLink');
  assert.doesNotMatch(await p.innerText('#qr-preview'), /Lake/);
  assert.equal(O.decode(new URL(await p.inputValue('#url')).hash).leader, undefined);
});

test('JB-G8 no public writer appears during or after a pending private copy', async (t) => {
  const p = await open(t, { missing: 'webgl', url: hash });
  await dismiss(p);
  const clip = await delayedClipboard(p);
  for (const [idx, ok] of [
    [0, true],
    [1, false],
  ]) {
    await menu(p, '#share');
    await p.fill('#date', received.date);
    await p.click('#preview');
    await p.click('#copyLink');
    await clip.write(idx);
    await p.click('#close');
    await p.click('#open-world');
    assert.equal(await p.locator('#send-view').count(), 0);
    await clip.finish(idx, ok);
    assert.equal(await p.locator('#send-view').count(), 0);
    assert.ok(await p.isHidden('#manual'));
  }
});
test('JB-G8 missing adventure leaves invitation, worksheet and map usable', async (t) => {
  const p = await open(t, { missing: 'src/adventure.js', url: hash });
  await dismiss(p);
  assert.ok(await p.isVisible('#received'));
  assert.ok(await p.isHidden('#walk'));
  await cleanMap(p);
  await openSection(p, 'places');
  await switchTo(p, 'plan');
  await p.fill('#depth', '32');
});
test('JB-G8 interrupted lens leaves reading, preferences and briefing usable', async (t) => {
  const p = await open(t, { missing: 'src/journey.js' });
  await dismiss(p);
  await cleanMap(p);
  await p.click('#night');
  await nextWater(p);
  await p.click('#adventure-tab');
  await p.waitForSelector('#vista canvas');
  await p.evaluate(() => {
    const canvas = document.querySelector('#vista canvas');
    (canvas.getContext('webgl2') || canvas.getContext('webgl'))
      .getExtension('WEBGL_lose_context')
      .loseContext();
  });
  await p.waitForSelector('#cinema.reading');
  await p.click('#advance');
  await p.click('#exit-beat');
  await switchTo(p, 'brief');
  assert.ok(await p.isVisible('#before'));
});

test('JB-G9 quiet start, playback and exit in landscape', async (t) => {
  const p = await open(t, { phone: true, url: '#adventure' });
  await p.emulateMedia({ reducedMotion: 'no-preference' });
  await p.evaluate(() => {
    window.gains = [];
    window.started = 0;
    const gain = AudioContext.prototype.createGain,
      start = AudioBufferSourceNode.prototype.start;
    AudioContext.prototype.createGain = function () {
      const g = gain.call(this);
      gains.push(g);
      return g;
    };
    AudioBufferSourceNode.prototype.start = function (...args) {
      started++;
      return start.apply(this, args);
    };
  });
  await dismiss(p);
  await p.waitForSelector('#cinema[open]');
  assert.equal(await p.evaluate(() => started), 0);
  await p.tap('#audio-toggle');
  await p.waitForFunction(() => started > 0);
  assert.ok(await p.evaluate(() => gains[0].gain.value <= 0.16));
  await p.setViewportSize({ width: 740, height: 340 });
  await onScreen(p, '#advance');
  await p.tap('#exit-beat');
  await p.waitForTimeout(500);
  assert.ok(await p.evaluate(() => gains[0].gain.value < 0.001));
});

test('JB-G9 shore loops stop underwater while individual cues and the return still play', async (t) => {
  const p = await open(t, { phone: true, url: '#adventure' });
  await dismiss(p);
  await p.waitForSelector('#cinema[open]');
  // Observe actual Web Audio nodes, including the scheduled end of the shore fade.
  await p.evaluate(() => {
    window.sources = [];
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      sources.push(this);
      this.onended = () => {
        this.ended = true;
      };
      return start.apply(this, args);
    };
  });
  await p.tap('#audio-toggle');
  const loops = () => p.evaluate(() => sources.filter((s) => s.loop).length);
  await p.waitForFunction(() => sources.some((s) => s.loop));
  const advance = async (steps) =>
    p.evaluate((n) => {
      for (let i = 0; i < Math.abs(n); i++) document.querySelector(n < 0 ? '#prev-beat' : '#advance').click();
    }, steps);
  await advance(8);
  await p.waitForFunction(() => sources.filter((s) => s.loop).length >= 4);
  const shore = await loops();
  await advance(1);
  await p.waitForFunction(() => sources.some((s) => !s.loop));
  await p.waitForFunction(() => sources.slice(0, 4).every((s) => s.ended));
  assert.equal(await loops(), shore);
  await advance(1);
  await p.tap('#audio-toggle');
  await p.tap('#audio-toggle');
  await advance(1);
  await p.waitForFunction(() =>
    sources.some(
      (s) => !s.loop && s.buffer.duration < 1 && s.buffer.getChannelData(0).some((v) => Math.abs(v) > 0.001),
    ),
  );
  await advance(-2);
  await p.waitForFunction(() => sources.filter((s) => !s.loop).length >= 3);
  await advance(23);
  await p.waitForFunction(() => sources.filter((s) => !s.loop).length >= 4);
  assert.equal(await loops(), shore, 'no repeating sound on the dive, even after mute or replay');
  await advance(1);
  await p.waitForFunction((n) => sources.filter((s) => s.loop).length > n, shore);
  await p.tap('#exit-beat');
  await p.waitForFunction(() => sources.every((s) => s.ended));
});

test('JB-058 both thigh pockets follow every kick, including the loop seam', async (t) => {
  const p = await open(t, { phone: true, missing: 'webgl' });
  await p.waitForFunction(() => CoveCels.ready);
  const bad = await p.evaluate(() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 172;
    const ctx = c.getContext('2d');
    const absent = [];
    for (let i = 0; i <= 8; i++) {
      ctx.clearRect(0, 0, 128, 172);
      CoveCels.frame(ctx, CoveCels.swim(false, i % 8), 64, 0, 172);
      for (const x of [27, 99]) {
        const pixels = ctx.getImageData(x, 78, 3, 18).data;
        const count = pixels.filter((v, j) => j % 4 === 3 && v === 255).length;
        if (count < 26) absent.push([i + 1, x, count]);
      }
    }
    return absent;
  });
  assert.deepEqual(bad, []);
});
test('JB-G9 cylinders stay fixed and both white stripes keep their direction through the kick', async (t) => {
  const p = await open(t, { phone: true });
  await p.waitForFunction(() => CoveCels.ready);
  const result = await p.evaluate(() => {
    const sheet = document.querySelector('#diver-cels');
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 172;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    const frames = [];
    for (const wink of [false, true]) {
      let top;
      for (let col = 0; col < 8; col++) {
        ctx.clearRect(0, 0, 128, 172);
        ctx.drawImage(sheet, ...CoveCels.swim(wink, col), 0, 0, 128, 172);
        const tank = ctx.getImageData(0, 0, 128, 70).data;
        top ??= tank;
        const fins = [[], []];
        if (wink) {
          const d = ctx.getImageData(0, 105, 128, 67).data;
          for (let i = 0; i < d.length; i += 4) {
            if (d[i + 3] && Math.min(d[i], d[i + 1], d[i + 2]) > 210) {
              const x = (i / 4) % 128;
              fins[Number(x >= 64)].push([x, Math.floor(i / 512)]);
            }
          }
        }
        // On either blade, the bright stripes rise to the right in screen coordinates.
        const stripes =
          !wink ||
          fins.every((points) => {
            const mean = points.reduce((v, [x]) => v + x, 0) / points.length;
            return points.length > 100 && points.reduce((v, [x, y]) => v + (x - mean) * y, 0) < 0;
          });
        frames.push({ wink, col, fixed: tank.every((v, i) => v === top[i]), stripes });
      }
    }
    return frames;
  });
  assert.deepEqual(
    result.filter((f) => !f.fixed || !f.stripes),
    [],
  );
});

test('JB-G9 rendered catfish movement and wreck orbit without foreground effects', async (t) => {
  const p = await open(t, { phone: true, url: '#adventure' });
  await p.emulateMedia({ reducedMotion: 'no-preference' });
  await dismiss(p);
  await p.waitForSelector('#vista canvas');
  const jump = async (count) =>
    p.evaluate((n) => {
      for (let i = 0; i < n; i++) document.querySelector('#advance').click();
    }, count);
  // Read the completed WebGL frames before the buffer is cleared. The separate
  // particle layer and controls cannot contribute to the image difference.
  async function frames(fish) {
    const images = await p.evaluate(async (fish) => {
      const proto = THREE.Scene.prototype;
      const original = proto.onAfterRender;
      const frames = [];
      let start, fixedCamera;
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          proto.onAfterRender = original;
          reject(new Error('No two distinct rendered poses'));
        }, 30000);
        proto.onAfterRender = function (renderer, scene, camera) {
          original.call(this, renderer, scene, camera);
          const canvas = renderer.domElement;
          if (!canvas.closest('#vista')) return;
          const subject = scene.getObjectByName('Catfish');
          if (fish) {
            if (!subject?.visible) return;
            const point = subject.getWorldPosition(new THREE.Vector3());
            const distance = camera.position.distanceTo(point);
            point.project(camera);
            if (
              distance > 3 ||
              Math.abs(point.x) > 0.6 ||
              Math.abs(point.y) > 0.6 ||
              Math.abs(point.z) > 1 ||
              (fixedCamera && !fixedCamera.equals(camera.matrixWorld))
            ) {
              clearTimeout(timer);
              proto.onAfterRender = original;
              reject(new Error('The fish must be in frame at a settled close-up after rapid taps'));
              return;
            }
            fixedCamera = camera.matrixWorld.clone();
          }
          const pose = fish ? subject.rotation.y : camera.position.clone();
          if (frames.length && (fish ? Math.abs(pose - start) < 0.02 : pose.distanceTo(start) < 4)) return;
          frames.push(canvas.toDataURL().split(',')[1]);
          start = pose;
          if (frames.length === 2) {
            clearTimeout(timer);
            proto.onAfterRender = original;
            resolve(frames);
          }
        };
      });
    }, fish);
    const [first, last] = images.map((data) => Buffer.from(data, 'base64'));
    if (process.env.CAPTURES) {
      const path = join(process.env.CAPTURES, fish ? 'catfish' : 'orbit');
      require('node:fs').writeFileSync(path + '-first.png', first);
      require('node:fs').writeFileSync(path + '-last.png', last);
    }
    return changedPixels(p, first, last, [100, 100, 1320, 650]);
  }
  await jump(16);
  await p.waitForTimeout(1100);
  assert.ok((await frames(true)) > 250);
  await jump(9);
  assert.ok((await frames(false)) > 1200);
});

test('JB-G9 text adventure keeps the reveal in order and the exit in reach', async (t) => {
  const p = await open(t, { phone: true, url: '#adventure', missing: 'webgl' });
  await p.setViewportSize({ width: 320, height: 568 });
  await dismiss(p);
  await p.waitForSelector('#cinema.reading');
  for (let i = 0; i < storyPhases.length; i++) {
    await checkPhase(p, i);
    assert.ok(await p.isHidden('#instruments'));
    const words = await p.innerText('#lines');
    if (i < 16) assert.doesNotMatch(words, /catfish|whiskers/i);
    if (i === 16) assert.match(words, /whiskers.*catfish/i);
    if (i < 21) assert.doesNotMatch(words, /truck|trailer|wreck|tire/i);
    if (i === 25) assert.match(words, /pickup/);
    if (i === 1) assert.match(words, /reason I love diving Pueblo/);
    if (i === 2) assert.match(words, /one cold October/);
    if (i === 8) assert.match(words, /Bubbles signals down.*Wink gives the OK sign/);
    if (i === 10) assert.match(words, /Wink gives you the OK sign.*Bubbles waits/);
    if (i === 12) assert.match(words, /We had to go slow and stay close/);
    if (i === 32) assert.match(words, /Bubbles gives you the OK sign.*Wink waits/);
    if (i === 9) assert.match(words, /flashlight in your black glove/);
    if (i === 33) assert.match(words, /You signal OK.*Bubbles and Wink both give a thumbs-up/);
    if ([10, 16, 24, 25, 26, 27, 31, 33, 35].includes(i)) await p.snap('reading-' + i);
    await onScreen(p, '#exit-beat');
    await p.locator('#advance').press('Enter');
  }
  assert.ok(await p.isHidden('#cinema'));
});

test('JB-G9 both buddies wait for the guest at each check-in', async (t) => {
  const p = await open(t, { phone: true, url: '#adventure' });
  await p.setViewportSize({ width: 320, height: 568 });
  await dismiss(p);
  await p.waitForSelector('#vista canvas');
  await p.waitForFunction(() => CoveCels.ready);
  const jump = (n) =>
    p.evaluate((steps) => {
      for (let i = 0; i < steps; i++) document.querySelector('#advance').click();
    }, n);

  async function checkPair(name, question, speaker, waiting) {
    assert.equal(await p.innerText('#talker'), speaker);
    assert.equal(await p.innerText('#speech'), question);
    assert.match(await p.textContent('#visual-cue'), new RegExp(speaker + ' gives.*' + waiting + ' waits'));
    assert.match(await p.innerText('#advance'), /I’m OK/);
    // Count only opaque costume pixels on the scene canvas, excluding the dialogue portrait.
    await p.waitForFunction(() => {
      const c = document.querySelector('#foreground');
      const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      let green = 0,
        red = 0;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] !== 255) continue;
        const left = (i / 4) % c.width < c.width / 2;
        if (left && d[i] < 115 && d[i + 1] > 190 && d[i + 2] < 96) green++;
        if (!left && d[i] > 190 && d[i + 1] < 90 && d[i + 2] < 96) red++;
      }
      return green > 12 && red > 12;
    });
    await p.snap(name);
  }

  await jump(8);
  assert.match(await p.textContent('#visual-cue'), /Wink gives the OK sign/);
  await jump(2);
  await checkPair('buddy-check', 'All good?', 'Wink', 'Bubbles');
  await p.tap('#advance');
  assert.match(await p.innerText('#speech'), /All three of us/);
  await jump(21);
  await checkPair('buddy-return', 'All good back there?', 'Bubbles', 'Wink');
  await p.tap('#advance');
  assert.match(await p.textContent('#visual-cue'), /You signal OK/);
  await p.setViewportSize({ width: 568, height: 320 });
  await p.tap('#prev-beat');
  await checkPair('buddy-back', 'All good back there?', 'Bubbles', 'Wink');
});

test('JB-G9 the guest follows moving fins, returns OK and sees a held Stop', async (t) => {
  const p = await open(t, { phone: true, url: '#adventure' });
  await p.setViewportSize({ width: 320, height: 568 });
  await dismiss(p);
  await p.waitForSelector('#vista canvas');
  await p.waitForFunction(() => CoveCels.ready);
  const jump = async (steps) =>
    p.evaluate((n) => {
      for (let i = 0; i < Math.abs(n); i++) document.querySelector(n > 0 ? '#advance' : '#prev-beat').click();
    }, steps);
  // Inspect just the story overlay. The lake, sound button and portrait cannot pass this test.
  const count = () =>
    p.evaluate(() => {
      const c = document.querySelector('#foreground'),
        ctx = c.getContext('2d');
      const bytes = ctx.getImageData(0, 0, c.width, c.height).data;
      const counts = { red: 0, green: 0, blue: 0 };
      for (let j = 0; j < bytes.length; j += 4) {
        if (bytes[j] > 194 && bytes[j + 1] < 90 && bytes[j + 2] < 96) counts.red++;
        if (bytes[j] < 110 && bytes[j + 1] > 195 && bytes[j + 2] < 85) counts.green++;
        if (bytes[j] < 120 && bytes[j + 1] > 160 && bytes[j + 2] > 230) counts.blue++;
      }
      return counts;
    });
  let pixels = await count();
  assert.ok(pixels.green > 80 && pixels.red > 20);
  await p.snap('new-crew');
  await jump(8);
  await p.snap('down');
  await jump(1);
  await p.emulateMedia({ reducedMotion: 'no-preference' });
  const fins = await count();
  assert.ok(fins.red > 130);
  // A kick can move both fins while the total area of red stays constant.
  await p.waitForFunction(() => {
    const c = document.querySelector('#foreground');
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    const red = [];
    for (let i = 0; i < d.length; i += 4) if (d[i] > 194 && d[i + 1] < 90 && d[i + 2] < 96) red.push(i);
    if (!window.firstFinPixels) window.firstFinPixels = new Set(red);
    return red.filter((i) => !window.firstFinPixels.has(i)).length > 70;
  });
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await jump(1);
  const before = await count();
  await jump(1);
  assert.ok((await count()).blue > before.blue + 5, 'added guest computer');
  // On a short phone, the fingers used to merge into Wink's ankle.
  const checkReply = async (width, height, name) => {
    await p.setViewportSize({ width, height });
    await p.waitForFunction((width) => document.querySelector('#foreground').width === width, width);
    // A backing-store resize clears the canvas until the new frame is drawn.
    await p.waitForFunction(() => {
      const c = document.querySelector('#foreground');
      return c
        .getContext('2d')
        .getImageData(0, 0, c.width, c.height)
        .data.some((v, i) => i % 4 === 3 && v === 255);
    });
    const bands = await p.locator('#foreground').evaluate((c) => {
      const bottom = Math.floor(document.querySelector('#lines').getBoundingClientRect().top);
      const data = c.getContext('2d').getImageData(0, 0, c.width, bottom).data;
      const rows = [];
      for (let y = 0; y < bottom; y++) {
        const start = 4 * c.width * y;
        for (let i = start + 3; i < start + 4 * c.width; i += 4) {
          if (data[i] < 250) continue;
          const last = rows.at(-1);
          if (last && y === last.end + 1) last.end = y;
          else rows.push({ start: y, end: y });
          break;
        }
      }
      return { rows, bottom };
    });
    await p.snap(name);
    assert.equal(bands.rows.length, 2, JSON.stringify(bands));
    const [buddy, hand] = bands.rows;
    assert.ok(hand.start - buddy.end > 8, 'clear water above the glove');
    assert.ok(hand.end - hand.start > 40 && hand.end === bands.bottom - 1, 'sleeve reaches dialogue');
  };
  await checkReply(320, 568, 'return-ok');
  await checkReply(568, 320, 'reply-landscape');
  await jump(22);
  await checkPhase(p, 33);
  assert.match(await p.textContent('#visual-cue'), /Bubbles and Wink both give a thumbs-up/);
  for (const [width, height] of [
    [320, 568],
    [480, 320],
    [568, 320],
  ]) {
    await checkReply(width, height, 'ascent-' + width);
    // Look for the green and red gloves near the middle, excluding tanks and fins.
    const hands = await p.locator('#foreground').evaluate((c) => {
      const image = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      const bottom = document.querySelector('#lines').getBoundingClientRect().top;
      let green = 0,
        red = 0;
      for (let y = 0; y < bottom * 0.69; y++)
        for (let x = Math.floor(c.width * 0.436); x < c.width * 0.564; x++) {
          const i = (y * c.width + x) * 4;
          if (image[i + 3] < 250) continue;
          if (x < c.width / 2 && image[i + 1] > 120 && image[i] < 70) green++;
          if (x > c.width / 2 && image[i] > 120 && image[i + 1] < 90) red++;
        }
      return { green, red };
    });
    assert.ok(hands.green > 9 && hands.red > 9, JSON.stringify(hands));
  }
  await jump(-22);
  await p.setViewportSize({ width: 320, height: 568 });
  await p.waitForFunction(() => document.querySelector('#foreground').width === 320);
  await jump(4);
  assert.match(await p.innerText('#speech'), /^Stop\./);
  assert.match(await p.textContent('#visual-cue'), /open palm/);
  const frame = () => p.locator('#foreground').evaluate((c) => c.toDataURL());
  const held = await frame();
  assert.ok((await count()).red > 50);
  await p.snap('stop');
  await jump(1);
  assert.equal((await count()).red, 0);
  await jump(-1);
  assert.equal(await frame(), held);
  await p.setViewportSize({ width: 568, height: 320 });
  await p.waitForFunction(() => document.querySelector('#foreground').width === 568);
  await onScreen(p, '#advance');
  await p.snap('stop-landscape');
  await p.tap('#exit-beat');
  assert.ok(await p.isHidden('#cinema'));
});
for (const delayed of [true, false])
  test('JB-G9 Stop with ' + (delayed ? 'late' : 'missing') + ' diver art', async (t) => {
    const image = 'assets/divers.webp';
    const p = await open(t, {
      phone: true,
      url: '#adventure',
      ...(delayed ? { hold: image } : { missing: image }),
    });
    await dismiss(p);
    await p.waitForSelector('#vista canvas');
    await p.evaluate(() => {
      for (let i = 0; i < 15; i++) document.querySelector('#advance').click();
    });
    assert.ok(await p.isHidden('#face'));
    await checkPhase(p, 15);
    assert.match(await p.innerText('#speech'), /open palm.*Stop\./);
    if (delayed) {
      p.release();
      await p.waitForSelector('#face');
      await p.waitForFunction(() => {
        const c = document.querySelector('#foreground');
        return c
          .getContext('2d')
          .getImageData(0, 0, c.width, c.height)
          .data.some((v, i, d) => i % 4 === 0 && v > 194 && d[i + 1] < 90);
      });
      await checkPhase(p, 15);
      assert.equal(await p.innerText('#speech'), 'Stop. See that shadow between the rocks?');
    }
    await p.tap('#advance');
    assert.match(await p.innerText('#speech'), /whiskers/);
  });

test('JB-G9 hiding the guides keeps the guest’s light and removes buddy cues', async (t) => {
  const p = await open(t, { phone: true });
  await dismiss(p);
  await menu(p, '#settings .storyteller-switch');
  await p.tap('#adventure-tab');
  await p.waitForSelector('#vista canvas');
  const visit = async (text) =>
    p.evaluate((phrase) => {
      for (let i = 0; i < 24; i++) {
        if (document.querySelector('#speech').textContent.includes(phrase)) return true;
        document.querySelector('#advance').click();
      }
      return false;
    }, text);
  assert.ok(await visit('water gets darker'));
  assert.equal(await p.textContent('#dive-phase'), 'Descent');
  assert.ok(await visit('two stones'));
  assert.ok(await p.isHidden('#face'));
  assert.doesNotMatch(await p.textContent('#lines'), /Wink|Bubbles|open palm/);
  await p.snap('plain-shadow');
  assert.ok(await visit('edge of your light'));
  await p.snap('plain-beam');
  // Between the wheel and the glove, the shaft should stand out from the
  // adjacent water on multiple rows. A bright spot on the wheel alone fails.
  const frame = await p.locator('#vista canvas').screenshot();
  const rows = await p.evaluate(async (png) => {
    const image = new Image();
    image.src = 'data:image/png;base64,' + png;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(image, 0, 0);
    let bright = 0;
    for (let j = 0; j < 10; j++) {
      const y = Math.round(image.height * (0.465 + j * 0.009));
      const row = ctx.getImageData(0, y, image.width, 1).data;
      // Average the green channel over a narrow strip to reject individual motes.
      const sample = (x) => {
        let sum = 0;
        for (let k = -4; k <= 4; k++) sum += row[(x + k) * 4 + 1];
        return sum / 9;
      };
      for (let x = Math.round(image.width * 0.31); x < image.width * 0.6; x += 3) {
        if (sample(x) > Math.max(sample(x - 58), sample(x + 58)) + 25) {
          bright++;
          break;
        }
      }
    }
    return bright;
  }, frame.toString('base64'));
  assert.ok(rows >= 6, 'Visible torch shaft in ' + rows + ' of 10 rows');
  assert.ok(
    await p.locator('#foreground').evaluate((c) => {
      const pixels = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      return pixels.some(
        (r, i, d) => i % 4 === 0 && r > 225 && d[i + 1] > 165 && d[i + 2] < 50 && d[i + 3] === 255,
      );
    }),
  );
  assert.ok(await visit('swim up'));
  assert.doesNotMatch(await p.textContent('#lines'), /Wink|Bubbles|thumbs-up/);
  await p.snap('plain-ascent');
  assert.equal(await p.textContent('#dive-phase'), 'Ascent');
  await p.tap('#prev-beat');
  assert.equal(await p.textContent('#dive-phase'), 'Safety stop');
  assert.match(await p.innerText('#speech'), /15 ft for 3 minutes/);
  await p.tap('#advance');
  assert.equal(await p.textContent('#dive-phase'), 'Ascent');
});

test('JB-G10 the opening holds and the guest carries the light for the entire dive', async (t) => {
  const p = await open(t, { phone: true, url: '#adventure' });
  await p.setViewportSize({ width: 320, height: 568 });
  await dismiss(p);
  await p.waitForSelector('#vista canvas');
  const frames = await p.evaluate(() => {
    const proto = THREE.Scene.prototype;
    const original = proto.onAfterRender;
    let frame;
    const results = [];
    proto.onAfterRender = function (renderer, scene, camera) {
      original.call(this, renderer, scene, camera);
      if (!renderer.domElement.closest('#vista')) return;
      const shaft = scene.getObjectByName('Torch in suspended silt');
      frame = {
        view: [...camera.matrixWorld.elements, ...camera.projectionMatrix.elements],
        light: shaft.visible && shaft.material.uniforms.aperture.value > 0,
        wet: camera.position.y < shaft.material.uniforms.water.value,
      };
    };
    try {
      const tap = (id) => {
        frame = null;
        document.getElementById(id).click();
        if (!frame) throw new Error('Missing adventure frame');
        frame.tape = document.getElementById('instruments').ariaLabel;
        results.push(frame);
      };
      tap('advance');
      tap('prev-beat');
      for (let i = 1; i < 37; i++) tap('advance');
      tap('prev-beat');
      tap('prev-beat');
      tap('prev-beat');
      return results;
    } finally {
      proto.onAfterRender = original;
    }
  });
  for (const shot of frames.slice(1, 7)) assert.deepEqual(shot.view, frames[0].view);
  // Independent of the compass: recover camera forward from its world
  // matrix and resolve it in the north-up photo's surveyed grid basis.
  const points = 'N NNE NE ENE E ESE SE SSE S SSW SW WSW W WNW NW NNW'.split(' ');
  for (const { view: m, tape } of frames.filter((f) => f.tape)) {
    const east = -m[8] * 0.81795664 + m[10] * 0.00648897;
    const north = m[8] * 0.00648897 + m[10] * 0.81795664;
    const cardinal = points[(Math.round((Math.atan2(east, north) * 8) / Math.PI) + 16) % 16];
    assert.equal(tape.split(',')[0], 'View ' + cardinal);
  }
  const entry = frames[9].view;
  assert.ok(Math.abs(entry[12] + 197) < 0.3 && Math.abs(entry[14] + 66.72) < 0.3);
  assert.ok(-entry[8] > 0 && -entry[10] > 0);
  for (const shot of frames) assert.equal(shot.light, shot.wet);
  assert.equal(frames.filter((s) => s.light).length, 26);
});

test('JB-G11 compass stays with the camera, through Back, Free Swim, rotation and exit', async (t) => {
  const p = await open(t, {
    phone: true,
    url: '#adventure',
    localDate: '2027-06-01T07:00:00Z',
  });
  await p.setViewportSize({ width: 320, height: 568 });
  await dismiss(p);
  await p.waitForSelector('#vista canvas');
  const read = () => p.getAttribute('#instruments', 'aria-label');
  const jump = (n) =>
    p.evaluate((n) => {
      for (let i = 0; i < n; i++) document.getElementById('advance').click();
    }, n);
  await jump(9);
  assert.match(await read(), /water 76°F/);
  await p.clock.setFixedTime(new Date('2027-12-24T12:00:00Z'));
  const fit = async () => {
    const info = await p.evaluate(() => {
      const c = document.querySelector('#bearings'),
        box = c.getBoundingClientRect();
      const pixels = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      const opacity = pixels.filter((v, i) => i % 4 === 3 && v > 0).length / (c.width * c.height);
      const sound = document.getElementById('audio-toggle').getBoundingClientRect();
      return {
        gap: box.left - sound.right,
        center: (box.left + box.right - window.innerWidth) / 2,
        opacity,
        edge: document.querySelector('#instruments div').getBoundingClientRect().right - window.innerWidth,
      };
    });
    assert.ok(info.gap >= 4 && Math.abs(info.center) < 1 && info.edge <= 0, JSON.stringify(info));
    assert.ok(info.opacity > 0.03 && info.opacity < 0.65, JSON.stringify(info));
  };
  await fit();
  await p.snap('compass-down');
  await p.setViewportSize({ width: 568, height: 320 });
  await p.waitForFunction(() => document.querySelector('#bearings').width > 250);
  await fit();
  await p.snap('compass-wide');
  await jump(13);
  assert.match(await read(), /wreck/);
  await p.click('#prev-beat');
  assert.doesNotMatch(await read(), /wreck/);
  await p.click('#exit-beat');
  assert.equal(await read(), null);
  await p.tap('#overview');
  await p.tap('#dive');
  await p.waitForSelector('#instruments');
  assert.match(await read(), /View SE, about 5 ft deep, water 76°F/);
  const picture = () => p.locator('#bearings').screenshot();
  const initial = await picture();
  await p.mouse.move(90, 158);
  await p.mouse.down();
  await p.mouse.move(300, 158);
  await p.mouse.up();
  await p.waitForFunction(() => document.querySelector('#instruments').ariaLabel.startsWith('View SSW,'));
  assert.notDeepEqual(initial, await picture());
  await p.keyboard.down('q');
  await p.waitForFunction(() => parseInt(document.querySelector('#view-depth').textContent.slice(1)) >= 6);
  await p.keyboard.up('q');
  await p.snap('compass-free');
  await p.click('#leave-swim');
  assert.equal(await read(), null);
});

test('JB-G11 a missing compass leaves the 3D dive available', async (t) => {
  const p = await open(t, { phone: true, url: '#adventure', missing: 'src/compass.js' });
  await dismiss(p);
  await p.waitForSelector('#vista canvas');
  await p.evaluate(() => {
    for (let i = 0; i < 9; i++) document.getElementById('advance').click();
  });
  assert.ok(await p.isHidden('#instruments'));
  assert.match(await p.innerText('#speech'), /fins/);
  await p.click('#exit-beat');
});

test('JB-G11 losing the underwater view clears the last readings from the text guide', async (t) => {
  const p = await open(t, { phone: true, url: '#adventure' });
  await dismiss(p);
  await p.waitForSelector('#vista canvas');
  await p.evaluate(() => {
    for (let i = 0; i < 9; i++) document.getElementById('advance').click();
  });
  await p.waitForSelector('#instruments');
  await p
    .locator('#vista canvas')
    .evaluate((c) =>
      (c.getContext('webgl2') || c.getContext('webgl')).getExtension('WEBGL_lose_context').loseContext(),
    );
  await p.waitForSelector('#cinema.reading');
  assert.ok(await p.isHidden('#instruments'));
  assert.equal(await p.getAttribute('#instruments', 'aria-label'), null);
  await p.click('#advance');
  assert.match(await p.innerText('#speech'), /OK/);
});

test('JB-G12 prepare a group dive and keep private questions off the cards', async (t) => {
  const leader = { id: 'TEST111', first: 'River', last: 'Lake', email: 'test@example.invalid' };
  const p = await open(t, {
    phone: true,
    url: O.encode({ ...received, leader }),
    missing: 'vendor/three.min.js',
  });
  await dismiss(p);
  await menu(p, '#guide-desk');
  await p.snap('guide-desk');
  await p.locator('.guide-step').filter({ hasText: 'Plan' }).click();
  await p.fill('#depth', '19');
  await p.click('#draft-review summary');
  assert.match(await p.innerText('#draft-values'), /19/);
  await p.snap('draft-review');
  await switchTo(p, 'brief');
  await p.click('#brief-context button');
  assert.match(await p.innerText('#brief-source'), /Personal/i);
  await p.setViewportSize({ width: 320, height: 568 });
  await menu(p, '#guide-desk');
  await p.locator('.guide-step').filter({ hasText: 'Group briefing' }).click();
  assert.match(await p.innerText('#brief-source'), /Group/i);
  assert.ok(await p.locator('#brief h1:focus').isVisible());
  const heading = await p.locator('#brief h1').boundingBox();
  assert.ok(heading.y >= 0 && heading.y + heading.height < 568);
  await p.snap('open-briefing');
  await p.click('#open-items summary');
  const questions = await p.innerText('#questions');
  assert.match(questions, /2027-06-15/);
  assert.match(questions, /back of the group/);
  assert.doesNotMatch(questions, /Depth limit/i);
  await p.snap('questions');
  await p.click('#present');
  await p.snap('brief-card');
  const seen = new Set();
  while (await p.isVisible('#cue-next')) {
    const heading = await p.innerText('#cue-heading');
    assert.ok(!seen.has(heading));
    seen.add(heading);
    const privateCard = await p.innerText('#cards');
    assert.doesNotMatch(privateCard, /Which values|19 (?:ft|m)|@|TEST111|River Lake/);
    if (heading === 'Our limits')
      assert.match(await p.innerText('#cards .script-plan'), /Depth limit · 14\.2 m/);
    else assert.doesNotMatch(privateCard, /14\.2 m/);
    if (await p.isVisible('#show-group')) {
      await p.click('#show-group');
      assert.doesNotMatch(
        await p.innerText('#cards'),
        /14\.2 m|19 (?:ft|m)|Which values|TEST111|@|River Lake|THINK|HYPE/,
      );
      await p.click('#end-cards');
      await p.click('#return-private');
    }
    await p.click('#cue-next');
  }
  assert.ok(seen.has('Our limits'));
  assert.ok(seen.has('Recall & emergency plan'));
});
test('JB-057 a damaged link clears the previous guide without leaking the example into the next invite', async (t) => {
  const p = await open(t, { phone: true, url: oldLinks.buddy, missing: 'webgl' });
  await p.setViewportSize({ width: 320, height: 568 });
  await dismiss(p);
  await menu(p, '#codes');
  assert.match(await p.innerText('#content'), /River Lake/);
  await p.evaluate((h) => (location.hash = h), hash.slice(0, -1));
  await p.waitForSelector('#status');
  assert.ok(await p.isHidden('#received'));
  assert.doesNotMatch(await p.textContent('#content'), /River|TEST111/);
  await p.click('#status button');
  await switchTo(p, 'plan');
  await p.click('#standard-plan > summary');
  assert.match(await p.innerText('#standard-plan'), /Example dive[\s\S]*45 ft[\s\S]*3000 psi/);
  assert.equal(await p.inputValue('#depth'), '45');
  await p.fill('#depth', '17');
  await menu(p, '#codes');
  assert.match(await p.innerText('#content'), /Example dive/i);
  assert.equal(await p.locator('#content canvas').count(), 1);
  await p.click('.code-tabs button:last-child');
  assert.equal(await p.locator('#content canvas').count(), 1);
  assert.match(await p.innerText('#content'), /Jason/);
  await p.evaluate((h) => (location.hash = h), hash);
  await p.waitForSelector('#edition-view');
  assert.equal(await p.inputValue('#depth'), '17');
  await p.click('#close');
  assert.ok(await p.isHidden('#standard-plan'));
  await menu(p, '#codes');
  assert.equal(await p.locator('#content canvas').count(), 1);
  assert.doesNotMatch(await p.textContent('#content'), /Jason|TEST111|River/);
});
test('JB-G12 a pressure conflict in an old invitation cannot replace my draft', async (t) => {
  const profile = { start: ['70.580689', 'bar'], turn: ['1023.686346', 'psi'], reserve: ['600', 'psi'] };
  const p = await open(t, {
    phone: true,
    url: oldLinks.conflict,
    missing: 'vendor/three.min.js',
  });
  await dismiss(p);
  await switchTo(p, 'plan');
  await p.fill('#depth', '18');
  assert.match(await p.innerText('#group-issue'), /corrected copy/);
  assert.ok(await p.isHidden('#copyGroup'));
  assert.ok(await p.isVisible('#side-by-side'));
  await p.evaluate(() => document.getElementById('copyGroup').click());
  assert.equal(await p.inputValue('#depth'), '18');
});

async function buddyForm(p) {
  await menu(p, '#share');
  await p.fill('#date', received.date);
  await p.check('#add-leader');
  await p.fill('#first-name', 'River');
  await p.fill('#last-name', 'Lake');
  await p.fill('#member', 'TEST111');
  await p.fill('#mail', 'test@example.invalid');
  await p.click('#preview');
}
test('JB-056 work in progress survives a guest link and both Pro entry points use the current form', async (t) => {
  const p = await open(t, { phone: true, missing: 'webgl' });
  await dismiss(p);
  await buddyForm(p);
  await p.click('#editInvite');
  await p.fill('#meet', 'New meeting');
  await p.click('#close');
  await menu(p, '#guide-desk');
  await p.getByText('Invite the group', { exact: true }).click();
  assert.equal(await p.inputValue('#meet'), 'New meeting');
  assert.ok(!(await p.isChecked('#add-leader')));
  await p.click('#preview');
  await p.click('#copyLink');
  const e = O.decode(new URL(await p.inputValue('#url')).hash);
  assert.equal(e.leader, undefined);
  assert.equal(e.meet, 'New meeting');
  await p.click('#editInvite');
  await p.check('#add-leader');
  await p.evaluate((h) => (location.hash = h), hash);
  await p.waitForSelector('#edition-view');
  await p.click('#close');
  await menu(p, '#share');
  assert.equal(await p.inputValue('#member'), 'TEST111');
  assert.equal(await p.inputValue('#meet'), 'New meeting');
  p.once('dialog', (d) => d.accept());
  await p.click('#clearInvite');
  assert.equal(await p.inputValue('#member'), '');
  await p.click('#close');
  await p.click('#received');
  assert.match(await p.innerText('#edition-text'), /Guide A/);
});
test('JB-G13 personal walkthrough and group cards follow their own objectives, even without WebGL', async (t) => {
  const p = await open(t, { phone: true, url: hash, missing: 'vendor/three.min.js' });
  await p.setViewportSize({ width: 320, height: 568 });
  await dismiss(p);
  await switchTo(p, 'plan');
  await p.selectOption('#goal', { label: 'Wildlife' });
  await p.click('#preview-places summary');
  await p.waitForSelector('#plan-places canvas');
  await p.click('#plan-places button:last-child');
  await p.locator('#plan-places').scrollIntoViewIfNeeded();
  assert.match(await p.innerText('#plan-places'), /Rocks/);
  assert.doesNotMatch(await p.getAttribute('#plan-places canvas', 'aria-label'), /Wreck/);
  await p.snap('wildlife');
  await switchTo(p, 'brief');
  await p.click('#present');
  assert.equal(await p.innerText('#cue-heading'), 'Welcome');
  await p.snap('opening');
  assert.match(await p.innerText('#cue-source'), /Received[\s\S]*Your rehearsal · Preparing/);
  assert.doesNotMatch(await p.innerText('#cards'), /Issued|UTC/);
  const map = p.locator('#cue-map');
  const advanceTo = async (title) => {
    for (let i = 0; i < 10 && (await p.innerText('#cue-heading')) !== title; i++) {
      assert.notEqual(await p.innerText('#cue-next'), 'Finish');
      await p.click('#cue-next');
    }
    assert.equal(await p.innerText('#cue-heading'), title);
  };
  await advanceTo('Get our bearings');
  await p.waitForSelector('#cue-map canvas');
  assert.match(await p.getAttribute('#cue-map canvas', 'aria-label'), /Highlighted: Wreck area/);
  await map.locator('button:first-child').click();
  assert.doesNotMatch(await map.locator('.atlas-title').innerText(), /Wreck area/);
  await map.locator('button:last-child').click();
  assert.match(await map.locator('.atlas-title').innerText(), /Wreck area/);
  await map.scrollIntoViewIfNeeded();
  await p.snap('wreck-map');
  await advanceTo('The turn');
  assert.match(await p.getAttribute('#cue-map canvas', 'aria-label'), /Highlighted: Wreck area/);
  await p.click('#show-group');
  assert.match(await p.getAttribute('#cue-map canvas', 'aria-label'), /Highlighted: Wreck area/);
  assert.equal(await p.textContent('#cue-source'), '');
  const replace = (h) => p.evaluate((h) => (location.hash = h), h);
  await replace(O.encode({ ...received, meet: 'Try A' }));
  await p.waitForSelector('#return-private');
  assert.equal(await map.innerHTML(), '');
  assert.equal(await p.textContent('#cue-source'), '');
  await replace(oldLinks.canceled);
  await p.waitForFunction(() => !location.hash);
  assert.equal(await map.innerHTML(), '');
  await p.click('#return-private');
  await p.waitForSelector('#edition-view');
  assert.match(await p.innerText('#edition-text'), /canceled/i);
  assert.doesNotMatch(await p.innerText('#edition-text'), /Try A/);
  await p.click('#close');
  await p.click('#present');
  assert.equal(await map.innerHTML(), '');
  await p.keyboard.press('Escape');
  await p.waitForSelector('#return-private');
});
test('JB-G13 lake level comparison is reversible and changes real shore pixels', async (t) => {
  const p = await open(t, { phone: true });
  await dismiss(p);
  await cleanMap(p);
  await openSection(p, 'extras');
  await p.click('#levels');
  const c = p.locator('#content canvas');
  // Wrapped captions recenter the dialog at fractional pixels. A locator
  // crop can gain a row despite identical layout dimensions. Compare the
  // full rendered bitmap, checking its on-screen size separately.
  let display;
  const photo = async () => {
    assert.ok(await c.isVisible());
    const { width, height } = await c.boundingBox();
    display ??= [width, height];
    assert.deepEqual([width, height], display);
    return Buffer.from(await c.evaluate((n) => n.toDataURL('image/png').split(',')[1]), 'base64');
  };
  const base = await photo();
  await p.snap('level-base');
  await p.getByRole('button', { name: 'Low', exact: true }).click();
  assert.equal(await p.inputValue('#pool'), '4845');
  const low = await photo();
  await p.snap('level-low');
  await p.getByRole('button', { name: 'High', exact: true }).click();
  assert.equal(await p.inputValue('#pool'), '4870');
  const high = await photo();
  await p.snap('level-high');
  assert.ok((await changedPixels(p, low, high)) > 10000);
  await p.getByRole('button', { name: 'Reset', exact: true }).click();
  assert.equal(await p.inputValue('#pool'), '4857.83');
  assert.deepEqual(await photo(), base);
  await p.click('#close');
});

test('JB-G14 a single message link opens the outing for a fresh guest without a file or setup', async (t) => {
  const guide = await open(t, { phone: true, missing: 'vendor/three.min.js' });
  await dismiss(guide);
  await menu(guide, '#share');
  await guide.fill('#date', '2027-06-15');
  await guide.fill('#meet', 'Picnic Road at 9 AM MT');
  await guide.click('#preview');
  await guide.click('#copyLink');
  const url = await guide.inputValue('#url');
  assert.equal(url, base + new URL(url).hash);
  await guide.snap('guide-link');
  assert.match(url, /#invite=1[.][A-Za-z0-9_-]+[.][a-z0-9]+$/);
  await guide.click('#editInvite');
  await guide.fill('#meet', 'Picnic Road at 10 AM MT');
  await guide.click('#preview');
  await guide.click('#copyLink');
  const second = await guide.inputValue('#url');
  for (const [link, time] of [
    [url, '9 AM'],
    [second, '10 AM'],
  ]) {
    const guest = await open(t, { phone: true, missing: 'webgl' });
    await guest.setViewportSize({ width: 320, height: 568 });
    await guest.goto('about:blank');
    await guest.setContent('<a href="' + link + '">Our dive</a>');
    await guest.tap('a');
    await guest.waitForSelector('#arrival');
    const panel = await guest.innerText('#arrival');
    assert.ok(panel.includes('Picnic Road at ' + time));
    assert.doesNotMatch(panel, /Issued|Updated|Canceled|Jason|ABC123/);
    assert.equal(guest.url(), base);
    await guest.snap('guest-' + time);
    await dismiss(guest);
    await guest.click('#received');
    assert.ok((await guest.innerText('#edition-text')).includes(time));
    assert.equal(await guest.locator('#edition-view button:visible').count(), 0);
    assert.equal(
      await guest
        .locator(
          '#revise,#another,#newCode,#resumeInvite,#edition,#transfer,#pack-invite,#saveEdition,#load-invite,#offline-link',
        )
        .count(),
      0,
    );
    await guest.click('#close');
    await guest.reload();
    await guest.waitForSelector('body.interactive');
    assert.ok(await guest.isHidden('#received'));
    await guest.goto(url);
    await guest.waitForSelector('#arrival');
    assert.match(await guest.innerText('#arrival'), /Picnic Road at 9 AM MT/);
  }
});
test('JB-G15 find the V, surface, descend and jump to different finds', async (t) => {
  const p = await open(t, { phone: true, localDate: '2026-02-15T19:00:00Z' });
  await p.setViewportSize({ width: 320, height: 568 });
  await dismiss(p);
  await cleanMap(p);
  await p.tap('#dive');
  const reading = () => p.getAttribute('#instruments', 'aria-label');
  await p.waitForSelector('#instruments');
  const initial = await reading();
  await p.tap('#pocket');
  await p.waitForSelector('#pocket-chart');
  assert.match(await p.getAttribute('#pocket-chart', 'aria-label'), /points SE/);
  await p.snap('pocket');
  assert.equal(await p.getAttribute('#lamp', 'aria-pressed'), 'true');
  await p.tap('#lamp');
  await p.tap('#resume-swim');
  await p.keyboard.down('e');
  await p.waitForFunction(() => document.querySelector('#lamp').disabled);
  await p.keyboard.up('e');
  assert.match(await reading(), /0 ft/);
  await p.snap('surface');
  await p.keyboard.down('q');
  await p.waitForFunction(() => !document.querySelector('#lamp').disabled &&
    !document.querySelector('#instruments').ariaLabel.includes('about 0 ft'));
  await p.keyboard.up('q');
  const seen = new Set();
  for (let i = 0; i < 5; i++) {
    await p.tap('#pocket');
    const previous = await reading();
    await p.tap('#find');
    await p.waitForFunction((old) => document.querySelector('#instruments').ariaLabel !== old, previous);
    await p.waitForSelector('#lamp:enabled', { state: 'attached' });
    await p.snap('find-' + i);
    seen.add(await reading());
  }
  assert.equal(seen.size, 5);
  await p.tap('#pocket');
  await p.tap('#reset-v');
  await p.waitForFunction((x) => document.querySelector('#instruments').ariaLabel === x, initial);
  await p.setViewportSize({ width: 568, height: 320 });
  await p.tap('#pocket');
  await p.snap('map-wide');
  await p.tap('#resume-swim');
  await p.tap('#leave-swim');
  assert.ok(await p.isHidden('#swim-map'));
});
test('JB-G14 a late Pro clipboard result cannot open manual sharing in the same guest outing', async (t) => {
  const p = await open(t, { phone: true, missing: 'vendor/three.min.js' });
  await dismiss(p);
  const clip = await delayedClipboard(p);
  for (const i of [0, 1]) {
    await buddyForm(p);
    await p.click('#copyLink');
    assert.equal((await clip.write(i)).leader.id, 'TEST111');
    await p.click('#close');
    await p.tap('#received');
    await clip.finish(i, i === 1);
    await p.waitForSelector('#copyLink:enabled', { state: 'attached' });
    assert.ok(await p.isHidden('#manual'));
    assert.equal(await p.inputValue('#url'), '');
    assert.equal(await p.textContent('#copy-state'), '');
    assert.ok(await p.isHidden('#copyLink'));
    await p.click('#close');
  }
});
test('JB-056 two tabs never race a newer clipboard write against a delayed one', async (t) => {
  const a = await open(t, { missing: 'webgl' });
  const b = await a.context().newPage();
  await b.addInitScript(
    () =>
      (HTMLCanvasElement.prototype.getContext = new Proxy(HTMLCanvasElement.prototype.getContext, {
        apply: (fn, canvas, args) => (args[0].includes('webgl') ? null : Reflect.apply(fn, canvas, args)),
      })),
  );
  await b.goto(base);
  const first = await delayedClipboard(a);
  const second = await delayedClipboard(b);
  for (const [page, meet] of [
    [a, 'Old'],
    [b, 'New'],
  ]) {
    await dismiss(page);
    await menu(page, '#share');
    await page.fill('#date', received.date);
    await page.fill('#meet', meet);
    await page.click('#preview');
  }
  for (const [i, success] of [
    [0, true],
    [1, false],
  ]) {
    await a.click('#copyLink');
    assert.equal((await first.write(i)).meet, 'Old');
    await b.click('#copyLink');
    await b.getByText(/Another tab is copying/).waitFor();
    assert.equal(await second.count(), i);
    await first.finish(i, success);
    await a.waitForSelector('#copyLink:enabled');
    assert.equal(await a.isVisible('#manual'), !success);
    await b.click('#copyLink');
    assert.equal((await second.write(i)).meet, 'New');
    await second.finish(i, true);
    await b.waitForSelector('#copyLink:enabled');
    assert.equal((await second.read()).meet, 'New');
  }
});
test('JB-G15 a swimmer can recover without the atlas or visible buddies', async (t) => {
  const p = await open(t, { phone: true, missing: 'src/atlas.js' });
  await dismiss(p);
  await cleanMap(p);
  await menu(p, '#settings .storyteller-switch');
  await p.tap('#dive');
  await p.tap('#pocket');
  assert.ok(await p.isHidden('#pocket-chart'));
  assert.equal(await p.locator('#swim-pair').count(), 0);
  assert.match(await p.innerText('#pocket-reading'), /Map unavailable/);
  await p.tap('#reset-v');
  await p.tap('#leave-swim');
});

test('JB-056 a closed preview cannot start a late write after lock acquisition', async (t) => {
  const p = await open(t, { missing: 'webgl' });
  const clip = await delayedClipboard(p);
  await p.evaluate(() => {
    navigator.locks.request = (_, opts, fn) =>
      new Promise((resolve) => {
        window.grant = () => resolve(Promise.resolve().then(() => fn({})));
      });
  });
  await dismiss(p);
  await buddyForm(p);
  await p.click('#copyLink');
  await p.click('#close');
  await p.click('#received');
  await p.evaluate(() => grant());
  await p.waitForSelector('#copyLink:enabled', { state: 'attached' });
  assert.equal(await clip.count(), 0);
  assert.equal(await p.inputValue('#url'), '');
  assert.equal(await p.textContent('#copy-state'), '');
});

test('JB-B6-1 guest receives the Pro proposal, independent of personal edits and location', async (t) => {
  const pro = await open(t, { phone: true, missing: 'webgl' });
  await dismiss(pro);
  await switchTo(pro, 'plan');
  assert.ok(await pro.locator('#altitude').evaluate((n) => n.readOnly));
  await pro.selectOption('#blend', '32');
  await pro.selectOption('#units', 'SI');
  assert.equal(await pro.inputValue('#depth'), '13.716');
  await pro.click('#create-link');
  await pro.fill('#date', '2027-06-15');
  await pro.fill('#time', '22:15');
  await pro.fill('#meet', 'Meet at the shop');
  await pro.check('#include');
  await pro.check('#personalize');
  await pro.fill('#host', 'River');
  await pro.fill('#message', 'Glad you’re coming with us!');
  await pro.click('#preview');
  await pro.click('#copyLink');
  const url = await pro.inputValue('#url');
  const hash = new URL(url).hash;
  assert.match(hash, /^#invite=2\./);
  assert.deepEqual(O.decode(hash).profile.oxygen, ['32', '%']);
  const p = await open(t, { phone: true, url: hash });
  await p.setViewportSize({ width: 320, height: 568 });
  await p.waitForSelector('body.ready.moonlit');
  assert.match(await p.textContent('#arrival'), /10:15 PM MT/);
  assert.match(await p.getAttribute('#meet-pin', 'href'), /38.2714019/);
  await p.snap('b6-arrive');
  await dismiss(p);
  await p.click('#home');
  await p.waitForSelector('#welcome[open] #arrival');
  await dismiss(p);
  await p.click('[data-tab=dossier]');
  assert.match(await p.innerText('#itinerary'), /Meet at the shop/);
  assert.match(await p.innerText('#itinerary'), /13.716 m/);
  assert.equal(await p.locator('#itinerary input').count(), 0);
  assert.equal(await p.locator('#itinerary a[href*="google.com/maps"][target="_blank"]').count(), 2);
  await p.snap('b6-plan');
  await p.click('#codes');
  assert.ok(await p.isHidden('.code-tabs button:last-child'));
  await p.click('#close');
  await p.click('#adventure-tab');
  await p.waitForSelector('#vista canvas');
  await p.snap('b6-night');
  for (let i = 0; i < 8; i++) await p.click('#advance');
  await p.snap('b6-moon');
  await p.click('#exit-beat');
  await p.click('#overview');
  await p.snap('b6-world');
  await switchTo(p, 'plan');
  await p.fill('#depth', '22');
  await p.click('[data-tab=dossier]');
  assert.match(await p.innerText('#itinerary'), /13.716 m/);
  await p.evaluate((h) => (location.hash = h), '#invite=2.bad.xx');
  await p.waitForSelector('body:not(.moonlit)');
  assert.match(await p.innerText('#itinerary'), /Example dive/i);
  assert.doesNotMatch(await p.innerText('#itinerary'), /River|22:15|Meet at the shop/);
});
test('JB-B6-3 historical conflicts, cancellation and private handoff', async (t) => {
  const p = await open(t, { phone: true, url: oldLinks.conflict, missing: 'webgl' });
  await p.setViewportSize({ width: 320, height: 568 });
  await dismiss(p);
  await p.click('[data-tab=dossier]');
  assert.match(await p.innerText('#itinerary'), /corrected link/);
  assert.doesNotMatch(await p.innerText('#itinerary'), /70.580689/);
  await switchTo(p, 'brief');
  await p.fill('#before', 'private rehearsal');
  assert.doesNotMatch(await p.innerText('#spoken'), /70\.580689|1023\.686346/);
  await p.click('#present');
  await p.snap('b6-cue');
  await p.click('#cue-next');
  await p.click('#show-group');
  await p.snap('b6-group');
  assert.doesNotMatch(await p.innerText('#cards'), /private rehearsal|THINK|70.580689|SAY/);
  await p.keyboard.press('Escape');
  await p.waitForSelector('#return-private');
  assert.ok(await p.isVisible('#cards'));
  await p.click('#return-private');
  assert.match(await p.innerText('#cue-heading'), /bearings/);
  await p.click('#cue-next');
  await p.click('#cue-next');
  assert.match(await p.innerText('#cue-lines'), /corrected copy/);
  assert.doesNotMatch(await p.innerText('#cue-lines'), /70.580689|1023.686346/);
  await p.snap('b6-conflict');
  await p.evaluate((h) => (location.hash = h), oldLinks.canceled);
  await p.waitForSelector('#return-private');
  assert.doesNotMatch(await p.innerText('#cards'), /private rehearsal|THINK/);
  await p.click('#return-private');
  await p.click('#close');
  await p.click('[data-tab=dossier]');
  assert.match(await p.innerText('#dossier'), /Canceled/i);
  assert.ok(await p.isHidden('#codes'));
  assert.ok(await p.isHidden('#meet-pin'));
  assert.ok(await p.isDisabled('#adventure-tab'));
});
test('JB-B6-4 hosted scene, units, two bed taps, Free swim and Pro-free QR', async (t) => {
  const p = await open(t, { phone: true });
  await dismiss(p);
  await cleanMap(p);
  await p.waitForSelector('#gauge');
  assert.match(await p.innerText('#gauge'), /ft.*°F/);
  await p.click('#settings>summary');
  await p.selectOption('#display-units', 'SI');
  await p.click('#settings>summary');
  await p.waitForFunction(() => document.querySelector('#gauge').textContent.includes('°C'));
  await p.click('#measure');
  await p.mouse.click(182, 320);
  await p.mouse.click(201, 452);
  assert.match(await p.textContent('#gauge'), /Straight line ≈ [1-9]\d* m/);
  await p.snap('b6-range');
  await p.click('#measure');
  await p.click('#dive');
  await p.waitForSelector('#gas-left:not(:empty)');
  assert.match(await p.innerText('#gas-left'), /bar/);
  assert.match(await p.innerText('#view-depth'), / m/);
  await p.snap('b6-personal');
  await p.click('#leave-swim');
  await p.click('[data-tab=dossier]');
  await p.click('#codes');
  await p.click('.code-tabs button:last-child');
  assert.match(await p.textContent('#content'), /member ID and email/);
  assert.equal(await p.locator('#content canvas,#content img,#content svg').count(), 1);
});

test('JB-L1 seasonal water changes in place, keeps the invitation and resets on arrival', async (t) => {
  const p = await open(t, { phone: true, url: hash, localDate: '2026-12-01T12:00:00Z' });
  await p.setViewportSize({ width: 320, height: 568 });
  await dismiss(p);
  await cleanMap(p);
  const gauge = (value) =>
    p.waitForFunction((s) => document.querySelector('#gauge').textContent.includes(s), value);
  await gauge('76°F');
  await p.click('#layers');
  assert.match(await p.innerText('#layer-band'), /25–35 ft · 74°F to 69°F/);
  await p.snap('thermocline');
  await p.selectOption('#season', '11');
  assert.match(await p.innerText('#layer-band'), /61°F/);
  await gauge('61°F');
  await p.snap('seasons');
  await p.click('#layers');
  await p.click('#dive');
  await p.waitForSelector('#instruments');
  assert.equal(await p.innerText('#water-temp'), '61°F');
  await p.click('#pocket');
  await p.click('#wet');
  assert.match(await p.innerText('#swim-band'), /61°F/);
  await p.selectOption('#swim-season', '1');
  await p.click('#resume-swim');
  const temp = (s) => p.waitForFunction((s) => document.querySelector('#water-temp').textContent === s, s);
  await temp('59°F');
  assert.doesNotMatch(await p.textContent('#swim-band'), /November/);
  const frame = () => p.locator('#vista canvas').screenshot();
  const cold = await frame();
  await p.snap('winter');
  await p.click('#pocket');
  await p.selectOption('#swim-season', '11');
  await p.click('#resume-swim');
  await temp('61°F');
  await p.snap('mixed');
  assert.ok((await changedPixels(p, cold, await frame())) > 5000);
  await p.click('#leave-swim');
  await p.click('#adventure-tab');
  await p.evaluate(() => {
    for (let i = 0; i < 9; i++) document.querySelector('#advance').click();
  });
  await temp('76°F');
  await p.click('#exit-beat');
  await p.click('[data-tab=dossier]');
  assert.match(await p.innerText('#itinerary'), /Bay A/);
  await p.evaluate((h) => (location.hash = h), O.encode({ ...received, date: '2027-04-15' }));
  await p.waitForFunction(() => document.body.dataset.month === '04');
  assert.equal(await p.inputValue('#season'), '');
  assert.equal(await p.inputValue('#swim-season'), '');
});

test('JB-L2 JB-L3 the guest points beside Bubbles, then turns to join two lit buddies', async (t) => {
  const p = await open(t, { phone: true, url: '#adventure' });
  await p.setViewportSize({ width: 320, height: 568 });
  await dismiss(p);
  await p.waitForSelector('#vista canvas');
  await p.waitForFunction(() => CoveCels.ready);
  const jump = (n) =>
    p.evaluate((n) => {
      const proto = THREE.Scene.prototype,
        prior = proto.onAfterRender;
      let result;
      proto.onAfterRender = function (renderer, scene, camera) {
        prior.call(this, renderer, scene, camera);
        const names = ['Torch in suspended silt', 'Bubbles torch', 'Wink torch', 'Buddy light'];
        result = names.map((name) => scene.getObjectByName(name).visible);
      };
      try {
        for (let i = 0; i < Math.abs(n); i++)
          document.querySelector(n < 0 ? '#prev-beat' : '#advance').click();
        return result;
      } finally {
        proto.onAfterRender = prior;
      }
    }, n);
  const colors = () =>
    p.locator('#foreground').evaluate((canvas) => {
      const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
      let green = 0,
        red = 0,
        computer = 0;
      for (let i = 0; i < pixels.length; i += 4) {
        const x = (i / 4) % canvas.width,
          y = Math.floor(i / 4 / canvas.width);
        const [r, g, b, a] = pixels.subarray(i, i + 4);
        if (a < 245) continue;
        if (x < canvas.width / 2 && g > 175 && r < 100 && b < 85) green++;
        if (x > canvas.width / 2 && r > 180 && g < 85 && b < 95) red++;
        if (x > canvas.width / 2 && y > canvas.height / 2 && b > 210 && g > 160 && r < 110) computer++;
      }
      return { green, red, computer };
    });
  assert.deepEqual(await jump(21), [true, true, false, false]);
  assert.match(await p.innerText('#speech'), /tire/);
  const point = await colors();
  assert.ok(point.green > 40 && point.computer > 5, JSON.stringify(point));
  await p.snap('point');
  assert.deepEqual(await jump(5), [true, false, false, true]);
  assert.match(await p.innerText('#speech'), /circles twice/);
  assert.match(await p.innerText('#advance'), /Turn around/);
  await p.snap('sweep');
  assert.deepEqual(await jump(1), [true, true, true, false]);
  const team = await colors();
  assert.ok(team.green > 40 && team.red > 20 && team.computer > 5, JSON.stringify(team));
  await p.snap('loose');
  await p.click('#prev-beat');
  await p.click('#exit-beat');
  await p.click('#adventure-tab');
  assert.match(await p.innerText('#advance'), /Turn around/);
  await p.setViewportSize({ width: 568, height: 320 });
  await p.click('#advance');
  await p.snap('loose-wide');
  await jump(-6);
  await p.snap('point-wide');
  await onScreen(p, '#advance');
});

test('JB-L4 night stays dark from the invitation through late art, ascent and surfacing', async (t) => {
  const p = await open(t, {
    phone: true,
    url: O.encode({ ...received, time: '22:00' }),
    hold: 'assets/divers.webp',
  });
  await p.waitForSelector('body.moonlit');
  p.setDefaultTimeout(60000);
  const splash = p.locator('.panorama');
  await splash.evaluate((img) => img.decode());
  assert.match(await splash.getAttribute('src'), /#moon$/);
  await p.snap('moonrise');
  await dismiss(p);
  await p.click('#adventure-tab');
  await p.waitForSelector('#vista canvas');
  await p.evaluate(() => {
    for (let i = 0; i < 33; i++) document.querySelector('#advance').click();
  });
  assert.match(await p.innerText('#speech'), /moonlight again/);
  assert.ok(await p.isHidden('#face'));
  p.release();
  await p.waitForSelector('#face');
  assert.equal(await p.innerText('#speech'), 'I can see moonlight again!');
  const sky = () =>
    p.locator('#foreground').evaluate((c) => {
      const pixels = c.getContext('2d').getImageData(0, 0, c.width, Math.floor(c.height * 0.15)).data;
      let total = 0;
      for (let i = 1; i < pixels.length; i += 4) total += (pixels[i] * pixels[i + 2]) / 255;
      return (total * 4) / pixels.length;
    });
  assert.ok((await sky()) < 35, 'no daytime glow behind the heading');
  await p.snap('moon-ascent');
  await p.click('#advance');
  await p.snap('moon-surface');
  await p.click('#prev-beat');
  assert.match(await p.innerText('#speech'), /moonlight again/);
  await p.click('#exit-beat');
  await p.click('#adventure-tab');
  assert.match(await p.innerText('#speech'), /moonlight again/);
});

test('JB-L2 the moving light crosses a fixed beam and draws two visible circles', async (t) => {
  const p = await open(t, { phone: true, url: '#adventure' });
  p.setDefaultTimeout(60000);
  await dismiss(p);
  await p.waitForSelector('#vista canvas');
  await p.evaluate(() => {
    for (let i = 0; i < 25; i++) document.querySelector('#advance').click();
  });
  await p.emulateMedia({ reducedMotion: 'no-preference' });
  await p.evaluate(() => {
    window.framesSeen = [];
    const proto = THREE.Scene.prototype,
      prior = proto.onAfterRender;
    proto.onAfterRender = function (renderer, scene, camera) {
      prior.call(this, renderer, scene, camera);
      const u = scene.getObjectByName('Torch in suspended silt').material.uniforms;
      if (!u.buddyOn.value) return;
      const hit = u.buddyHit.value,
        proj = hit.clone().project(camera),
        gl = renderer.getContext(),
        pixel = new Uint8Array(4);
      gl.readPixels(
        Math.floor(((1 + proj.x) * gl.drawingBufferWidth) / 2),
        Math.floor(((1 + proj.y) * gl.drawingBufferHeight) / 2),
        1,
        1,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        pixel,
      );
      framesSeen.push({
        t: u.elapsed.value,
        x: hit.x,
        z: hit.z,
        guest: scene.children.find((o) => o.isSpotLight).target.position.toArray(),
        blue: pixel[2],
      });
      if (u.elapsed.value - framesSeen[0].t > 3.45) proto.onAfterRender = prior;
    };
    document.querySelector('#advance').click();
  });
  await p.waitForFunction(() => framesSeen.length > 1 && framesSeen.at(-1).t - framesSeen[0].t > 3.45);
  const frames = await p.evaluate(() => framesSeen);
  const start = frames[0],
    end = frames.at(-1);
  assert.ok(start.x - end.x > 2);
  assert.ok(frames.every((f) => f.guest.every((v, i) => Math.abs(v - start.guest[i]) < 0.001)));
  assert.ok(start.x > start.guest[0] && end.x < start.guest[0]);
  const turns = frames.filter((f) => f.t - start.t >= 1.23);
  const angles = turns.map((f) => Math.atan2((f.z - end.z) / 0.38, (f.x - end.x - 0.48) / 0.48));
  let arc = 0;
  for (let i = 1; i < angles.length; i++) {
    const delta = angles[i] - angles[i - 1];
    arc += Math.atan2(Math.sin(delta), Math.cos(delta));
  }
  const lit = turns.filter((f) => f.blue > 160).length;
  console.log('Return beam revolutions and lit samples', arc / (Math.PI * 2), lit, turns.length);
  assert.ok(Math.abs(arc - 4 * Math.PI) < 0.45);
  assert.ok(lit > turns.length * 0.75);
  await p.emulateMedia({ reducedMotion: 'reduce' });
  assert.ok(await p.isVisible('#lines:not(.quiet)'));
  await p.click('#exit-beat');
  await p.click('#adventure-tab');
  assert.match(await p.innerText('#speech'), /circles twice/);
});

test('JB-L3 current log and actual map textures use the approved cels through Follow', async (t) => {
  const p = await open(t, { phone: true });
  await dismiss(p);
  await cleanMap(p);
  await p.waitForSelector('#follow');
  await p.evaluate(() => {
    const proto = THREE.Scene.prototype,
      prior = proto.onAfterRender;
    window.pair = [];
    proto.onAfterRender = function (renderer, scene, camera) {
      prior.call(this, renderer, scene, camera);
      const pair = ['Bubbles', 'Wink'].map((n) => scene.getObjectByName(n));
      if (!pair.every((s) => s?.material?.map)) return;
      window.pair = pair;
      window.lamps = ['Torch in suspended silt', 'Bubbles torch', 'Wink torch'].map(
        (n) => scene.getObjectByName(n).visible,
      );
    };
    document.querySelector('#overview').click();
  });
  await p.waitForFunction(() => pair.length === 2);
  await p.waitForFunction(() => !document.querySelector('#log-pair').hidden);
  const match = () =>
    p.evaluate(() => {
      const sheet = document.querySelector('#diver-cels');
      function equal(canvas, x, y, sx, sy, w, h) {
        const ref = document.createElement('canvas');
        ref.width = w;
        ref.height = h;
        const a = ref.getContext('2d');
        a.drawImage(sheet, sx, sy, w, h, 0, 0, w, h);
        const b = canvas.getContext('2d').getImageData(x, y, w, h).data;
        return a.getImageData(0, 0, w, h).data.every((v, i) => v === b[i]);
      }
      const log = document.querySelector('#log-pair');
      return [
        equal(log, 190, 104, 829, 64, 23, 17),
        equal(log, 383, 161, 820, 410, 25, 14),
        ...pair.map((s, i) => {
          const c = s.material.map.image;
          if (c.width === 256)
            return i ? equal(c, 52, 66, 820, 410, 25, 14) : equal(c, 181, 64, 829, 64, 23, 17);
          return c.width === 128 && equal(c, 10, 4, 128 * s.userData.kick + 10, i ? 776 : 604, 108, 70);
        }),
      ];
    });
  assert.deepEqual(await match(), [true, true, true, true]);
  await p.click('#follow');
  await p.click('#play');
  await p.evaluate(() => {
    const $ = (id) => document.getElementById(id);
    const set = (id, v) => {
      $(id).value = v;
      $(id).dispatchEvent(new Event('input'));
    };
    set('pool', 4870);
    if (!$('water').innerText.includes('Lake')) $('water').click();
    set('progress', 360);
  });
  await p.waitForFunction(() => pair[0].material.map.image.width === 128 && lamps.every(Boolean));
  assert.deepEqual(await match(), [true, true, true, true]);
  await p.snap('deep-team');
  await p.click('#perspective');
  await p.waitForFunction(() => pair[0].material.map.image.width === 256 && !lamps[0]);
  assert.deepEqual(await match(), [true, true, true, true]);
});

test('JB-L1 local month and metric layer values survive changes of preview', async (t) => {
  const p = await open(t, { phone: true, localDate: '2026-07-31T12:00:00Z' });
  await dismiss(p);
  await cleanMap(p);
  await p.waitForSelector('#gauge');
  await p.click('#settings > summary');
  await p.selectOption('#display-units', 'SI');
  await p.click('#settings > summary');
  await p.click('#layers');
  assert.match(await p.innerText('#layer-band'), /8–11 m · 23°C to 21°C/);
  await p.snap('metric-layer');
  await p.selectOption('#season', '1');
  assert.match(await p.innerText('#layer-band'), /15°C/);
  await p.selectOption('#season', '');
  assert.match(await p.textContent('#swim-band'), /8–11 m · 23°C to 21°C/);
});

test('JB-L5 one open tab keeps work when reception drops or Home is tapped', async (t) => {
  for (const url of ['', hash]) {
    const p = await open(t, { url, phone: true, missing: 'webgl' });
    await p.setViewportSize({ width: 320, height: 568 });
    const events = [];
    p.on('download', () => events.push('download'));
    p.on('filechooser', () => events.push('chooser'));
    await dismiss(p);
    assert.equal(
      await p.locator('[download],input[type=file],#saveNotes,#backups,#offline-guide').count(),
      0,
    );
    await menu(p, '#help');
    assert.doesNotMatch(await p.innerText('#modal'), /download|offline|upload/i);
    await p.snap('site-info');
    await p.click('#close');
    await p.context().unrouteAll({ behavior: 'wait' });
    await p.context().setOffline(true);
    assert.ok(
      await p.evaluate(() =>
        fetch('blocked', { cache: 'no-store' }).then(
          () => false,
          () => true,
        ),
      ),
    );
    await switchTo(p, 'plan');
    await p.fill('#duration', '23');
    await p.locator('#reset').scrollIntoViewIfNeeded();
    await p.snap('pro-plan');
    await switchTo(p, 'brief');
    await p.fill('#before', 'Only here');
    await p.locator('#notes').scrollIntoViewIfNeeded();
    await p.snap('private-notes');
    await p.focus('#home');
    await p.keyboard.press('Enter');
    assert.match(await p.innerText('#status'), url ? /original message link/ : /another tab/);
    assert.equal(await p.inputValue('#before'), 'Only here');
    assert.equal(await p.inputValue('#duration'), '23');
    if (url) {
      await p.click('#received');
      assert.match(await p.innerText('#edition-text'), /Bay A/);
      assert.doesNotMatch(await p.innerText('#edition-text'), /Only here/);
    }
    assert.deepEqual(events, []);
  }
});

test('JB-L6 automatic views cover the frame and pavement texture contributes visible pixels', async (t) => {
  const p = await open(t, { phone: true });
  await p.setViewportSize({ width: 390, height: 732 });
  await dismiss(p);
  await p.waitForSelector('#map canvas');
  await p.evaluate(() => {
    THREE.Scene.prototype.onAfterRender = function (renderer, scene, camera) {
      if (renderer.domElement.closest('#map')) window.frame = { renderer, scene, camera };
    };
  });
  await p.setViewportSize({ width: 391, height: 732 });
  await p.waitForFunction(() => !!window.frame?.renderer);
  await p.setViewportSize({ width: 390, height: 732 });
  async function pixels(road = false) {
    return p.evaluate(async (road) => {
      for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
      const { renderer, scene, camera } = window.frame;
      const gl = renderer.getContext();
      const w = gl.drawingBufferWidth,
        h = gl.drawingBufferHeight;
      function render() {
        renderer.render(scene, camera);
        const bytes = new Uint8Array(w * h * 4);
        gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
        return bytes;
      }
      const bg = scene.background;
      const material = road && scene.getObjectByName('North Picnic Road').material;
      const original = material?.map;
      try {
        scene.background = new THREE.Color(0xff00ff);
        const a = render();
        if (road) {
          material.map = null;
          material.needsUpdate = true;
        }
        const b = road && render();
        let exposed = 0,
          changed = 0;
        for (let i = 0; i < a.length; i += 4) {
          if (a[i] > 160 && a[i + 1] < 80 && a[i + 2] > 160) exposed++;
          if (road && Math.abs(b[i] - a[i]) > 4) changed++;
        }
        return { exposed, changed, w, h };
      } finally {
        if (road) {
          material.map = original;
          material.needsUpdate = true;
        }
        scene.background = bg;
        renderer.render(scene, camera);
      }
    }, road);
  }
  async function check(label) {
    const result = await pixels();
    console.log(label, result);
    assert.equal(result.exposed, 0, label);
  }
  assert.ok(await p.isVisible('#own'));
  await check('arrival');
  await p.click('#fold');
  await check('explore');
  await p.locator('#pins button').first().click();
  const road = await pixels(true);
  console.log('pavement', road);
  assert.ok(road.changed > 500);
  await p.click('#overview');
  for (const [width, height] of [
    [320, 568],
    [844, 390],
    [1440, 420],
    [1920, 450],
  ]) {
    await p.setViewportSize({ width, height });
    await p.click('#overview');
    await check('overview ' + width);
    await p.click('#north');
    await check('north ' + width);
  }
  await p.click('#night');
  for (const limit of ['min', 'max']) {
    await p.evaluate((limit) => {
      const input = document.querySelector('#pool');
      input.value = input[limit];
      input.dispatchEvent(new Event('input'));
    }, limit);
    await check('night ' + limit);
  }
});

test('JB-L7 parking and restroom stay above the guide and return to each other', async (t) => {
  const p = await open(t, { phone: true, url: '#place-6' });
  await p.setViewportSize({ width: 390, height: 732 });
  await dismiss(p);
  await p.waitForSelector('#map canvas');
  for (const label of ['Restroom', 'Picnic Road', 'Restroom']) {
    await p.waitForFunction((label) => document.querySelector('#step').textContent === label, label);
    const pin = p.locator('#pins button').filter({ hasText: label });
    await pin.waitFor();
    const pos = await pin.boundingBox();
    assert.ok(pos.y + pos.height + 15 < (await p.locator('aside').boundingBox()).y);
    assert.equal(await p.isVisible('#directions'), label === 'Picnic Road');
    assert.ok(!(await p.isVisible('#jump')));
    await p.snap(label === 'Restroom' ? 'west-bend' : 'parking');
    await p.click('#across-loop');
  }
  await p.click('#overview');
  await p.waitForSelector('#pins button:first-child');
});

test('JB-L7 find the west bend in Guide on a short phone', async (t) => {
  const p = await open(t, { phone: true });
  await p.setViewportSize({ width: 568, height: 320 });
  await dismiss(p);
  await openSection(p, 'places');
  await p.locator('#stops button').filter({ hasText: 'Restroom' }).click();
  await p.waitForSelector('#across-loop');
  await p.snap('short');
  await p.click('#across-loop');
  assert.ok(await p.isVisible('#directions'));
});

test('JB-059 return from a field page and a hidden landmark, then measure with keys', async (t) => {
  const p = await open(t, { phone: true });
  await dismiss(p);
  await p.waitForSelector('body.ready');
  await openSection(p, 'extras');
  await p.click('#spot');
  await p.click('#shelf');
  assert.ok(await p.isVisible('#spot:focus'));
  assert.ok(await p.isVisible('#stops'));
  await p.click('#fold');
  await p.click('#layers');
  await p.click('#map-tab');
  await p.uncheck('#layer-animals');
  await p.click('#close-options');
  await openSection(p, 'places');
  const rock = '#stops [data-place=rocks]';
  await p.click(rock);
  await p.click('#reveal-layer');
  assert.ok(await p.isChecked('#layer-animals'));
  assert.ok(await p.isHidden('#reveal-layer'));
  await p.click('#back');
  assert.ok(await p.isVisible(rock + ':focus'));
  await p.click('#fold');
  await p.click('#overview');
  await p.click('#measure');
  for (const key of ['ArrowLeft', 'Enter', 'ArrowRight', 'Enter']) await p.locator('#measure').press(key);
  assert.match(await p.innerText('#gauge'), /Straight line/);
  // Force an off-grid miss, then move the camera with a real drag.
  const path = '#tape path';
  const before = await p.getAttribute(path, 'd');
  const canvas = p.locator('#map canvas');
  for (const type of ['pointerdown', 'pointerup'])
    await canvas.dispatchEvent(type, { pointerId: 35, isPrimary: true, clientX: -5000, clientY: -5000 });
  assert.match(await p.innerText('#gauge'), /closer to the cove/);
  await p.mouse.move(165, 330);
  await p.mouse.down({ button: 'right' });
  await p.mouse.move(215, 360, { steps: 4 });
  await p.mouse.up({ button: 'right' });
  await p.waitForFunction((old) => document.querySelector('#tape path').getAttribute('d') !== old, before);
  assert.ok(
    await p.evaluate(() => {
      const [a, b] = document.querySelectorAll('#tape circle');
      const path = document.querySelector('#tape path');
      const near = (pt, dot) => Math.hypot(pt.x - dot.cx.baseVal.value, pt.y - dot.cy.baseVal.value) < 0.1;
      return near(path.getPointAtLength(0), a) && near(path.getPointAtLength(path.getTotalLength()), b);
    }),
  );
  await p.click('#restart-measure');
  assert.match(await p.innerText('#gauge'), /Pick two/);
  await p.keyboard.press('Escape');
  assert.ok(await p.isHidden('#measure-cursor'));
  assert.equal(await p.getAttribute('#measure', 'aria-pressed'), 'false');
});
test('JB-060 jump through a night invitation while the scene is late', async (t) => {
  const p = await open(t, {
    phone: true,
    hold: true,
    url: O.encode({
      ...received,
      time: '22:15',
      meet: 'North gate',
      system: 'US',
      profile: { depth: ['45', 'ft'] },
    }),
  });
  await p.setViewportSize({ width: 320, height: 568 });
  await dismiss(p);
  await p.click('[data-tab=dossier]');
  const address = p.url();
  assert.ok(await p.isVisible('#to-gear'));
  assert.match(await p.innerText('#itinerary'), /MEET · JUN 15, 2027 · 10:15 PM MT/i);
  assert.match(await p.getAttribute('.plan-cover img', 'src'), /#moon/);
  assert.match(await p.innerText('#itinerary article:first-of-type'), /North gate/);
  assert.equal(await p.locator('#itinerary article:first-of-type a').count(), 0);
  await p.click('#to-gear');
  const links = p.locator('#itinerary a[href*="google.com/maps"]');
  assert.match(
    decodeURIComponent(await links.first().getAttribute('href')),
    /Diventures Colorado Springs, 4940 Rusina/,
  );
  assert.match(await links.last().getAttribute('href'), /38.2714019%2C-104.758087/);
  assert.equal(await p.getAttribute('#itinerary a[href^="tel:"]', 'href'), 'tel:+17195993483');
  await p.click('#to-dive');
  const jump = await p.locator('#plan-jumps').boundingBox();
  const focus = await p.locator('#itinerary article:focus').boundingBox();
  await p.snap('jump-current');
  assert.ok(jump.y > 0 && focus.y >= jump.y + jump.height - 1 && focus.y < 320);
  const toggle = p.locator('#guest-units');
  await toggle.click();
  assert.match(await p.innerText('#itinerary dl'), /≈ 13.716 m/);
  p.release();
  await p.waitForSelector('body.ready');
  assert.ok(await p.isVisible('#guest-units:focus'));
  assert.match(await p.innerText('#itinerary dl'), /≈ 13.716 m/);
  await toggle.click();
  assert.match(await p.innerText('#itinerary dl'), /45 ft/);
  await p.click('#to-meet');
  assert.equal(p.url(), address);
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await p.snap('guest-night');
});
test('JB-060 missing arrangements stay open and the guest gets only the current codes', async (t) => {
  const leader = { id: 'TEST111', first: 'River', last: 'Lake', email: 'test@example.invalid' };
  const p = await open(t, {
    missing: 'webgl',
    url: O.encode({ ...received, leader, meet: '', profile: {} }),
  });
  await dismiss(p);
  await p.click('[data-tab=dossier]');
  assert.match(await p.innerText('#itinerary'), /meeting point/);
  assert.match(await p.innerText('#itinerary'), /meeting time/);
  assert.ok(await p.isHidden('#itinerary dl'));
  await p.click('#codes');
  await p.click('.code-tabs button:last-child');
  assert.match(await p.innerText('#modal'), /River/);
  await p.evaluate((h) => (location.hash = h), hash);
  await p.waitForFunction(() => document.getElementById('title').textContent === 'Your dive');
  assert.doesNotMatch(await p.innerText('#modal'), /River/);
  assert.equal(await p.locator('#modal .code-tabs').count(), 0);
  await p.click('#close');
  await p.click('[data-tab=dossier]');
  await p.click('#codes');
  assert.ok(await p.isHidden('.code-tabs button:last-child'));
  assert.doesNotMatch(await p.innerText('#modal'), /River/);
});

test('JB-060 a late survey repaints the same landmark without WebGL', async (t) => {
  const p = await open(t, { phone: true, missing: 'vendor/three.min.js', hold: 'src/grid.js' });
  await dismiss(p);
  await p.click('[data-tab=dossier]');
  await p.click('#to-dive');
  assert.ok(await p.isVisible('#sample-label'));
  await p.click('#guest-units');
  const next = '#itinerary .atlas-bar button:last-child';
  await p.click(next);
  assert.ok(await p.isHidden('#itinerary .atlas canvas'));
  const step = await p.innerText('#itinerary .atlas-title');
  assert.match(step, /^2 /);
  p.release();
  await p.waitForSelector('#itinerary .atlas canvas');
  assert.equal(await p.innerText('#itinerary .atlas-title'), step);
  assert.ok(await p.isVisible(next + ':focus'));
  assert.match(await p.innerText('#itinerary dl'), /13.716 m/);
  await p.snap('atlas-restored');
});

test('JB-061 the two proposed bounds move independently and invalid data clears the plot', async (t) => {
  const p = await open(t, { phone: true, missing: 'vendor/three.min.js' });
  await dismiss(p);
  await switchTo(p, 'plan');
  assert.match(await p.innerText('#plan'), /example dive/i);
  assert.ok(await p.isVisible('#plot'));
  const bounds = () =>
    p.locator('#plot-area').evaluate((n) => [n.width.baseVal.value, n.height.baseVal.value]);
  const [x, y] = await bounds();
  assert.ok(Math.abs(x - (286 * 20) / 30) < 0.001 && y === 57);
  const a = await p.locator('#plot').screenshot();
  await p.fill('#depth', '30');
  assert.deepEqual(await bounds(), [x, 38]);
  assert.notDeepEqual(await p.locator('#plot').screenshot(), a);
  await p.fill('#duration', '15');
  assert.deepEqual(await bounds(), [143, 38]);
  await p.selectOption('#blend', 'custom');
  await p.fill('#oxygen', '32');
  await p.selectOption('#units', 'SI');
  assert.equal(await p.inputValue('#depth'), '9.144');
  assert.match(await p.innerText('#limit-depth'), /≈ 9.14 m/);
  await p.selectOption('#units', 'US');
  assert.equal(await p.inputValue('#depth'), '30');
  await p.fill('#turn', '500');
  assert.ok(await p.isHidden('#plot-bounds'));
  await p.fill('#turn', '1400');
  await p.fill('#duration', '');
  assert.ok(await p.isHidden('#plot-bounds'));
  assert.match(await p.innerText('#limit-duration'), /Open/);
  await p.fill('#duration', '25');
  assert.ok(await p.isVisible('#plot-bounds'));
  await p.setViewportSize({ width: 320, height: 568 });
  await p.evaluate(() => (document.documentElement.style.fontSize = '20px'));
  const fits = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  assert.ok(await fits());
  await p.snap('enlarged');
  await p.setViewportSize({ width: 568, height: 320 });
  assert.ok(await fits());
  await p.snap('short');
});
test('JB-062 pressure rate retains its source, unfinished notes survive and reset clears only the draft', async (t) => {
  const p = await open(t, { phone: true, missing: 'vendor/three.min.js' });
  await dismiss(p);
  await switchTo(p, 'brief');
  await p.fill('#before', 'BRIEF-ONLY');
  await switchTo(p, 'plan');
  assert.ok(await p.isVisible('#tank-notes'));
  await p.click('#tank-notes summary');
  const row = p.locator('.tank-row').first();
  const cylinder = row.locator('select').first(),
    basis = row.locator('[data-gear=basis]'),
    rate = row.locator('input').last();
  await cylinder.selectOption('AL80');
  await basis.selectOption('SAC · psi/min');
  await rate.fill('15');
  assert.ok(await basis.isDisabled());
  await cylinder.selectOption('LP85');
  await rate.fill('15 ');
  assert.match(await row.innerText(), /recorded on AL80/);
  await rate.fill('15');
  assert.match(await row.innerText(), /recorded on AL80/);
  await p.selectOption('#units', 'SI');
  assert.equal(await rate.inputValue(), '15');
  assert.equal(await basis.inputValue(), 'SAC · psi/min');
  assert.equal(await p.inputValue('#start'), '206.8427188');
  await p.snap('sac');
  await p.click('[data-part=gas-panel]');
  for (const width of [390, 320]) {
    await p.setViewportSize({ width, height: 700 });
    for (const size of [16, 20]) {
      await p.evaluate((size) => (document.documentElement.style.fontSize = size + 'px'), size);
      const fields = p.locator('#pressures input');
      assert.equal(await fields.count(), 3);
      assert.ok(await fields.evaluateAll((nodes) => nodes.every((n) => n.scrollWidth <= n.clientWidth)));
      await p.snap('bar-' + width + '-' + size);
    }
  }
  await p.evaluate(() => (document.documentElement.style.fontSize = ''));
  await rate.fill('');
  await rate.fill('13');
  assert.match(await row.innerText(), /SAC on LP85/);
  await rate.fill('');
  await basis.selectOption('RMV · L/min');
  await rate.fill('17.');
  await p.click('#add-diver');
  await p.locator('.tank-row').last().locator('input').first().fill('PRIVATE');
  await p.click('[data-tab=dossier]');
  await switchTo(p, 'plan');
  assert.equal(await rate.inputValue(), '17.');
  p.once('dialog', (d) => d.dismiss());
  await p.click('#reset');
  assert.equal(await rate.inputValue(), '17.');
  p.once('dialog', (d) => d.accept());
  await p.click('#reset');
  assert.equal(await p.locator('.tank-row').count(), 1);
  assert.equal(await rate.inputValue(), '');
  assert.equal(await p.inputValue('#before'), 'BRIEF-ONLY');
});
test('JB-063 JB-064 rehearse a different draft, keep its notes private and open that proposal on another phone', async (t) => {
  const p = await open(t, { url: hash, phone: true, missing: 'vendor/three.min.js' });
  await dismiss(p);
  await switchTo(p, 'plan');
  await p.fill('#depth', '41');
  await p.selectOption('#goal', 'Wildlife');
  assert.ok(await p.isVisible('#rehearse-draft'));
  await p.click('#tank-notes summary');
  const name = p.locator('.tank-row input').first();
  await name.fill('PRIVATE-TANK');
  await p.click('#to-outing');
  assert.ok(await p.isVisible('#group-panel:focus'));
  assert.equal(await p.innerText('#active-context'), 'Bay A · ' + received.goal);
  for (const id of ['draft', 'draft', 'group', 'group']) {
    await p.click('#rehearse-' + id);
    const text = await p.innerText('#spoken');
    assert.match(text, id === 'draft' ? /41 ft/ : /14.2 m/);
    assert.doesNotMatch(text, /PRIVATE-TANK/);
    await switchTo(p, 'plan');
  }
  await p.click('#create-link');
  await p.fill('#date', '2027-10-15');
  await p.fill('#time', '20:00');
  await p.check('#include');
  assert.match(await p.innerText('#outgoing-proposal'), /41 ft/);
  await p.fill('#meet', 'Bay C');
  assert.ok(!(await p.isChecked('#include')));
  assert.ok(await p.isHidden('#outgoing-proposal'));
  await p.check('#include');
  await p.click('#close');
  await name.fill('PRIVATE-DIVER');
  await p.click('#create-link');
  assert.ok(await p.isChecked('#include'));
  await p.click('#preview');
  assert.match(await p.innerText('#edition-text'), /Wildlife/);
  await p.click('#copyLink');
  const link = new URL(await p.inputValue('#url')).hash;
  const proposal = O.decode(link);
  assert.deepEqual(proposal.profile.depth, ['41', 'ft']);
  assert.doesNotMatch(JSON.stringify(proposal), /PRIVATE|Guide A|Bay A/);
  await p.click('#close');
  await p.fill('#depth', '31');
  assert.equal(await p.innerText('#active-context'), 'Bay C · Wildlife');
  await p.click('#rehearse-group');
  assert.match(await p.innerText('#spoken'), /41 ft/);
  await switchTo(p, 'plan');
  await p.click('#create-link');
  assert.ok(!(await p.isChecked('#include')));
  await p.click('#close');
  const guest = await open(t, { phone: true, url: link, missing: 'vendor/three.min.js' });
  await dismiss(guest);
  await guest.click('[data-tab=dossier]');
  const plan = await guest.innerText('#itinerary');
  assert.match(plan, /Bay C/);
  assert.match(plan, /Wildlife/);
  assert.match(plan, /41 ft/);
  assert.doesNotMatch(plan, /PRIVATE|31 ft|DIVER|Guide A/);
});
test('JB-061 late geography repaints the selected Pro stop, even without WebGL', async (t) => {
  const p = await open(t, { missing: 'vendor/three.min.js', hold: 'src/grid.js' });
  await dismiss(p);
  await switchTo(p, 'plan');
  await p.click('#preview-places summary');
  const next = '#plan-places .atlas-bar button:last-child';
  await p.click(next);
  assert.ok(await p.isHidden('#plan-places canvas'));
  p.release();
  await p.waitForSelector('#plan-places canvas');
  assert.match(await p.innerText('#plan-places .atlas-title'), /^2 /);
  assert.ok(await p.isVisible(next + ':focus'));
});

test('JB-061 optional artwork and notes can fail without blocking edits or rehearsal', async (t) => {
  const p = await open(t, { phone: true, missing: 'src/planner.js' });
  await dismiss(p);
  await switchTo(p, 'plan');
  for (const id of ['limit-plot', 'tank-notes', 'to-outing']) assert.ok(await p.locator('#' + id).isHidden());
  await p.fill('#depth', '33');
  await p.click('[data-part=review-panel]');
  assert.ok(await p.isVisible('#review-panel:focus'));
  await p.click('#rehearse-draft');
  assert.match(await p.innerText('#spoken'), /33 ft/);
});

test('JB-067 pause with the pair, stay at fifteen and continue the same swim', async (t) => {
  const p = await open(t, { phone: true });
  p.setDefaultTimeout(60000);
  await p.setViewportSize({ width: 320, height: 568 });
  await dismiss(p);
  await cleanMap(p);
  await p.waitForSelector('#gauge');
  await p.click('#follow');
  await p.click('#profile-toggle summary');
  await p.locator('#progress').evaluate((n) => {
    n.value = '890';
    n.dispatchEvent(new Event('input'));
  });
  assert.ok(await p.isHidden('#hold-strip'));
  await p.click('#play');
  await p.waitForSelector('#hold-strip');
  await p.waitForFunction(() => document.querySelector('#gauge').textContent.includes('15 ft'));
  await p.click('#play');
  assert.equal(await p.inputValue('#progress'), '900');
  await p.click('#seek-stop');
  await p.waitForFunction(() => document.querySelector('#gauge').textContent.includes('15 ft'));
  assert.match(await p.innerText('#hold-time'), /3:00 left · 30×/);
  await p.click('#profile-toggle summary');
  const before = await p.inputValue('#progress');
  await p.snap('hold');
  await p.click('#play');
  await p.waitForFunction(() => document.querySelector('#hold-time').textContent.startsWith('2:'));
  await p.click('#play');
  const paused = await p.innerText('#hold-time');
  await p.waitForTimeout(400);
  assert.equal(await p.innerText('#hold-time'), paused);
  assert.equal(await p.inputValue('#progress'), before);
  await p.click('#play');
  await p.waitForSelector('#hold-strip', { state: 'hidden', timeout: 60000 });
  await p.waitForFunction(
    (start) => Number(document.querySelector('#progress').value) > Number(start),
    before,
  );
  await p.click('#profile-toggle summary');
  await p.click('#seek-stop');
  await p.click('#seekmarks button:first-child');
  assert.ok(await p.isHidden('#hold-strip'));
  await p.click('#perspective');
  await p.click('#adventure-tab');
  await p.waitForSelector('#vista canvas');
  await p.evaluate(() => {
    for (let i = 0; i < 31; i++) document.querySelector('#advance').click();
  });
  await checkPhase(p, 31);
  assert.match(await p.innerText('#view-depth'), /15 ft/);
  assert.match(await p.innerText('#advance'), /3 minutes later/);
  await p.snap('story-stop');
  await p.click('#advance');
  assert.match(await p.innerText('#speech'), /All good back there/);
  await p.click('#prev-beat');
  await checkPhase(p, 31);
});

test('JB-065 JB-066 pause in a thought, return to the right group and keep the exact map stop', async (t) => {
  const p = await open(t, { phone: true, missing: 'vendor/three.min.js', url: hash });
  await p.setViewportSize({ width: 320, height: 568 });
  await dismiss(p);
  await switchTo(p, 'brief');
  await p.fill('#before', 'SECRET');
  await p.click('#present');
  await p.snap('welcome-card');
  await p.click('#cue-more');
  assert.equal(await p.innerText('#cue-heading'), 'Welcome');
  assert.ok(await p.locator('#cards article').evaluate((n) => n.scrollTop > 0));
  await p.click('#cue-next');
  const article = p.locator('#cards article');
  await p.click('#cue-map button:last-child');
  const stop = await p.innerText('#cue-map .atlas-title');
  await p.click('#show-group');
  assert.equal(await p.innerText('#cue-map .atlas-title'), stop);
  assert.doesNotMatch(await p.innerText('#cards'), /SECRET|Private|SAY|THINK|14\.2|Guide A/);
  assert.match(await p.innerText('#cue-lines'), /wreck area.*upside-down truck/);
  await p.snap('handoff');
  await p.keyboard.press('Escape');
  assert.equal(await p.innerText('#cue-heading'), 'Group view closed');
  assert.equal(await p.textContent('#cue-map'), '');
  await p.click('#return-private');
  assert.equal(await p.innerText('#cue-map .atlas-title'), stop);
  await p.click('#size-cards');
  await p.click('#cue-next');
  await article.evaluate((n) => (n.scrollTop = 128));
  const y = await article.evaluate((n) => n.scrollTop);
  assert.ok(y > 80);
  await p.click('#end-cards');
  await p.click('#return-private');
  assert.match(await p.innerText('#resume-cards'), /Conditions today/);
  await p.snap('paused');
  await p.click('#resume-cards');
  assert.equal(await p.innerText('#cue-heading'), 'Conditions today');
  assert.equal(await article.evaluate((n) => n.scrollTop), y);
  await p.locator('#cue-lines .script-say').evaluate((n) => n.scrollIntoView({ block: 'start' }));
  await p.click('#end-cards');
  await p.click('#return-private');
  await p.setViewportSize({ width: 568, height: 320 });
  await p.click('#resume-cards');
  const top = await article.boundingBox(),
    read = await p.locator('#cue-lines .script-say').boundingBox();
  assert.ok(Math.abs(top.y - read.y) < 3, JSON.stringify({ top, read }));
  await p.snap('resumed');
  await p.click('#cue-next');
  await p.snap('limits-landscape');
  assert.ok(await p.isVisible('#cue-more.primary'));
  for (let n = 0; n < 8 && (await p.isVisible('#cue-more')); n++) await p.click('#cue-more');
  assert.ok(await p.isVisible('#cue-next.primary'));
  assert.equal(await p.innerText('#cue-heading'), 'Our limits');
  assert.match(await p.innerText('#cue-lines .script-plan'), /14\.2 m/);
  await p.snap('numbers');
  await onScreen(p, '#cue-next');
  await p.click('#end-cards');
  await p.click('#return-private');
  await p.selectOption('#sweep', 'With a sweep');
  assert.ok(await p.isHidden('#resume-cards'));
  await p.click('#present');
  await p.click('#cue-next');
  await p.click('#show-group');
  await p.evaluate((h) => (location.hash = h), O.encode({ ...received, meet: 'South' }));
  await p.waitForSelector('#return-private');
  await p.evaluate((h) => (location.hash = h), O.encode({ ...received, meet: 'North' }));
  await p.waitForFunction(() => !location.hash);
  assert.equal(await p.innerText('#cue-heading'), 'New link received');
  await p.click('#return-private');
  await p.waitForSelector('#edition-text');
  assert.match(await p.innerText('#edition-text'), /North/);
  await p.click('#close');
  await switchTo(p, 'brief');
  assert.ok(await p.isHidden('#resume-cards'));
});
test('JB-065 scenario changes and private edits retire the previous place', async (t) => {
  const p = await open(t, { phone: true, missing: 'webgl' });
  await dismiss(p);
  await switchTo(p, 'brief');
  for (const scenario of ['Changed', 'Ended early', 'Returned', 'Canceled', 'Preparing']) {
    await p.selectOption('#outcome', scenario);
    assert.ok(await p.isHidden('#resume-cards'));
    await p.click('#present');
    assert.ok(await p.isVisible('#cue-lines .script-say'));
    await p.click('#cue-next');
    assert.ok((await p.innerText('#cue-lines')).length > 10);
    await p.keyboard.press('Escape');
    await p.click('#return-private');
    assert.ok(await p.isVisible('#resume-cards'));
  }
  await switchTo(p, 'plan');
  await p.fill('#depth', '39');
  await p.click('#rehearse-draft');
  assert.ok(await p.isHidden('#resume-cards'));
});

test('JB-065 the full script survives a missing presenter and identifies the undecided sweep', async (t) => {
  const p = await open(t, { phone: true, missing: 'src/presenter.js' });
  await dismiss(p);
  await switchTo(p, 'brief');
  assert.ok(await p.isHidden('#present'));
  assert.match(await p.innerText('#spoken'), /Decide whether to assign a sweep/);
  await p.selectOption('#sweep', 'No sweep');
  assert.doesNotMatch(await p.innerText('#spoken'), /Decide whether to assign a sweep/);
  assert.match(await p.innerText('#spoken'), /Identify the last pair/);
});

test('JB-068 JB-069 fixed examples change together without changing a proposal', async (t) => {
  const p = await open(t, { phone: true, missing: 'vendor/three.min.js' });
  await dismiss(p);
  const dirty = () =>
    p.evaluate(() => !window.dispatchEvent(new Event('beforeunload', { cancelable: true })));
  const snapshot = () =>
    p.evaluate(() =>
      JSON.stringify([
        location.href,
        localStorage,
        sessionStorage,
        document.querySelector('#draft-origin').textContent,
        ...Array.from(document.querySelectorAll('#plan input,#composer input,#brief textarea'), (n) => [
          n.value,
          n.checked,
        ]),
      ]),
    );
  const original = await snapshot();
  assert.equal(await dirty(), false);
  await menu(p, '#gas-examples');
  await p.snap('compare');
  const box = p.locator('.gas-results');
  const originalText = await box.innerText();
  assert.match(originalText, /32.31 ft³/);
  const legs = p.locator('.gas-example summary').first();
  await legs.click();
  assert.match(await p.innerText('.gas-example details'), /45 ft · Air · 0.85 bar at the surface/);
  assert.match(await p.innerText('.gas-example details'), /32.31 ft³ in 25.44 min/);
  assert.equal(await box.innerText(), originalText);
  await legs.click();
  for (const units of ['SI', 'US']) {
    await p.selectOption('#example-units', units);
    for (const [feet, station, litres, air, nitrox, large, small] of [
      ['45', '0.85', 915.042086, '0.455', '0.693', 122.736134, 107.283361],
      ['45', '1.01325', 988.815329, '0.489', '0.745', 116.506906, 99.808287],
      ['60', '0.85', 1109.272885, '0.548', '0.835', 106.335771, 87.602925],
      ['60', '1.01325', 1185.403308, '0.582', '0.886', 99.907508, 79.88901],
    ]) {
      await p.selectOption('#example-depth', feet);
      await p.selectOption('#example-surface', station);
      for (const [mix, ata] of [
        ['21', air],
        ['32', nitrox],
      ]) {
        await p.selectOption('#example-mix', mix);
        const text = await box.innerText();
        assert.ok(text.includes('PO₂ ' + ata + ' ATA'));
        assert.ok(
          text.includes(
            units === 'US' ? (litres / 28.316846592).toFixed(2) + ' ft³' : litres.toFixed(1) + ' L',
          ),
        );
        const finish = await box.locator('.gas-pair strong').allTextContents();
        assert.deepEqual(
          finish,
          [large, small].map((v) =>
            units === 'US' ? Math.round(v * 14.503773773) + ' psi' : v.toFixed(1) + ' bar',
          ),
        );
      }
    }
  }
  await p.selectOption('#example-units', 'SI');
  await p.locator('.gas-example summary').first().click();
  await p.locator('.gas-leg').last().scrollIntoViewIfNeeded();
  await p.snap('breakdown');
  assert.match(await p.innerText('.gas-example details'), /18.288 m · EAN32 · 1.01325 bar at the surface/);
  assert.match(await p.innerText('.gas-example details'), /1185.4 L in 26.25 min/);
  assert.match(await p.innerText('.gas-example'), /Stop at 4.572 m · 3 min/);
  await p.setViewportSize({ width: 320, height: 568 });
  await p.evaluate(() => (document.documentElement.style.fontSize = '21px'));
  await p.evaluate(() => (document.querySelector('#modal').scrollTop = 0));
  assert.ok(await p.locator('#modal').evaluate((n) => n.scrollWidth <= n.clientWidth + 1));
  assert.ok(await p.locator('#example-depth').evaluate((n) => n.clientWidth >= 8.6 * 21));
  await p.locator('#example-depth').scrollIntoViewIfNeeded();
  await p.snap('narrow');
  await p.locator('.gas-example details').last().locator('summary').click();
  await p.locator('.gas-example details').last().locator('p').last().scrollIntoViewIfNeeded();
  await p.snap('assumptions');
  await p.click('#close');
  assert.equal(await dirty(), false);
  assert.equal(await snapshot(), original);
  await switchTo(p, 'plan');
  await p.fill('#depth', '48');
  await p.click('#create-link');
  await p.check('#include');
  await p.click('#close');
  const edited = await snapshot();
  await menu(p, '#gas-examples');
  assert.equal(await box.innerText(), originalText);
  await p.selectOption('#example-units', 'SI');
  await p.keyboard.press('Escape');
  assert.equal(await snapshot(), edited);
  assert.ok(await p.isChecked('#include'));
});

test('JB-070 phone recovers a blocked unit switch at the actual field', async (t) => {
  const p = await open(t, { phone: true, missing: 'vendor/three.min.js' });
  await dismiss(p);
  await switchTo(p, 'plan');
  await p.setViewportSize({ width: 320, height: 568 });
  for (const [field, value, correct] of [
    ['depth', '-1', '45'],
    ['reserve', '4000', '500'],
  ]) {
    await p.fill('#' + field, value);
    await p.locator('#units').focus();
    await p.keyboard.press('End');
    await p.waitForFunction((id) => document.activeElement.id === id, field);
    assert.equal(await p.inputValue('#units'), 'US');
    assert.equal(await p.getAttribute('#' + field, 'aria-invalid'), 'true');
    assert.equal(await p.getAttribute('#' + field, 'aria-describedby'), field + '-error');
    const rect = await p.locator('#' + field + '-error').boundingBox();
    assert.ok(rect.y >= 0 && rect.y + rect.height <= 568);
    await p.snap('fix-' + field);
    await p.fill('#' + field, correct);
    assert.equal(await p.getAttribute('#' + field, 'aria-invalid'), null);
  }
  await p.selectOption('#units', 'SI');
  assert.equal(await p.inputValue('#depth'), '13.716');
});

for (const missing of ['src/comparison.js', 'src/gas.js'])
  test('JB-069 optional ' + missing + ' failure leaves editing available', async (t) => {
    const p = await open(t, { missing, phone: true });
    await dismiss(p);
    assert.ok(await p.locator('#gas-examples').evaluate((n) => n.hidden));
    await switchTo(p, 'plan');
    await p.fill('#depth', '42');
    assert.match(await p.innerText('#limit-depth'), /42 ft/);
  });

test('JB-071 JB-072 seek, play and preserve private work with graphics missing', async (t) => {
  const p = await open(t, { phone: true, missing: 'vendor/three.min.js' });
  await dismiss(p);
  await switchTo(p, 'plan');
  await p.fill('#depth', '47');
  await p.click('#create-link');
  await p.check('#include');
  await p.click('#close');
  const snapshot = () =>
    p.evaluate(() =>
      JSON.stringify([
        location.href,
        localStorage,
        sessionStorage,
        ...Array.from(document.querySelectorAll('#plan input,#composer input,#brief textarea'), (n) => [
          n.value,
          n.checked,
        ]),
      ]),
    );
  const before = await snapshot();
  await menu(p, '#dive-replay');
  await p.selectOption('#replay-route', 'wall');
  assert.match(await p.textContent('.replay details'), /18 L\/min .about 0.636 ft³\/min/);
  const board = p.locator('.replay-board'),
    slider = p.locator('#replay-time');
  const at = async (i) => p.selectOption('#replay-stage', String(i));
  const seek = async (min) =>
    slider.evaluate((n, v) => {
      n.value = v;
      n.dispatchEvent(new Event('input', { bubbles: true }));
    }, min);
  await p.snap('begin');
  await seek(0.5);
  assert.match(await board.innerText(), /15 ft/);
  await at(1);
  const first = await board.locator('.gas-pair strong').allTextContents();
  await at(5);
  assert.match(await board.innerText(), /30 ft/);
  assert.notDeepEqual(await board.locator('.gas-pair strong').allTextContents(), first);
  assert.match(await board.innerText(), /Thermocline · 72°F/);
  await p.snap('wall');
  await at(7);
  const stop = await board.innerText();
  assert.match(stop, /19:00/);
  assert.match(stop, /Safety stop/);
  assert.match(stop, /15 ft/);
  assert.match(stop, /3:00 left at the stop/);
  assert.deepEqual(await board.locator('.gas-pair strong').allTextContents(), ['2120 psi', '1964 psi']);
  await seek(20.5);
  assert.match(await board.innerText(), /1:30 left at the stop/);
  await at(7);
  await p.snap('stop');
  await p.click('#replay-play');
  await p.waitForFunction(() => +document.getElementById('replay-time').value > 19.15);
  await p.click('#replay-play');
  const paused = await slider.inputValue();
  await p.setViewportSize({ width: 740, height: 360 });
  await p.selectOption('#replay-units', 'SI');
  await p.selectOption('#replay-mix', '32');
  await p.selectOption('#replay-season', '10');
  assert.equal(await slider.inputValue(), paused);
  assert.match(await board.innerText(), /16°C/);
  await p.selectOption('#replay-mix', '21');
  await p.selectOption('#replay-season', '6');
  await p.selectOption('#replay-units', 'US');
  await at(7);
  assert.equal(await board.innerText(), stop);
  await at(8);
  assert.match(await board.innerText(), /22:00/);
  assert.match(await board.innerText(), /PO₂ 0.269 ATA/);
  assert.ok(await p.isHidden('.replay-stop'));
  await slider.press('Home');
  assert.equal(await slider.inputValue(), '0');
  await slider.press('ArrowRight');
  assert.ok(+(await slider.inputValue()) > 0);
  await at(8);
  assert.match(await board.innerText(), /15 ft/);
  await p.setViewportSize({ width: 320, height: 568 });
  await p.evaluate(() => (document.documentElement.style.fontSize = '20px'));
  await p.selectOption('#replay-units', 'SI');
  await at(9);
  assert.deepEqual(await board.locator('.gas-pair strong').allTextContents(), ['138.7 bar', '126.5 bar']);
  await board.scrollIntoViewIfNeeded();
  await p.snap('narrow');
  assert.ok(await p.locator('#modal').evaluate((n) => n.scrollWidth <= n.clientWidth + 1));
  await p.selectOption('#replay-route', '60');
  await p.selectOption('#replay-station', '1.01325');
  await p.selectOption('#replay-mix', '32');
  await at(5);
  assert.deepEqual(await board.locator('.gas-pair strong').allTextContents(), ['99.9 bar', '79.9 bar']);
  await p.click('#replay-play');
  await p.keyboard.press('Escape');
  await menu(p, '#dive-replay');
  assert.equal(await slider.inputValue(), '0');
  await p.click('#close');
  assert.equal(await snapshot(), before);
});

test('JB-072 late invitation retires the active replay and its clock', async (t) => {
  const p = await open(t, { phone: true, missing: 'vendor/three.min.js' });
  await dismiss(p);
  await menu(p, '#dive-replay');
  await p.click('#replay-play');
  await p.waitForFunction(() => +document.getElementById('replay-time').value > 0);
  await p.evaluate((h) => {
    window.oldTime = document.querySelector('#replay-time');
    location.hash = h;
  }, hash);
  await p.waitForFunction(() => !window.oldTime.isConnected);
  const retired = await p.evaluate(() => window.oldTime.value);
  await p.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
  );
  assert.equal(await p.evaluate(() => window.oldTime.value), retired);
  assert.equal(await p.locator('.replay').count(), 0);
  assert.match(await p.innerText('#edition-text'), /Bay A/);
});
for (const missing of ['src/profile.js', 'src/replay.js'])
  test('JB-072 missing ' + missing + ' preserves the original comparison', async (t) => {
    const p = await open(t, { phone: true, missing });
    await dismiss(p);
    assert.ok(await p.locator('#dive-replay').evaluate((n) => n.hidden));
    await menu(p, '#gas-examples');
    assert.match(await p.innerText('.gas-results'), /32.31 ft³/);
  });

test('JB-071 replay crosses the entire hold despite sparse frames and stays at the surface', async (t) => {
  const p = await open(t, { phone: true, missing: 'vendor/three.min.js' });
  await dismiss(p);
  await menu(p, '#dive-replay');
  await p.selectOption('#replay-route', 'wall');
  // Advance the replay through discrete frames without advancing the dive in real time.
  await p.evaluate(() => {
    const callbacks = new Map();
    let id = 0;
    window.requestAnimationFrame = (cb) => {
      callbacks.set(++id, cb);
      return id;
    };
    window.cancelAnimationFrame = (key) => callbacks.delete(key);
    const start = performance.now();
    performance.now = () => start;
    window.advanceReplay = (elapsed) => {
      const batch = Array.from(callbacks.values());
      callbacks.clear();
      batch.forEach((cb) => cb(start + elapsed));
    };
    document.querySelector('#replay-play').click();
  });
  const sample = async (ms) =>
    p.evaluate((ms) => {
      window.advanceReplay(ms);
      return document.querySelector('.replay-board').innerText;
    }, ms);
  assert.match(await sample(38000), /3:00 left at the stop/);
  const midway = await sample(41000);
  assert.match(midway, /1:30 left at the stop/);
  const last = await sample(43992);
  assert.match(last, /21:59/);
  assert.match(last, /0:01 left/);
  assert.match(await sample(44000), /Final ascent/);
  const end = await sample(50000);
  assert.match(end, /Surface/);
  assert.match(end, /2012 psi/);
  assert.equal(await sample(150000), end);
  assert.match(await p.textContent('#replay-play'), /Play again/);
});

test('JB-072 an interrupted replay pauses and does not advance in the background', async (t) => {
  const p = await open(t, { phone: true, missing: 'vendor/three.min.js' });
  await dismiss(p);
  await menu(p, '#dive-replay');
  await p.click('#replay-play');
  await p.waitForFunction(() => +document.querySelector('#replay-time').value > 0);
  const paused = await p.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
    delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
    return document.querySelector('#replay-time').value;
  });
  await p.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
  );
  assert.equal(await p.inputValue('#replay-time'), paused);
  assert.match(await p.innerText('#replay-play'), /Play ·/);
});

async function privateTeam(t, missing = 'vendor/three.min.js') {
  const p = await open(t, { phone: true, missing });
  await dismiss(p);
  await switchTo(p, 'plan');
  await p.click('#tank-notes summary');
  return p;
}
function gear(p, i = 0) {
  const row = p.locator('.tank-row').nth(i);
  return (k) => row.locator('[data-gear="' + k + '"]');
}
async function equip(p, i = 0) {
  const g = gear(p, i);
  await p.locator('.tank-row').nth(i).locator('input').first().fill('River 918');
  await g('kind').selectOption('AL80');
  await g('unit').selectOption('psi');
  await g('start').fill('3000');
  await g('basis').selectOption('SAC · psi/min');
  await g('amount').fill('15');
}
test('JB-075 JB-076 two namesakes, own units, edited start, reversible replay and privacy', async (t) => {
  const p = await privateTeam(t);
  await p.click('#create-link');
  await p.check('#include');
  await p.click('#close');
  const state = () =>
    p.evaluate(() =>
      JSON.stringify([
        location.href,
        localStorage,
        sessionStorage,
        document.querySelector('#include').checked,
      ]),
    );
  const before = await state();
  const a = gear(p),
    b = gear(p, 1);
  await equip(p);
  await p.click('#team-replay');
  assert.equal(await a('reference').getAttribute('aria-invalid'), 'true');
  await a('reference').selectOption('1.01325');
  await p.click('#add-diver');
  await p.click('#team-replay');
  assert.equal(await b('kind').getAttribute('aria-invalid'), 'true');
  await p.locator('.tank-row').nth(1).locator('input').first().fill('River 918');
  await b('kind').selectOption('Other');
  await b('label').fill('Steel');
  await b('water').fill('12');
  await b('unit').selectOption('bar');
  await b('start').fill('40');
  await b('amount').fill('18');
  await p.click('#team-replay');
  await p.selectOption('#replay-route', 'wall');
  const pressures = () => p.locator('.gas-pair strong').allTextContents();
  assert.deepEqual(await pressures(), ['3000 psi', '580 psi']);
  await p.selectOption('#replay-stage', '9');
  assert.deepEqual(await pressures(), ['2395 psi', 'Empty']);
  assert.match(await p.innerText('.shortfall'), /16.7 ft³ used · 8.9 ft³ short/);
  assert.deepEqual(await p.locator('.team-title').allTextContents(), [
    'Diver 1 · River 918',
    'Diver 2 · River 918',
  ]);
  await p.snap('team');
  await p.selectOption('#replay-units', 'SI');
  await p.selectOption('#replay-stage', '7');
  await p.snap('metric');
  await p.setViewportSize({ width: 320, height: 568 });
  await p.selectOption('#replay-stage', '9');
  assert.equal(
    await p.evaluate(() => {
      const m = document.querySelector('dialog[open]');
      return m.scrollWidth <= m.clientWidth + 1;
    }),
    true,
  );
  await p.snap('small');
  await p.click('#close');
  assert.equal(await p.locator('.replay').count(), 0);
  assert.equal(await state(), before);
  await b('start').fill('200');
  await p.click('#team-replay');
  await p.selectOption('#replay-route', 'wall');
  await p.selectOption('#replay-stage', '9');
  assert.deepEqual(await pressures(), ['2395 psi', '2012 psi']);
  await p.click('#replay-play');
  await p.evaluate((h) => {
    location.hash = h;
  }, hash);
  await p.waitForSelector('#edition-text');
  assert.equal(await p.locator('.replay').count(), 0);
  assert.doesNotMatch(await p.innerText('body'), /River 918/);
  assert.match(await p.innerText('#edition-text'), /Bay A/);
});
test('JB-075 guard changes of cylinder, volume and rate source. Keep the original label', async (t) => {
  const p = await privateTeam(t);
  const a = gear(p);
  await equip(p);
  await a('reference').selectOption('0.85');
  for (const key of ['unit', 'reference', 'basis']) assert.ok(await a(key).isDisabled());
  await a('kind').selectOption('HP100');
  await p.click('#team-replay');
  assert.equal(await a('amount').getAttribute('aria-invalid'), 'true');
  await a('kind').selectOption('AL80');
  await p.click('#team-replay');
  await p.selectOption('#replay-route', 'wall');
  await p.selectOption('#replay-stage', '9');
  assert.equal(await p.innerText('.gas-pair strong'), '2279 psi');
  await p.click('#close');
  await a('amount').fill('');
  await a('kind').selectOption('Other');
  await a('label').fill('AL80');
  await a('water').fill('12');
  await a('amount').fill('15');
  await a('water').fill('10');
  await p.click('#team-replay');
  assert.equal(await a('amount').getAttribute('aria-invalid'), 'true');
  await a('amount').fill('');
  await a('basis').selectOption('RMV · L/min');
  await a('amount').fill('18');
  await p.click('#add-diver');
  await equip(p, 1);
  await gear(p, 1)('reference').selectOption('1.01325');
  p.on('dialog', (d) => d.accept());
  await p.locator('.tank-row button').first().click();
  await p.click('#team-replay');
  assert.match(await p.innerText('.team-title'), /Diver 2/);
});
test('JB-077 optional team module missing keeps existing private notes and example replay', async (t) => {
  const p = await privateTeam(t, 'src/team.js');
  assert.ok(await p.isHidden('#team-actions'));
  await gear(p)('amount').fill('22');
  await menu(p, '#dive-replay');
  assert.equal(await p.locator('.gas-pair strong').count(), 2);
  await p.click('#close');
  assert.equal(await gear(p)('amount').inputValue(), '22');
});
test('JB-077 private replay stays out of outgoing proposals and clears on Escape', async (t) => {
  const p = await privateTeam(t);
  await equip(p);
  const a = gear(p);
  await a('reference').selectOption('1.01325');
  await a('start').fill('2137');
  await p.click('#team-replay');
  await p.selectOption('#replay-route', '60');
  await p.selectOption('#replay-stage', '5');
  await p.keyboard.press('Escape');
  await p.waitForSelector('.replay', { state: 'detached' });
  await p.click('#create-link');
  await p.fill('#date', '2027-10-15');
  await p.fill('#meet', 'Lake');
  await p.check('#include');
  await p.click('#preview');
  await p.click('#copyLink');
  const guest = O.decode(new URL(await p.inputValue('#url')).hash);
  assert.equal(guest.meet, 'Lake');
  assert.ok(guest.profile);
  assert.doesNotMatch(JSON.stringify(guest), /River 918|2137|1\.01325|AL80|psi\/min/);
  await p.click('#close');
  assert.equal(await a('start').inputValue(), '2137');
});
test('JB-076 all twelve rows or none with landscape and keyboard access', async (t) => {
  const p = await privateTeam(t);
  await p.setViewportSize({ width: 720, height: 360 });
  for (let i = 0; i < 13; i++) {
    if (i) await p.click('#add-diver');
    await equip(p, i);
    await gear(p, i)('reference').selectOption('1.01325');
  }
  await p.click('#team-replay');
  assert.match(await p.innerText('#team-issue'), /12 divers/);
  assert.equal(await p.locator('.replay').count(), 0);
  p.on('dialog', (d) => d.accept());
  await p.locator('.tank-row button').last().click();
  await p.click('#team-replay');
  assert.equal(await p.locator('.team-title').count(), 12);
  const scroller = p.locator('.team-scroll');
  await scroller.focus();
  await scroller.press('End');
  await p.waitForFunction(() => document.querySelector('.team-scroll').scrollTop > 0);
  await p.selectOption('#replay-route', '45');
  await p.selectOption('#replay-stage', '5');
  assert.equal(await p.locator('.gas-pair strong').count(), 12);
});

test('JB-078 JB-079 cove position and both gauges run from one surface-to-surface clock', async (t) => {
  const p = await open(t, { phone: true });
  await dismiss(p);
  await menu(p, '#dive-replay');
  assert.equal(await p.inputValue('#replay-route'), 'cove');
  const board = p.locator('.replay-board');
  const at = async (i) => p.selectOption('#replay-stage', String(i));
  const xy = () => p.locator('#replay-marker').evaluate((n) => ['cx', 'cy'].map((k) => +n.getAttribute(k)));
  const seek = (min) =>
    p.locator('#replay-time').evaluate((n, v) => {
      n.value = v;
      n.dispatchEvent(new Event('input'));
    }, min);
  const gauges = () => p.locator('.gas-pair strong').allTextContents();
  assert.match(await board.innerText(), /0:00 \/ 30:00/);
  await p.waitForSelector('.replay-map canvas[data-ready=true]', { state: 'attached', timeout: 4000 });
  await at(2);
  assert.deepEqual(await xy(), [-110, 29]);
  await p.snap('outbound');
  const outbound = await gauges();
  await at(4);
  assert.deepEqual(await xy(), [-2.5, 57]);
  await seek(12.5);
  const mid = await xy();
  assert.ok(Math.abs(mid[0] + 2.5) < 0.01 && Math.abs(mid[1] - 18) < 0.01);
  assert.match(await board.innerText(), /25 ft/);
  await p.snap('circuit');
  await at(7);
  assert.deepEqual(await xy(), [-110, 29]);
  assert.notDeepEqual(await gauges(), outbound);
  await at(8);
  const hold = await xy(),
    prior = await gauges();
  assert.match(await board.innerText(), /25:00 \/ 30:00/);
  assert.match(await board.innerText(), /15 ft/);
  await p.snap('stop');
  await seek(26.5);
  assert.deepEqual(await xy(), hold);
  assert.notDeepEqual(await gauges(), prior);
  assert.match(await board.innerText(), /1:30 left/);
  await p.selectOption('#replay-units', 'SI');
  assert.match(await board.innerText(), /4.57 m/);
  await at(9);
  assert.deepEqual(await xy(), hold);
  assert.ok(await p.isHidden('.replay-stop'));
  await at(11);
  assert.deepEqual(await gauges(), ['130.6 bar', '116.7 bar']);
  assert.match(await board.innerText(), /30:00 \/ 30:00/);
  await p.selectOption('#replay-runtime', '20');
  assert.equal(await p.inputValue('#replay-time'), '0');
  await at(11);
  assert.match(await board.innerText(), /20:00 \/ 20:00/);
  await p.selectOption('#replay-runtime', '45');
  await at(11);
  assert.match(await board.innerText(), /45:00 \/ 45:00/);
  await at(2);
  assert.match(await p.getAttribute('#replay-time', 'aria-valuetext'), /Toward the wall/);
  await p.setViewportSize({ width: 320, height: 568 });
  await p.evaluate(() => (document.documentElement.style.fontSize = '20px'));
  await p.locator('#replay-time').press('End');
  await board.evaluate((n) => n.scrollIntoView({ block: 'start' }));
  assert.match(await p.innerText('.replay-summary'), /Surface.*45:00/);
  await p.snap('narrow-cove');
  assert.ok(await p.locator('#modal').evaluate((n) => n.scrollWidth <= n.clientWidth + 1));
});
test('JB-080 only team replay can take draft time and only by request', async (t) => {
  const p = await privateTeam(t);
  await equip(p);
  await gear(p)('reference').selectOption('1.01325');
  await p.fill('#depth', '17');
  for (const value of ['', '19.99', '45.01', '30.001', '23.5']) {
    await p.fill('#duration', value);
    await p.click('#team-replay');
    assert.equal(await p.inputValue('#replay-runtime'), '30');
    if (value === '23.5') {
      assert.match(await p.innerText('#replay-timing'), /23.5 min/);
      await p.snap('choice');
      await p.selectOption('#replay-runtime', 'draft');
      await p.selectOption('#replay-stage', '4');
      await p.snap('draft-time');
      assert.match(await p.innerText('.replay-board'), /23:30/);
      assert.match(await p.innerText('.replay-board'), /44 ft/);
      await p.selectOption('#replay-stage', '11');
      assert.match(await p.innerText('.replay-board'), /23:30 \/ 23:30/);
      await p.selectOption('#replay-route', 'wall');
      assert.ok(await p.isHidden('#replay-runtime'));
      await p.selectOption('#replay-route', 'cove');
      assert.equal(await p.inputValue('#replay-runtime'), 'draft');
      await p.selectOption('#replay-runtime', '40');
    } else {
      assert.match(await p.innerText('#replay-timing'), /20–45/);
      assert.equal(await p.locator('#replay-runtime option[value=draft]').count(), 0);
    }
    await p.click('#close');
    assert.equal(await p.inputValue('#duration'), value);
    assert.equal(await p.inputValue('#depth'), '17');
  }
  await menu(p, '#dive-replay');
  assert.equal(await p.locator('#replay-runtime option[value=draft]').count(), 0);
});
test('JB-079 missing cove adapter keeps all original examples', async (t) => {
  const p = await open(t, { phone: true, missing: 'src/cove.js' });
  await dismiss(p);
  await menu(p, '#dive-replay');
  assert.equal(await p.inputValue('#replay-route'), 'wall');
  assert.ok(await p.isHidden('.replay-map'));
  await p.selectOption('#replay-stage', '9');
  assert.match(await p.innerText('.replay-board'), /23:00 \/ 23:00/);
});
test('JB-079 late relief preserves running position and cove playback moves the visible marker', async (t) => {
  const p = await open(t, { phone: true, hold: 'src/grid.js' });
  await dismiss(p);
  await menu(p, '#dive-replay');
  await p.selectOption('#replay-stage', '4');
  const marker = p.locator('#replay-marker');
  assert.equal(await p.locator('.replay-map [data-ready]').count(), 0);
  const start = await marker.getAttribute('cx');
  await p.snap('route-only');
  p.release();
  await p.waitForSelector('.replay-map [data-ready=true]');
  assert.equal(await marker.getAttribute('cx'), start);
  assert.equal(await p.inputValue('#replay-time'), '10');
  await p.click('#replay-play');
  await p.waitForFunction(() => +document.getElementById('replay-time').value > 10.2);
  await p.click('#replay-play');
  assert.notEqual(await marker.getAttribute('cx'), start);
  await p.selectOption('#replay-stage', '8');
  const xy = () => marker.evaluate((n) => [n.getAttribute('cx'), n.getAttribute('cy')]);
  const before = await xy();
  const gauge = () => p.locator('.gas-pair strong').allTextContents();
  const pressure = await gauge();
  await p.click('#replay-play');
  await p.waitForFunction(() => +document.getElementById('replay-time').value > 25.3);
  await p.click('#replay-play');
  assert.deepEqual(await xy(), before);
  assert.notDeepEqual(await gauge(), pressure);
  await p.snap('during');
});
test('JB-079 update interrupted before profile or route helpers refresh', async (t) => {
  for (const stale of ['site', 'profile']) {
    const p = await open(t, { phone: true, missing: 'vendor/three.min.js' });
    await dismiss(p);
    await p.evaluate((which) => {
      if (which === 'site') delete Site.circuitExtrema;
      else delete DiveProfile.examplePair;
    }, stale);
    await menu(p, '#dive-replay');
    assert.equal(await p.inputValue('#replay-route'), 'wall');
    await p.selectOption('#replay-stage', '9');
    assert.deepEqual(await p.locator('.gas-pair strong').allTextContents(), ['2012 psi', '1834 psi']);
    await p.click('#close');
  }
});

test('JB-116 JB-117 JB-166 phone ruler, Pro handoff and guest exposure', async (t) => {
  const p = await open(t, { phone: true });
  p.setDefaultTimeout(40000);
  await p.setViewportSize({ width: 320, height: 568 });
  await dismiss(p);
  await cleanMap(p);
  await p.waitForSelector('#gauge');
  await p.snap('a');
  await p.click('#measure');
  for (const [x, y] of [
    [143, 232],
    [180, 285],
    [148, 267],
    [219, 335],
  ])
    await p.mouse.click(x, y);
  await p.snap('b');
  await p.click('#spans');
  await p.snap('c');
  assert.match(await p.innerText('#content'), /Leg 2/);
  await p.click('text=Remove leg 1');
  assert.doesNotMatch(await p.innerText('#content'), /Leg 1/);
  await p.click('#close');
  await p.click('#measure');
  await p.click('#dive');
  await p.waitForSelector('#no-stop:not(:empty)');
  await p.snap('d');
  assert.match(await p.innerText('#computer'), /psi.*NDL/s);
  await p.click('#computer .term');
  assert.match(await p.innerText('#definition'), /No-decompression limit/);
  await p.click('#definition button');
  await p.click('#leave-swim');
  await switchTo(p, 'plan');
  await p.snap('e');
  const limit = p.locator('#bed-limit');
  assert.ok(await limit.isVisible());
  p.once('dialog', (d) => d.dismiss());
  const before = await p.innerText('#limit-depth');
  await limit.click();
  assert.equal(await p.innerText('#limit-depth'), before);
  p.once('dialog', (d) => d.accept());
  await limit.click();
  assert.notEqual(await p.innerText('#limit-depth'), before);
});
test('JB-119 JB-120 JB-121 JB-122 original link, notes, script and help on a narrow phone', async (t) => {
  const url =
    '#first=Ada&last=Lake&email=a%40example.org&id=A123&sweep=Sam&alt=4858&gas=32&depth=45&time=25&start=3000&turn=1500&res=500&pool=20&hdg=-10&units=metric&night=1&pro=1';
  const p = await open(t, { phone: true, url });
  p.setDefaultTimeout(40000);
  await p.setViewportSize({ width: 320, height: 568 });
  await p.waitForSelector('#arrival');
  await p.snap('f');
  assert.match(await p.innerText('#arrival'), /Original plan · No date/i);
  assert.ok(await p.isHidden('#plan'));
  await dismiss(p);
  assert.ok(await p.locator('body').evaluate((b) => b.classList.contains('moonlit')));
  await p.click('#received');
  assert.equal(await p.innerText('#title'), 'Original plan');
  assert.doesNotMatch(await p.innerText('#edition-text'), /Meeting details to come/);
  await p.click('#close');
  await openSection(p, 'places');
  await p.locator('#stops button').first().click();
  assert.match(await p.innerText('#finds'), /uphill/);
  await p.click('[data-tab=dossier]');
  assert.match(await p.innerText('#itinerary'), /13.716 m/);
  await p.context().setOffline(true);
  await p.click('#emergency summary');
  await p.snap('g');
  assert.deepEqual(
    await p.locator('#emergency a[href^="tel:"]').evaluateAll((links) => links.map((a) => a.href)),
    ['tel:911', 'tel:+19196849111', 'tel:+17195619320'],
  );
  await p.context().setOffline(false);
  await switchTo(p, 'brief');
  await p.click('#present');
  await p.snap('h');
  assert.doesNotMatch(await p.innerText('#cards'), /undefined|Invalid Date|example.org/);
  await p.click('#cue-next');
  await p.click('#show-group');
  await p.evaluate((h) => (location.hash = h), url.replace('Ada', 'Sue'));
  await p.waitForSelector('#return-private');
  assert.doesNotMatch(await p.innerText('#cards'), /Sue|Ada|THINK/);
});

test('JB-120 the group stays on shore through handoff and return', async (t) => {
  const p = await open(t, {
    phone: true,
    missing: 'webgl',
    url: O.encode({ ...received, goal: 'Shore orientation', profile: { depth: ['44', 'ft'] } }),
  });
  await dismiss(p);
  await switchTo(p, 'dossier');
  assert.doesNotMatch(await p.innerText('#itinerary'), /tanks|Proposed dive|before we get wet/i);
  await switchTo(p, 'brief');
  assert.doesNotMatch(await p.innerText('#spoken'), /turn pressure|Before we head down|While guiding/);
  await p.click('#present');
  assert.match(await p.innerText('#cue-lines'), /staying on shore/);
  await p.keyboard.press('Escape');
  await p.click('#return-private');
  await p.selectOption('#outcome', 'Returned');
  assert.doesNotMatch(await p.innerText('#spoken'), /logging the dive|the wreck|gas checks/);
  await switchTo(p, 'plan');
  await p.selectOption('#goal', { label: 'Shore orientation' });
  await p.click('#rehearse-draft');
  await p.selectOption('#outcome', 'Changed');
  await p.click('#present');
  await p.click('#cue-next');
  await p.click('#cue-next');
  assert.match(await p.innerText('#cue-lines'), /staying on shore/);
});

test('JB-117 JB-119 a boat tap, hidden boat, interrupted hold and discarded picks', async (t) => {
  const p = await open(t, { phone: true });
  p.setDefaultTimeout(25000);
  await dismiss(p);
  await cleanMap(p);
  await p.waitForSelector('#gauge');
  await p.click('#layers');
  await p.click('#map-tab');
  await p.click('#layer-labels');
  await p.click('#close-options');
  await p.snap('boat');
  await p.mouse.click(225, 552);
  await p.waitForSelector('#modal[open]', { timeout: 4000 });
  assert.match(await p.innerText('#title'), /Boat traffic/);
  await p.snap('boat-read');
  await p.click('#close');
  await p.click('#layers');
  await p.click('#map-tab');
  await p.click('#layer-boats');
  await p.click('#close-options');
  await p.mouse.click(225, 552);
  assert.ok(!(await p.isVisible('#modal')));
  const canvas = p.locator('#map canvas');
  const hold = {
    pointerId: 22,
    pointerType: 'touch',
    clientX: 225,
    clientY: 552,
    button: 0,
    isPrimary: true,
  };
  await canvas.dispatchEvent('pointerdown', hold);
  await p.evaluate((h) => (location.hash = h), hash);
  await p.waitForSelector('#modal[open]');
  await p.waitForTimeout(700);
  assert.match(await p.innerText('#title'), /Your dive/i);
  await canvas.dispatchEvent('pointercancel', hold);
  await p.click('#close');
  await p.mouse.click(225, 552, { button: 'right' });
  await p.waitForSelector('#modal[open]');
  assert.match(await p.innerText('#content'), /deep/);
  await p.click('#close');
  await p.click('#restart-measure');
  await switchTo(p, 'plan');
  assert.ok(await p.isHidden('#bed-limit'));
});

test('JB-120 a guide changes a populated draft to a shore invitation', async (t) => {
  const p = await open(t, { phone: true, missing: 'webgl' });
  await dismiss(p);
  await switchTo(p, 'plan');
  await p.fill('#depth', '51');
  await p.selectOption('#goal', { label: 'Shore orientation' });
  await menu(p, '#share');
  await p.fill('#date', '2027-10-15');
  await p.fill('#meet', 'Parking');
  await p.check('#include');
  assert.doesNotMatch(await p.innerText('#outgoing-proposal'), /51 ft|psi/);
  await p.click('#preview');
  await p.click('#copyLink');
  const url = new URL(await p.inputValue('#url')).hash;
  assert.deepEqual(O.decode(url).profile, {});
  await p.click('#close');
  await switchTo(p, 'plan');
  assert.equal(await p.inputValue('#depth'), '51');
  const guest = await open(t, { phone: true, url, missing: 'webgl' });
  await guest.waitForSelector('#arrival');
  assert.doesNotMatch(await guest.innerText('#arrival'), /Dive goal|Proposed dive|51 ft/);
  await dismiss(guest);
  await switchTo(guest, 'dossier');
  await guest.snap('shore');
  assert.match(await guest.innerText('#itinerary'), /walk/i);
  assert.doesNotMatch(await guest.innerText('#itinerary'), /Our dive|51 ft|tanks|Proposed dive/);
});

test('Explore 4 JB-158–162 and JB-170 one choice, tools and exits', async (t) => {
  const p = await open(t, { phone: true });
  p.setDefaultTimeout(45000);
  await p.setViewportSize({ width: 320, height: 568 });
  await p.waitForSelector('#walk');
  for (const id of ['#walk', '#enter']) await onScreen(p, id);
  assert.equal(await p.innerText('#enter'), 'Explore on my own');
  await p.snap('entry');
  await p.tap('#enter');
  await cleanMap(p);
  await p.tap('#book');
  await p.waitForSelector('#fold');
  assert.equal(await p.getAttribute('#book', 'aria-expanded'), 'true');
  assert.equal(await p.locator('#follow,#terms,#send-view,#player,#own,#swim-pair').count(), 0);
  await p.snap('guide-list');
  await p.locator('#thermal').press('Enter');
  assert.match(await p.innerText('#content'), /water cools quickly/);
  await p.keyboard.press('Escape');
  await p.waitForSelector('#thermal:focus');
  await p.tap('#fold');
  assert.equal(await p.getAttribute('#book', 'aria-expanded'), 'false');
  assert.equal(await p.locator('.dock [aria-pressed=true]').count(), 0);
  const fills = await p.locator('#book,#dive,#measure').evaluateAll((nodes) =>
    nodes.map((node) => getComputedStyle(node).backgroundColor));
  assert.equal(fills.length, 3);
  assert.equal(new Set(fills).size, 1);
  await p.snap('idle-map');
  await menu(p, '#help');
  assert.match(await p.innerText('#title'), /About Juniper Breaks/);
  await p.tap('#close');
  await p.tap('#dive');
  await p.waitForSelector('#gas-left:not(:empty)');
  await p.snap('swim-controls');
  await p.tap('#pocket');
  for (const [id, initial] of [['#wet', false], ['#lamp', true]]) {
    assert.equal(await p.getAttribute(id, 'aria-pressed'), String(initial));
    await p.tap(id);
    assert.equal(await p.getAttribute(id, 'aria-pressed'), String(!initial));
  }
  await p.snap('options-active');
  await p.tap('#resume-swim');
  await p.tap('#swim-plan');
  await p.waitForSelector('#dossier');
  await p.tap('#open-world');
  await cleanMap(p);
  await p.tap('#dive');
  await p.tap('#swim-adventure');
  await p.waitForSelector('#advance');
  await p.tap('#exit-beat');
  assert.ok(await p.isHidden('#cinema'));
});

test('Explore 4 JB-163 JB-164 real touch steering, release, cancellation and keyboard', async (t) => {
  const p = await open(t, { phone: true });
  p.setDefaultTimeout(45000);
  await dismiss(p);
  await cleanMap(p);
  await p.tap('#dive');
  await p.waitForSelector('#instruments');
  const cdp = await p.context().newCDPSession(p);
  const touch = (type, y) => cdp.send('Input.dispatchTouchEvent', {
    type, touchPoints: y ? [{ x: 190, y }] : [],
  });
  const depth = () => p.innerText('#view-depth');
  const initial = await depth();
  await touch('touchStart', 240);
  await touch('touchMove', 552);
  await p.waitForFunction((old) => document.querySelector('#view-depth').textContent !== old, initial);
  const moving = await depth();
  await p.waitForFunction((old) => document.querySelector('#view-depth').textContent !== old, moving);
  await touch('touchEnd');
  async function stationary() {
    await p.waitForTimeout(250);
    const resting = await depth();
    const time = await p.textContent('#elapsed');
    await p.waitForFunction((old) => document.querySelector('#elapsed').textContent !== old, time);
    assert.equal(await depth(), resting);
  }
  await stationary();
  await touch('touchStart', 560);
  await touch('touchMove', 163);
  await p.waitForFunction(() => document.querySelector('#lamp').disabled);
  await touch('touchCancel');
  await stationary();
  await p.keyboard.down('q');
  await p.waitForFunction(() => !document.querySelector('#lamp').disabled);
  await p.keyboard.down('Shift');
  await p.keyboard.up('q');
  await p.keyboard.up('Shift');
  await stationary();
  await p.tap('#leave-swim');
  await p.waitForSelector('#book');
});

for (const units of ['US', 'SI']) {
  test('Explore 4 JB-166–169 changing time only drives warning, return and reentry in ' + units, async (t) => {
    const metric = units === 'SI';
    const p = await open(t, { phone: true, missing: metric ? 'src/compass.js' : '' });
    p.setDefaultTimeout(45000);
    // Supply elapsed time to the real lens. No changes to positions, model or gas.
    await p.evaluate(() => {
      const request = window.requestAnimationFrame.bind(window);
      window.extra = 0;
      window.requestAnimationFrame = (fn) => request((ms) => fn(ms + window.extra));
    });
    await dismiss(p);
    await cleanMap(p);
    if (metric) {
      await p.tap('#settings>summary');
      await p.selectOption('#display-units', 'SI');
      await p.tap('#settings>summary');
    }
    await p.tap('#dive');
    await p.waitForSelector('#gas-left:not(:empty)');
    assert.match(await p.innerText('#view-depth'), metric ? / m$/ : / ft$/);
    assert.match(await p.innerText('#water-temp'), metric ? /°C$/ : /°F$/);
    assert.match(await p.innerText('#gas-left'), metric ? / bar$/ : / psi$/);
    assert.ok(parseFloat(await p.innerText('#gas-left')) >= (metric ? 206.6 : 2998));
    const advance = (ms) => p.evaluate((delta) => {
      window.extra += delta;
      return new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())));
    }, ms);
    await p.tap('#pocket');
    const before = await p.innerText('#gas-left');
    await advance(600000);
    await p.tap('#resume-swim');
    assert.ok(Math.abs(parseInt(before) - parseInt(await p.innerText('#gas-left'))) < 3);
    // At the inlet a five-minute step consumes less than the gap between alerts.
    for (let i = 0; i < 32 && !(await p.isVisible('#swim-warning')); i++) await advance(300000);
    assert.match(await p.innerText('#swim-warning'), /Ascend/);
    assert.ok(parseFloat(await p.innerText('#gas-left')) <= (metric ? 34.5 : 500));
    await p.snap('ascend');
    for (let i = 0; i < 6 && await p.isVisible('#cinema'); i++) await advance(300000);
    await p.waitForSelector('#status');
    assert.match(await p.innerText('#status'), /low gas/);
    assert.equal(await p.getAttribute('#book', 'aria-expanded'), 'false');
    await p.tap('#dive');
    await p.waitForSelector('#gas-left:not(:empty)');
    assert.match(await p.innerText('#view-depth'), metric ? / m$/ : / ft$/);
    assert.match(await p.innerText('#water-temp'), metric ? /°C$/ : /°F$/);
    assert.match(await p.innerText('#gas-left'), metric ? / bar$/ : / psi$/);
    assert.ok(parseFloat(await p.innerText('#gas-left')) >= (metric ? 206.6 : 2998));
    assert.ok(await p.isHidden('#swim-warning'));
    assert.match(await p.innerText('#no-stop'), /99 min/);
  });
}

test('Explore 4 JB-166 missing instrument keeps other destinations available', async (t) => {
  const p = await open(t, { phone: true, missing: 'src/instrument.js' });
  await dismiss(p);
  await p.waitForSelector('body.ready');
  await cleanMap(p);
  assert.ok(await p.isHidden('#dive'));
  assert.ok(await p.isVisible('#measure'));
  await p.tap('#adventure-tab');
  await p.waitForSelector('#advance');
});

test('Explore 4 JB-165 the pair keeps swimming across map, Free swim and map', async (t) => {
  const p = await open(t, { phone: true, hold: 'src/scene.js' });
  p.setDefaultTimeout(60000);
  await p.setViewportSize({ width: 320, height: 568 });
  await p.emulateMedia({ reducedMotion: 'no-preference' });
  await p.reload({ waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => typeof createSwimPair === 'function');
  // Observe actual pair placements without supplying positions or a test clock.
  await p.evaluate(() => {
    const create = window.createSwimPair;
    window.samples = [];
    window.createSwimPair = (...args) => {
      const pair = create(...args);
      const place = pair.place;
      pair.place = (position, ...rest) => {
        window.samples.push(position);
        return place(position, ...rest);
      };
      return pair;
    };
  });
  p.release();
  await dismiss(p);
  await cleanMap(p);
  const observe = async () => {
    const count = await p.evaluate(() => window.samples.length);
    await p.waitForFunction((n) => window.samples.length >= n + 4, count);
    const values = await p.evaluate((n) => window.samples.slice(n), count);
    assert.ok(values.at(-1) > values[0]);
    return values;
  };
  const map = await observe();
  await p.tap('#dive');
  await p.waitForSelector('#gas-left:not(:empty)');
  const swim = await observe();
  await p.tap('#leave-swim');
  const back = await observe();
  assert.ok(map.at(-1) <= swim[0] && swim.at(-1) <= back[0]);
});

test('Explore 4 JB-171 Exit clears the landmark and camera while Resume keeps the story', async (t) => {
  const p = await open(t, { phone: true });
  p.setDefaultTimeout(50000);
  await dismiss(p);
  await cleanMap(p);
  const overview = await sampleFrame(p);
  await p.tap('#book');
  await p.tap('#stops [data-place=wreck]');
  assert.ok((await changedPixels(p, overview, await sampleFrame(p))) > 5000);
  await p.tap('#open-world');
  await cleanMap(p);
  assert.equal(await changedPixels(p, overview, await sampleFrame(p)), 0);
  for (const exit of ['button', 'Escape']) {
    await p.tap('#adventure-tab');
    await p.tap('#advance');
    const speech = await p.innerText('#speech');
    if (exit === 'button') await p.tap('#exit-beat');
    else await p.keyboard.press('Escape');
    await cleanMap(p);
    assert.equal(await changedPixels(p, overview, await sampleFrame(p)), 0);
    await p.tap('#adventure-tab');
    assert.equal(await p.innerText('#speech'), speech);
    await p.tap('#exit-beat');
    await cleanMap(p);
  }
});

test('Explore 4 JB-172 looking up through clear and seasonal water by day and night', async (t) => {
  const p = await open(t, { phone: true });
  p.setDefaultTimeout(60000);
  await dismiss(p);
  await cleanMap(p);
  // Observe pitch only. Actual keys turn the camera and the controls set water and time.
  await p.evaluate(() => {
    const proto = THREE.PerspectiveCamera.prototype;
    const update = proto.updateMatrixWorld;
    proto.updateMatrixWorld = function (...args) {
      const result = update.apply(this, args);
      if (this.near < 0.1) window.up = -this.matrixWorld.elements[9];
      return result;
    };
  });
  async function turn(to) {
    await p.keyboard.down('ArrowUp');
    await p.waitForFunction((limit) => window.up >= limit, to);
    await p.keyboard.up('ArrowUp');
  }
  // Compare the water alone. The computer keeps counting at rest even in reduced motion.
  const frame = () => p.screenshot({ clip: { x: 20, y: 185, width: 350, height: 350 } });
  async function texture(png) {
    // The old flat background had a vignette, a lamp and sparse particles.
    // Check for short-range variation over a substantial part of the sky.
    const fraction = await p.evaluate(async (data) => {
      const image = new Image();
      image.src = 'data:image/png;base64,' + data;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(image, 0, 0);
      const pixels = ctx.getImageData(0, 0, image.width, image.height).data;
      let varied = 0, total = 0;
      for (let y = 0; y < image.height; y += 3) {
        for (let x = 0; x < image.width - 6; x += 3) {
          const i = (y * image.width + x) * 4 + 1;
          if (Math.abs(pixels[i] - pixels[i + 24]) > 6) varied++;
          total++;
        }
      }
      return varied / total;
    }, png.toString('base64'));
    assert.ok(fraction > 0.05, 'Ripple coverage ' + fraction);
  }
  for (const light of ['day', 'night']) {
    if (light === 'night') await p.tap('#night');
    await p.tap('#dive');
    await p.waitForSelector('#gas-left:not(:empty)');
    assert.equal(await p.getAttribute('#wet', 'aria-pressed'), 'false');
    await turn(0.6);
    await p.snap(light + '-oblique');
    await turn(0.985);
    const clear = await frame();
    await p.snap(light + '-clear');
    if (light === 'day') await texture(clear);
    assert.equal(await changedPixels(p, clear, await frame()), 0);
    await p.tap('#pocket');
    await p.tap('#wet');
    await p.selectOption('#swim-season', '7');
    await p.tap('#resume-swim');
    await p.waitForFunction(() => document.querySelector('#water-temp').textContent === '76°F');
    await p.snap(light + '-lake');
    const seasonal = await frame();
    if (light === 'day') await texture(seasonal);
    assert.ok((await changedPixels(p, clear, seasonal)) > 10000);
    if (light === 'day') {
      const depth = await p.innerText('#view-depth');
      await p.emulateMedia({ reducedMotion: 'no-preference' });
      await p.waitForTimeout(800);
      const moving = await frame();
      await p.emulateMedia({ reducedMotion: 'reduce' });
      assert.ok((await changedPixels(p, seasonal, moving)) > 10000);
      assert.equal(await p.innerText('#view-depth'), depth);
    }
    await p.tap('#leave-swim');
    await cleanMap(p);
  }
});

test('Explore 4 JB-173 direct guest Plan with and without graphics', async (t) => {
  for (const missing of [undefined, 'webgl']) {
    const p = await open(t, { phone: true, missing });
    await p.setViewportSize({ width: 320, height: 568 });
    await p.waitForSelector('#visit');
    assert.equal(await p.innerText('#visit'), 'Read the plan');
    await p.snap(missing ? 'fallback-entry' : 'choices');
    for (const id of ['#walk', '#enter', '#visit']) await onScreen(p, id);
    await p.tap('#visit');
    await p.waitForSelector('#dossier');
    assert.ok(await p.isHidden('#plan'));
    assert.equal(await p.getAttribute('nav [data-tab=dossier]', 'aria-pressed'), 'true');
    for (const selector of ['#help', '#settings > summary']) {
      const rect = await p.locator(selector).boundingBox();
      assert.ok(rect && rect.x >= 0 && rect.x + rect.width <= 320 && rect.y >= 0 && rect.y + rect.height <= 568);
    }
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await p.snap('guest-plan');
  }
  const guest = await open(t, { phone: true, url: hash });
  await guest.waitForSelector('#visit');
  await guest.tap('#visit');
  assert.match(await guest.innerText('#itinerary'), /Bay A/);
  assert.ok(await guest.isHidden('#sample-label'));
  assert.ok(await guest.isHidden('#plan'));
});

test('Explore 4 JB-174–177 map, guide, About and winter computer', async (t) => {
  const p = await open(t, { phone: true, localDate: '2027-01-10T12:00:00Z' });
  p.setDefaultTimeout(45000);
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForSelector('#visit');
  await p.snap('welcome');
  await p.tap('#enter');
  await p.waitForSelector('#gauge');
  await p.snap('map');
  assert.ok(await p.isHidden('#water'));
  assert.ok(await p.isVisible('#overview svg'));
  const inset = (id, anchor) => p.evaluate(([id, anchor]) => {
    const box = document.querySelector(id).getBoundingClientRect();
    const area = document.querySelector(anchor).getBoundingClientRect();
    return [area.right - box.right, box.top - area.top];
  }, [id, anchor]);
  const map = await inset('#layers', '#stage');
  await p.tap('#layers');
  assert.equal(await p.inputValue('#water'), 'Clear water');
  await p.selectOption('#water', 'Lake water');
  await p.snap('views');
  await p.selectOption('#water', 'Cutaway');
  await p.selectOption('#water', 'Clear water');
  await p.tap('#close-options');
  await p.tap('#book');
  await p.snap('places');
  const rows = p.locator('#explore button:visible:not(#fold)');
  assert.ok(await rows.count() >= 10);
  for (const button of await rows.all()) {
    assert.ok(await button.locator('.medal svg').count(), await button.innerText());
    assert.ok(await button.locator('em').count());
  }
  assert.equal(await p.locator('#explore a:visible').count(), 0);
  await p.locator('#dive-log').scrollIntoViewIfNeeded();
  await p.snap('topics');
  await p.locator('#stops [data-place=inlet]').click();
  assert.match(await p.innerText('#finds'), /Boat traffic/);
  await p.click('#back');
  await p.locator('#stops [data-place=rocks]').click();
  assert.match(await p.innerText('#finds'), /Crayfish/);
  await p.click('#back');
  await p.tap('#thermal');
  assert.doesNotMatch(await p.innerText('#content'), /November|no readings|estimate/i);
  assert.deepEqual(await p.locator('.temperatures tbody tr:first-child > *').allTextContents(), ['5', '59', '76', '66', '61', '59']);
  assert.deepEqual(await p.locator('.transition-band').allTextContents(), ['74', '69']);
  await p.snap('thermal');
  await p.tap('#close');
  await p.tap('#fold');
  await p.tap('#overview');
  await cleanMap(p);
  await p.tap('#help');
  assert.match(await p.innerText('#content'), /101,745/);
  await p.snap('about');
  await p.tap('#close');
  await p.tap('#dive');
  await p.waitForSelector('#gas-left:not(:empty)');
  assert.equal(await p.innerText('#water-temp'), '59°F');
  assert.doesNotMatch(await p.innerText('#computer'), /simulat/i);
  await p.snap('swim');
  const swim = await inset('#pocket', '#swim-nav');
  const height = (await p.locator('#swim-nav').boundingBox()).height;
  assert.ok(Math.abs(swim[0] - map[0]) < 1 && Math.abs(swim[1] - height - map[1]) < 1);
  await p.tap('#pocket');
  await p.selectOption('#swim-season', '7');
  await p.tap('#resume-swim');
  await p.waitForFunction(() => document.querySelector('#water-temp').textContent === '76°F');
  await p.tap('#leave-swim');
});

test('Explore 4 JB-178–182 ordered places, buddy reader, visibility and temperature by depth', async (t) => {
  const p = await open(t, { phone: true });
  p.setDefaultTimeout(40000);
  await p.setViewportSize({ width: 320, height: 568 });
  await dismiss(p);
  await cleanMap(p);
  await p.tap('#book');
  await p.snap('new-places');
  assert.equal(await p.locator('#stops button').nth(1).getAttribute('data-place'), 'restroom');
  await p.tap('[data-place=restroom]');
  assert.match(await p.innerText('#step'), /restroom/i);
  await p.tap('#back');
  assert.ok(await p.isVisible('[data-place=restroom]:focus'));
  await p.tap('#thermal');
  await p.snap('table');
  assert.deepEqual(await p.locator('.temperatures thead th').allTextContents(),
    ['ft','Spring','Summer','Early fall','Late fall','Winter']);
  const fits = () => p.evaluate(() => {
    const box = document.querySelector('#modal');
    return box.scrollWidth <= box.clientWidth + 1;
  });
  assert.ok(await fits());
  await p.tap('#close');
  await p.tap('#visibility');
  const sample = async (key, photo) => {
    await p.locator('#sight-range').press(key);
    await p.snap(photo);
    return p.locator('#visibility-scene').screenshot();
  };
  const low = await sample('Home', 'murk');
  assert.equal(await p.inputValue('#sight-range'), '2');
  const high = await sample('End', 'clear');
  assert.equal(await p.inputValue('#sight-range'), '20');
  assert.ok(await changedPixels(p, low, high) > 4000);
  assert.match(await p.innerText('#content'), /buddy, wheel/);
  assert.ok(await fits());
  await p.tap('#close');
  await p.tap('#levels');
  await p.snap('shore');
  assert.ok(await p.evaluate(() => {
    const slider = document.querySelector('#shore-level').getBoundingClientRect();
    const text = document.querySelector('.shore-detail p').getBoundingClientRect();
    return slider.left >= text.right && text.top < slider.bottom;
  }));
  await p.tap('#close');
  await p.tap('#dive-log');
  assert.equal(await p.innerText('#guide-heading'), 'Meet Wink and Bubbles');
  assert.ok(await p.isHidden('#places'));
  for (const [i, line] of [/invited/, /always wears/, /buoy/, /twilight/].entries()) {
    assert.match(await p.innerText('#caption'), line);
    if (i === 2) {
      await p.waitForFunction(() => performance.getEntriesByType('resource')
        .some(({ name }) => name.includes('assets/field.svg')));
      assert.equal(await p.locator('#journal .plate').evaluate(el => el.style.backgroundPositionY), '100%');
    }
    await p.snap('friends-' + i);
    if (i === 3) await p.locator('#memory-depth').press('End');
    await p.tap('#later');
  }
  assert.ok(await p.isVisible('#dive-log:focus'));
});

test('Explore 4 JB-179 missing water module keeps the guide usable', async (t) => {
  const p = await open(t, { missing: 'src/conditions.js', phone: true });
  await dismiss(p);
  await openSection(p, 'extras');
  assert.ok(await p.isHidden('#visibility'));
  assert.ok(await p.isHidden('#thermal'));
  await p.click('#tales');
  assert.equal(await p.innerText('#guide-heading'), 'Cove history');
});
