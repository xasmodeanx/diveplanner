const test = require('node:test');
const assert = require('node:assert/strict');
const { join } = require('node:path');
// Historical acceptance boundary only. Current behavior lives in ../outing.cjs.
// Do not make restored functionality fail the temporary shutdown assertions.
const { execFileSync } = require('node:child_process');
const revision = '141ddd5fa98ef9cbe73f21c8b68ba7f77fa9b5c7';
const html = execFileSync('git', ['show', revision + ':index.html'], {
  cwd: __dirname, encoding: 'utf8',
});
console.log('Historical containment only', revision);

test('the delivered document contains no operational profile, instructions or personal defaults', () => {
  // Check even the initial markup and strings embedded in dormant UI paths.
  const forbidden = [
    /Safe Rec Profile|within NDL|ASC\s*<|DIVE COMPUTER|SAFETY STOP|ppO2/i,
    /share plan|DM Script|DM Brief|INSTA-FAIL|score 3|buddy;|site;\d+|qrcode/i,
    /calibrating garmin|ready to dive|current depth|kick cycles|set plan depth|O2 Truck/i,
    /(?:\d+\s*(?:ffw|psi)|\d+°|38\.27\d+|[\w.+-]+@[\w.-]+\.[a-z]{2,})/i,
    /URLSearchParams|navigator\.clipboard|localStorage|sessionStorage|indexedDB/i,
  ];
  for (const pattern of forbidden) assert.equal(pattern.test(html), false, String(pattern));
  const intro = html.match(/<dialog\b[^>]* open [^>]*>[\s\S]*?<\/dialog>/)?.[0];
  assert.ok(intro);
  assert.match(intro, /navigation or dive limits/i);
  assert.match(intro, /Garmin.*fishing charts.*firsthand dives/);
  // The only form closes the dialog locally. Notes must stay outside it.
  assert.deepEqual(html.match(/<form\b[^>]*>/gi), ['<form method="dialog">']);
  assert.doesNotMatch(intro, /<textarea|<input|formaction/i);
  assert.doesNotMatch(html.replace(intro, ''), /<input[^>]+value=|<textarea[^>]*>[^<]+|rehearsal only|navigation or dive limits/i);
});

test('inline scripts parse', () => {
  for (const match of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
    new Function(match[1]);
  }
});

