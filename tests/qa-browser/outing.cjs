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
    if (hold && name === 'vendor/three.min.js') await wait;
    return route.fulfill({ path: join(root, name) });
  });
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
  await p.snap('phone');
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
for (const missing of ['vendor/three.min.js', 'vendor/OrbitControls.js', 'src/scene.js', 'webgl']) {
  test('V13 V17 V19 legacy link and ' + missing + ' failure', async (t) => {
    const p = await open(t, { missing, url: '#depth=65&first=TestMarker' });
    assert.ok(await p.isVisible('#link-error'));
    assert.equal(p.url(), base);
    await p.keyboard.press('Escape');
    await p.waitForSelector('#welcome', { state: 'hidden' });
    await p.waitForFunction(() =>
      document.querySelector('#scene-status').textContent.includes('unavailable'),
    );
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
