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
const received = {
  code: 'ABC123',
  date: '2027-06-15',
  status: 'Invitation',
  issued: '2027-05-05T22:02:01.000Z',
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
  { url = '', phone = false, missing = '', noJS = false, offline = false, hold = false } = {},
) {
  const context = await browser.newContext({
    javaScriptEnabled: !noJS,
    viewport: phone ? { width: 390, height: 844 } : { width: 1366, height: 850 },
    isMobile: phone,
    hasTouch: phone,
    reducedMotion: 'reduce',
    offline,
  });
  const p = await context.newPage();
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
    if (offline && u.startsWith('file:')) return route.continue();
    if (!u.startsWith(base) || req.method() !== 'GET') {
      errors.push('External request');
      return route.abort();
    }
    const name = u.slice(base.length).split('?')[0] || 'index.html';
    if (name === missing) return route.abort();
    if (hold && name === (hold === true ? 'vendor/three.min.js' : hold)) await wait;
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
  if (!noJS) await p.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: null }));
  await p.goto((offline ? pathToFileURL(resolve(process.env.PORTABLE)).href : base) + url, {
    waitUntil: 'domcontentloaded',
  });
  p.release = release;
  p.snap = async (name) => {
    if (process.env.CAPTURES) await p.screenshot({ path: join(process.env.CAPTURES, name + '.png') });
  };
  return p;
}
async function switchTo(p, name) {
  await p.click('nav [data-tab="' + name + '"]');
}
async function dismiss(p) {
  await p.click('#enter');
  await p.waitForSelector('#welcome', { state: 'hidden' });
}
test('V01–05 V13 V18 V24 send, revise, cancel, save and reject updates', async (t) => {
  const p = await open(t, { missing: 'vendor/three.min.js' });
  await dismiss(p);
  await switchTo(p, 'brief');
  await p.fill('#before', 'PRIVATE');
  await switchTo(p, 'plan');
  await p.selectOption('#units', 'SI');
  await p.fill('#depth', '14.2');
  await p.fill('#altitude', '0');
  await p.click('#share');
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
  await p.selectOption('#edition', 'Canceled');
  await p.selectOption('#edition', 'Changed');
  assert.equal(await p.inputValue('#message'), 'Meet at A');
  await p.selectOption('#edition', 'Canceled');
  await p.click('#preview');
  await p.click('#copyLink');
  const canceled = await readCopy();
  assert.equal(original.code, canceled.code);
  assert.deepEqual(canceled.profile, {});
  const [down] = await Promise.all([p.waitForEvent('download'), p.click('#saveEdition')]);
  const txt = readFileSync(await down.path(), 'utf8');
  assert.match(txt, /canceled/);
  assert.doesNotMatch(txt, /Bay A|Meet at A|PRIVATE|14\.2|#jb1/);
  await p.evaluate(() => (location.hash = 'bad=edition'));
  await p.waitForFunction(() => document.querySelector('#modal-status').textContent.includes('unsupported'));
  assert.ok(await p.isVisible('#edition-text'));
  await p.click('#close');
  p.once('dialog', (d) => d.dismiss());
  await p.click('#reset');
  assert.equal(await p.inputValue('#depth'), '14.2');
  await p.evaluate((h) => (location.hash = h), O.encode(original));
  await p.waitForFunction(() => !location.hash);
  assert.ok(await p.isHidden('#received'));
  await switchTo(p, 'brief');
  assert.equal(await p.inputValue('#before'), 'PRIVATE');
  assert.equal(await p.evaluate(() => localStorage.length + sessionStorage.length), 0);
});
test('V02–04 V15 V16 V19 changed and canceled edition keeps an independent draft', async (t) => {
  const p = await open(t, { url: hash, missing: 'webgl', phone: true });
  assert.match(await p.innerText('#arrival'), /Look for the wheels/);
  await contrast(p, '#arrival p');
  await p.snap('welcome-guest');
  p.once('dialog', (d) => d.dismiss());
  await p.evaluate((h) => (location.hash = h), O.encode({ ...received, status: 'Changed', meet: 'Bay B' }));
  await p.waitForFunction(() => !location.hash);
  assert.match(await p.innerText('#arrival'), /Bay A/);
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
    await p.evaluate((h) => (location.hash = h), O.encode({ ...received, meet: 'Bay B', status }));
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
  const [privateFile] = await Promise.all([p.waitForEvent('download'), p.click('#saveNotes')]);
  const notes = readFileSync(await privateFile.path(), 'utf8');
  assert.match(notes, /My note/);
  assert.doesNotMatch(notes, /Preparing|13.9/);
  await p.click('#brief-context button');
  assert.match(await p.innerText('#spoken'), /13.9/);
  await switchTo(p, 'plan');
  assert.equal(await p.inputValue('#depth'), '13.9');
  assert.ok(await p.isHidden('#welcome'));
});
test('V06 V08–11 V17 V20 pause, inspect, change views, resume and lose context', async (t) => {
  const p = await open(t);
  await p.waitForSelector('body.ready');
  await contrast(p, '#limits p');
  await p.snap('welcome');
  await p.keyboard.press('Enter');
  await p.waitForSelector('#welcome', { state: 'hidden' });
  await p.snap('overview');
  await p.setViewportSize({ width: 1280, height: 720 });
  await p.click('#overview');
  await p.click('#layers');
  await p.uncheck('#layer-labels');
  assert.ok(await p.isHidden('#pins'));
  await p.check('#layer-labels');
  await p.keyboard.press('Escape');
  await p.click('#expand');
  await p.waitForSelector('body.full');
  await p.keyboard.press('Escape');
  assert.ok(await p.isVisible('aside'));
  await p.waitForTimeout(350);
  await p.snap('short');
  await p.setViewportSize({ width: 1366, height: 850 });
  await switchTo(p, 'plan');
  await p.fill('#depth', '45');
  await switchTo(p, 'brief');
  await p.fill('#before', 'before');
  await p.fill('#after', 'after');
  await switchTo(p, 'explore');
  await p.click('#walk');
  for (let i = 0; i < 4; i++) await p.click('#next');
  assert.match(await p.innerText('#place'), /Wheels/);
  await p.click('#jump');
  await p.waitForTimeout(450);
  await p.snap('diver');
  assert.equal(await p.inputValue('#progress'), '535');
  await p.click('#perspective');
  await p.click('#previous');
  await p.click('#overview');
  await p.click('#water');
  await p.click('#night');
  await p.click('#perspective');
  assert.equal(await p.inputValue('#progress'), '535');
  await p.click('#play');
  await p.waitForFunction(() => Number(document.getElementById('progress').value) > 535);
  await p.click('#play');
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
test('V06 V08 V20 phone walkthrough and debrief at narrow widths', async (t) => {
  const p = await open(t, { phone: true });
  await p.waitForSelector('body.ready');
  await p.tap('#enter');
  await p.waitForTimeout(400);
  assert.ok(await p.isVisible('#pins button:last-child'), 'wreck pin in portrait');
  await orderedLandmarks(p);
  await p.snap('phone');
  await p.tap('#north');
  await orderedLandmarks(p);
  await p.snap('phone-north');
  await p.tap('#layers');
  await p.locator('#pool').press('Home');
  await p.tap('#pool-reset');
  await p.tap('#layers');
  await p.tap('#stops button:nth-child(5)');
  await p.tap('#jump');
  await p.waitForTimeout(400);
  await p.snap('phone-diver');
  await p.tap('#next');
  await p.tap('#next');
  assert.match(await p.innerText('#title'), /Back on shore/);
  await p.tap('#content button');
  assert.ok(await p.isVisible('#after'));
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
  'src/terrain.js',
  'src/geography.js',
  'src/shore.js',
  'src/scenery.js',
  'src/wreck.js',
  'src/lake.js',
  'corrupt',
  '32-bit indices',
  'webgl',
]) {
  test('V13 V17 V19 legacy link and ' + missing + ' failure', async (t) => {
    const p = await open(t, { missing, url: '#depth=65&first=TestMarker' });
    assert.ok(await p.isVisible('#link-error'));
    assert.equal(p.url(), base);
    await p.keyboard.press('Escape');
    await p.waitForSelector('#welcome', { state: 'hidden' });
    await p.waitForFunction(() =>
      document.querySelector('#scene-status').textContent.includes('unavailable'),
    );
    if (missing === '32-bit indices') {
      assert.ok(await p.evaluate(() => window.indexRequest));
      assert.ok(p.indexFallback, 'the intended graphics capability check ran');
      assert.equal(await p.locator('#map canvas').count(), 0);
      assert.ok(await p.isVisible('#stops'));
    }
    await switchTo(p, 'plan');
    assert.equal(await p.inputValue('#depth'), '');
    await p.keyboard.press('ArrowRight');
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
  assert.match(await p.innerText('#place'), /Wheels/);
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
if (process.env.PORTABLE)
  test('V18 standalone edition and scene load offline', async (t) => {
    const p = await open(t, { offline: true, url: hash });
    await p.waitForSelector('body.ready');
    assert.match(await p.innerText('#arrival'), /Bay A/);
    await dismiss(p);
    await p.click('#received');
    assert.ok(await p.isHidden('#copyLink'));
    assert.ok(await p.isVisible('#saveEdition'));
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
  await p.click('#stops button:nth-child(5)');
  await p.snap('truck');
  await p.click('#jump');
  await p.click('#layers');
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
  await p.click('#theme');
  await p.snap('light');
  assert.equal(await p.getAttribute('html', 'data-theme'), 'day');
  assert.ok(original.equals(await sampleFrame(p)));
  await p.click('#theme');
  await p.click('#night');
  assert.ok(!original.equals(await sampleFrame(p)));
  await p.snap('night');
  await p.click('#night');
  assert.ok(original.equals(await sampleFrame(p)));
  await p.click('#water');
  const hazy = await sampleFrame(p);
  assert.ok(!original.equals(hazy));
  await p.snap('lake');
  await p.click('#water');
  const cutaway = await sampleFrame(p);
  assert.ok(!hazy.equals(cutaway) && !original.equals(cutaway));
  await p.snap('cutaway');
  await p.click('#water');
  assert.ok(original.equals(await sampleFrame(p)));
  await p.click('#layers');
  await p.uncheck('#layer-wreck');
  await p.keyboard.press('Escape');
  assert.ok(!original.equals(await sampleFrame(p)));
  await p.snap('survey');
  await p.click('#layers');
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

    for (const id of [
      'overview',
      'water',
      'night',
      'north',
      'layers',
      'expand',
      'closer',
      'farther',
      'play',
      'perspective',
      'progress',
    ]) {
      const accessible = await p.locator('#' + id).evaluate((e) => {
        const b = e.getBoundingClientRect();
        return e.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2));
      });
      assert.ok(accessible, id + ' at ' + width);
    }
    await p.click('#layers');
    await p.locator('#pool').press('End');
    assert.ok(
      await p.evaluate(
        () =>
          document.getElementById('options').getBoundingClientRect().bottom <=
          document.getElementById('player').getBoundingClientRect().top,
      ),
      'open layers panel at ' + width,
    );
    await p.snap('options-' + width);
    await p.click('#pool-reset');
    await p.keyboard.press('Escape');
    await p.click('#expand');
    await p.click('#layers');
    await p.uncheck('#layer-wreck');
    await p.check('#layer-wreck');
    await p.keyboard.press('Escape');
    await p.keyboard.press('Escape');
  }
});
if (process.env.PORTABLE)
  test('V09 V18 portable renders a visible return trip while offline', async (t) => {
    const p = await open(t, { offline: true });
    await dismiss(p);
    await p.waitForSelector('body.ready');
    await views(p);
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
  await p.click('#seekmarks button[data-position="535"]');
  await p.click('#layers');
  await p.locator('#pool').press('End');
  await p.keyboard.press('Escape');
  await p.click('#north');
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
    await p.setChecked('#layer-' + name, on);
    await p.keyboard.press('Escape');
  }
  assert.equal(await p.isChecked('#layer-motion'), false);
  await p.click('#stops button:nth-child(4)');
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
  await p.click('#next');
  await p.click('#jump');
  const clear = await sampleFrame(p);
  const profile = await p.getAttribute('#profile', 'd');
  await p.snap('phone-clear');
  await p.click('#water');
  const lake = await sampleFrame(p);
  await p.snap('phone-lake');
  assert.ok(!clear.equals(lake));
  assert.ok(lake.equals(await sampleFrame(p)));
  await layer('motion', true);
  const moving = await sampleFrame(p);
  assert.ok(!moving.equals(await sampleFrame(p)));
  await layer('motion', false);
  assert.ok(lake.equals(await sampleFrame(p)));
  await p.click('#water');
  await p.click('#water');
  assert.ok(clear.equals(await sampleFrame(p)));
  assert.equal(await p.inputValue('#progress'), '535');
  assert.equal(await p.getAttribute('#profile', 'd'), profile);
});