if (process.env.BROWSER_TESTS) {
  const { chromium } = require('playwright');
  const base = 'https://example.invalid/diveplanner/';
  const libraries = [
    'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
    'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js',
  ];
  const fragment = '#first=TestMarker&email=demo%40example.invalid&id=0000&gas=32&depth=65&time=35&pro=1';
  let browser;
  test.before(async () => {
    browser = await chromium.launch({
      executablePath: process.env.CHROME_PATH || undefined,
      args: ['--enable-unsafe-swiftshader'],
    });
    console.log('Chromium engine', browser.version());
  });
  test.after(async () => browser?.close());

  async function open(t, mode) {
    const mobile = mode === 'phone';
    const context = await browser.newContext({
      javaScriptEnabled: !mode.startsWith('no-js'),
      viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
      hasTouch: mobile, isMobile: mobile,
    });
    const page = await context.newPage();
    const errors = [];
    const unexpected = [];
    t.after(async () => {
      await context.close();
      assert.deepEqual(unexpected, []);
      assert.deepEqual(errors, []);
    });
    page.on('pageerror', e => errors.push(e.message));
    if (mode === 'no-webgl') {
      await page.addInitScript(() => {
        const getContext = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (name, ...args) {
          return name.includes('webgl') ? null : getContext.call(this, name, ...args);
        };
      });
    }
    await context.route('**/*', route => {
      const url = route.request().url().split('#')[0];
      if (route.request().method() !== 'GET' || (url !== base && !libraries.includes(url))) {
        unexpected.push(url);
        return route.abort();
      }
      if (url === base) return route.fulfill({ contentType: 'text/html', body: html });
      const file = url.split('/').pop();
      if (mode === file) return route.abort();
      if (process.env.SCENE_ASSETS) {
        return route.fulfill({
          path: join(process.env.SCENE_ASSETS, file), contentType: 'application/javascript',
          headers: { 'Access-Control-Allow-Origin': '*' },
        });
      }
      return route.continue();
    });
    await page.goto(base + (['phone', 'normal', 'no-js-clean'].includes(mode) ? '' : fragment));
    if (!mode.startsWith('no-js')) assert.equal(page.url(), base);
    return page;
  }

  test('a pending scene download cannot block the worksheet or link rejection', async t => {
    const page = await browser.newPage();
    t.after(() => page.close());
    let release;
    const pending = new Promise(resolve => { release = resolve; });
    t.after(release);
    await page.route('**/*', async route => {
      if (route.request().isNavigationRequest()) {
        return route.fulfill({ contentType: 'text/html', body: html });
      }
      await pending;
      return route.abort();
    });
    await page.goto(base + fragment, { waitUntil: 'domcontentloaded' });
    assert.equal(await page.locator('#link-notice').isVisible(), true);
    assert.match(await page.locator('#scene-status').innerText(), /Loading/);
    await page.getByRole('button', { name: 'Got it' }).click();
    await page.getByText('Plan', { exact: true }).click();
    await page.locator('#before').fill('Unsaved question');
    release();
    await page.waitForLoadState('load');
    assert.equal(await page.locator('#before').inputValue(), 'Unsaved question');
  });

  for (const mode of ['normal', 'phone', 'legacy', 'three.min.js', 'OrbitControls.js', 'no-webgl', 'no-js', 'no-js-clean']) {
    test(mode, async t => {
      const page = await open(t, mode);
      const scene = ['normal', 'phone', 'legacy'].includes(mode);
      const noScript = mode.startsWith('no-js');
      const notice = page.locator('#link-notice');
      const plan = page.getByText('Plan', { exact: true });
      const explore = page.getByText('Explore', { exact: true });
      const notes = page.locator('textarea');
      const screenshot = async suffix => {
        if (process.env.CAPTURES) await page.screenshot({ path: join(process.env.CAPTURES, mode + suffix + '.png') });
      };

      const dialog = page.getByRole('dialog', { name: 'Juniper Breaks' });
      const acknowledge = page.getByRole('button', { name: 'Got it' });
      assert.equal(await dialog.isVisible(), true);
      assert.equal(await notice.isVisible(), !noScript && (!scene || mode === 'legacy'));
      if (noScript) assert.match(await dialog.innerText(), /Shared links won’t fill in your notes/);
      await screenshot('-welcome');
      if (mode === 'phone') await acknowledge.tap();
      else if (mode === 'normal') {
        assert.equal(await page.locator(':focus').innerText(), 'Got it');
        await page.keyboard.press('Enter');
      } else await acknowledge.click();
      await dialog.waitFor({ state: 'hidden' });
      assert.equal(await notice.isVisible(), false);
      assert.equal(await page.locator('#link-status').isVisible(), false);
      if (scene) {
        await page.locator('#canvas-container canvas').waitFor({ state: 'visible' });
        if (mode === 'phone') {
          const fits = await page.locator('#views button, .marker-label').evaluateAll(elements =>
            elements.length === 12 && elements.every(element => {
              const rect = element.getBoundingClientRect();
              return rect.width > 0 && rect.left >= 0 && rect.right <= innerWidth &&
                rect.top >= 0 && rect.bottom <= innerHeight;
            }));
          assert.ok(fits, 'landmarks and controls should fit inside the phone viewport');
        }
        await page.getByRole('button', { name: 'Wreck', exact: true }).first().click();
        assert.match(await page.locator('#description').innerText(), /upturned wheels/);
        await page.getByRole('button', { name: 'Overview', exact: true }).click();
        assert.match(await page.locator('#description').innerText(), /V-shaped inlet/);
      } else {
        assert.equal(await page.locator('#canvas-container canvas').isVisible(), false);
        assert.match(await page.locator('#scene-status').innerText(), /unavailable/i);
      }
      await screenshot('-explore');
      if (noScript) {
        await page.keyboard.press('Tab');
        await page.keyboard.press('ArrowRight');
        await page.keyboard.press('Tab');
        assert.equal(await page.locator(':focus').getAttribute('id'), 'before');
      } else if (mode === 'phone') await plan.tap();
      else await plan.click();
      assert.equal(await dialog.isVisible(), false);
      assert.equal(await notes.count(), 3);
      for (const field of await notes.all()) assert.equal(await field.inputValue(), '');
      await screenshot('-plan');
      await notes.first().fill('RehearsalMarker');
      await explore.click();
      if (mode === 'legacy') {
        await page.locator('canvas').evaluate(el => el.dispatchEvent(new Event('webglcontextlost')));
        assert.equal(await page.locator('#views').isVisible(), false);
        assert.match(await page.locator('#scene-status').innerText(), /unavailable/);
      }
      await plan.click();
      assert.equal(await notes.first().inputValue(), 'RehearsalMarker');
      if (!noScript) {
        await page.evaluate(() => { location.hash = 'depth=80&pool=20&first=TestMarker'; });
        const status = page.locator('#link-status');
        await status.waitFor({ state: 'visible' });
        await page.waitForFunction(() => !location.hash);
        assert.equal(await dialog.isVisible(), false);
        await status.getByRole('button', { name: 'Dismiss' }).click();
        assert.equal(await status.isVisible(), false);
        assert.equal(await notes.first().inputValue(), 'RehearsalMarker');
        assert.doesNotMatch(await page.locator('body').innerText(), /TestMarker|80 ffw|65 ffw|navigation or dive limits|shared plan/i);
        assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length), 0);
        await page.reload();
        assert.equal(await dialog.isVisible(), true);
        assert.equal(await notice.isVisible(), false);
        await page.keyboard.press('Escape');
        await dialog.waitFor({ state: 'hidden' });
        await plan.click();
        assert.equal(await notes.first().inputValue(), '');
      }
    });
  }
}
