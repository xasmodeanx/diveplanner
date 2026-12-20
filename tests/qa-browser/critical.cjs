// Isolated origin, synthetic organizers, one controlled destination. No system clipboard.
const {test, before, after} = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const {chromium} = require('playwright');
const O = require('../../src/outing');
const I = require('../../src/itinerary');
const base = 'https://lake.invalid/diveplanner/';
const root = path.resolve(__dirname, '../..');
let browser;
before(async () => {
  browser = await chromium.launch({executablePath: process.env.CHROME_PATH, args: ['--disable-webgl']});
});
after(() => browser?.close());

async function context(t) {
  const c = await browser.newContext({viewport: {width: 360, height: 740}, reducedMotion: 'reduce'});
  t.after(() => c.close());
  c.setDefaultTimeout(12000);
  await c.route('**/*', r => {
    const url = r.request().url().split(/[?#]/)[0];
    if (!url.startsWith(base)) return r.abort();
    return r.fulfill({path: path.join(root, url.slice(base.length) || 'index.html')});
  });
  return c;
}

async function editor(c, meeting = 'Shop A') {
  const p = await c.newPage();
  await p.goto(base);
  for (const id of ['visit', 'settings > summary', 'pro']) await p.click('#' + id);
  await p.fill('#date', '2027-06-18');
  await p.fill('#time', '10:00');
  await p.fill('#meet', meeting);
  await p.click('#step-next');
  await p.click('#step-next');
  await p.selectOption('#units', 'US');
  await p.fill('#depth', '39');
  await p.fill('#duration', '20');
  return p;
}
async function gear(row, amount) {
  await row.locator('input').first().fill('PrivateMarker');
  await row.locator('[data-gear=kind]').selectOption('AL80');
  await row.locator('[data-gear=start]').fill('3000');
  await row.locator('[data-gear=amount]').fill(amount);
}

for (const removed of [1, 2]) test('JB-062 JB-200 remove Diver ' + removed, async t => {
  const p = await editor(await context(t));
  await p.click('#add-diver');
  await p.click('#add-diver');
  const rows = p.locator('#divers fieldset');
  for (let n = 0; n < 3; n++) await gear(rows.nth(n), n === 2 ? '12' : '18');
  const remove = rows.nth(removed - 1).locator('button');
  p.once('dialog', d => d.dismiss());
  await remove.click();
  assert.equal(await rows.count(), 3);
  p.once('dialog', d => d.accept());
  await remove.click();
  const first = 'Diver ' + (3 - removed);
  assert.deepEqual(await p.locator('#divers legend').allTextContents(), [first, 'Diver 3']);
  // Independently calculated with 77.4 ft³ at 3000 psi, 39 ft and 10/20 minutes.
  const expected = [first + ' · Turn 2509.8 psi · Surface 2019.7 psi',
    'Diver 3 · Turn 2673.2 psi · Surface 2346.4 psi'];
  const status = p.locator('#gas-check');
  async function check() {
    assert.deepEqual(await status.locator('div').allTextContents(), expected);
    const tree = await status.ariaSnapshot();
    for (const text of expected) assert.ok(tree.includes(text), tree);
  }
  await check();
  const rate = rows.last().locator('[data-gear=amount]');
  for (const value of ['999', '', '100']) {
    await rate.fill(value);
    await p.click('#step-next');
    for (const box of [status, p.locator('#editor-error')]) {
      assert.equal(await box.isVisible(), true);
      assert.deepEqual((await box.ariaSnapshot()).match(/Diver \d+/g), ['Diver 3']);
    }
    if (value !== '100') assert.ok(await rate.evaluate(e => document.activeElement === e));
    await rate.fill('12');
    assert.equal(await p.isVisible('#editor-error'), false);
    await check();
  }
  await p.click('#add-diver');
  assert.equal(await rows.last().locator('legend').textContent(), 'Diver 4');
  p.once('dialog', d => d.accept());
  await p.click('#reset');
  assert.deepEqual(await p.locator('#divers legend').allTextContents(), ['Diver 1']);
  assert.doesNotMatch(await status.innerText(), /Diver [234]/);
});

test('JB-200 projected pressures agree with both boundaries', async t => {
  const p = await editor(await context(t));
  await p.selectOption('#units', 'SI');
  for (const [id, value] of Object.entries({depth:'18.288', duration:'10', start:'140', turn:'120.17', reserve:'100.34'}))
    await p.fill('#' + id, value);
  const row = p.locator('#divers fieldset');
  for (const [key, value] of Object.entries({kind:'Other', label:'Example', water:'12', unit:'bar', start:'180', amount:'18'})) {
    const field = row.locator('[data-gear=' + key + ']');
    if (['kind', 'unit'].includes(key)) await field.selectOption(value);
    else await field.fill(value);
  }
  const gas = p.locator('#gas-check');
  assert.match(await gas.innerText(), /Turn .*120\.17 bar · Surface .*100\.34 bar/);
  for (const [key, high, low] of [['reserve','100.35','100.34'], ['turn','120.18','120.17']]) {
    await p.fill('#' + key, high);
    assert.match(await gas.innerText(), /Diver 1 .*reserve gas|Diver 1 .*Turn pressure/);
    await p.fill('#' + key, low);
    assert.match(await gas.innerText(), /Within/);
  }
});

test('JB-112 wall and truck remain ordered on SI → US → SI', async t => {
  const c = await context(t);
  const p = await c.newPage();
  const swim = I.sample.with(7, 13600000);
  const profile = {depth:['13.716','m'], duration:['30','min'], oxygen:['21','%']};
  const hash = O.encode({date:'2027-06-18',time:'10:00',meet:'Shop',host:'A',message:'',goal:'Truck & trailer',system:'SI',profile,swim});
  await p.goto(base + hash);
  await p.click('#visit');
  for (const [wall, truck] of [['13.6 m','13.716 m'], ['44.619423 ft','45 ft'], ['13.6 m','13.716 m']]) {
    const stages = p.locator('.swim-card li');
    assert.deepEqual(await stages.locator('strong').allTextContents().then(a => a.map(x => x.split(' ')[0])),
      ['0:00','2:00','10:00','15:00','23:00','25:00','28:00','30:00']);
    assert.ok((await stages.nth(1).innerText()).includes(wall), await stages.nth(1).innerText());
    assert.ok((await stages.nth(2).innerText()).includes(truck));
    assert.ok((await p.innerText('#itinerary dl')).includes(truck));
    await p.click('#guest-units');
  }
});

async function preview(c, name) {
  const p = await editor(c, name);
  await gear(p.locator('#divers fieldset'), '18');
  for (const id of ['step-next', 'share', 'send-proof']) await p.click('#' + id);
  return p;
}
async function selected(p, meeting) {
  const value = await p.locator('#url:visible').evaluate(e => e.value.slice(e.selectionStart, e.selectionEnd));
  assert.equal(O.decode(new URL(value).hash).meet, meeting);
  assert.doesNotMatch(atob(new URL(value).hash.split('.').at(1).replaceAll('-', '+').replaceAll('_', '/')), /PrivateMarker/);
  return value;
}

for (const locks of [false, true]) test('JB-056 JB-126 two organizers, locks ' + locks, async t => {
  const c = await context(t);
  const writes = [];
  let sink;
  await c.exposeFunction('save', value => new Promise((resolve, reject) => {
    writes.push(ok => ok ? (sink = value, resolve()) : reject(Error('Denied')));
  }));
  await c.addInitScript(enabled => {
    Object.defineProperty(navigator,'clipboard',{value:{writeText:window.save}});
    if (!enabled) Object.defineProperty(navigator,'locks',{value:null});
  }, locks);
  const a = await preview(c, 'Shop A'), b = await preview(c, 'Shop B');
  await a.click('#copyLink');
  if (locks) await a.waitForFunction(() => navigator.locks.query().then(q => q.held.length));
  await b.click('#copyLink');
  if (locks) {
    await b.locator('#copy-state').getByText(/Another tab is copying/).waitFor();
    assert.equal(writes.length, 1);
    assert.equal(await b.isVisible('#manual'), false);
    writes[0](false);
  } else {
    await b.waitForFunction(() => !document.querySelector('#manual').hidden || document.querySelector('#copyLink').disabled);
    assert.equal(writes.length, 0);
    await selected(b, 'Shop B');
  }
  await selected(a, 'Shop A');
  await a.click('#editInvite');
  await a.waitForFunction(() => !document.querySelector('#url').value, null, {timeout:2000});
  assert.doesNotMatch(await a.innerText('#compose-state'), /selected|Paste|Automatic/);
  assert.equal(sink, undefined);
  if (locks) {
    await b.click('#copyLink');
    await b.waitForFunction(() => navigator.locks.query().then(q => q.held.length));
    assert.equal(writes.length, 2);
    writes[1](true);
    await b.locator('#copy-state').getByText(/Link copied/).waitFor();
    assert.equal(O.decode(new URL(sink).hash).meet, 'Shop B');
    const receiver = await (await context(t)).newPage();
    await receiver.goto(sink);
    await receiver.click('#visit');
    assert.match(await receiver.innerText('#dossier'), /Shop B/);
    assert.doesNotMatch(await receiver.innerText('body'), /PrivateMarker|Shop A|Link copied/);
  } else {
    await b.keyboard.press('Escape');
    await b.waitForFunction(() => !document.querySelector('#url').value);
  }
});

for (const [system, turn, reserve] of [
  ['SI','86.538326','1255.132303'], ['US','1023.686346','70.580689'],
]) test('JB-012 JB-112 adding a close reserve after switching from ' + system, async t => {
  const p = await editor(await context(t));
  await gear(p.locator('#divers fieldset'), '18');
  await p.fill('#duration', '10');
  await p.selectOption('#units', system);
  await p.fill('#turn', turn);
  const target = system === 'US' ? 'SI' : 'US';
  await p.selectOption('#units', target);
  await p.fill('#depth', '12.');
  await p.fill('#reserve', reserve);
  assert.equal(await p.inputValue('#reserve'), reserve);
  assert.ok(await p.locator('#reserve').evaluate(e => e === document.activeElement));
  await p.fill('#depth', target === 'US' ? '39' : '12');
  const converted = await p.inputValue('#turn');
  assert.ok(converted.startsWith(reserve) && converted.length > reserve.length, converted);
  await p.selectOption('#units', system);
  assert.equal(await p.inputValue('#turn'), turn);
  await p.selectOption('#units', target);
  assert.equal(await p.inputValue('#reserve'), reserve);
  assert.equal(await p.inputValue('#turn'), converted);
  await p.fill('#turn', reserve);
  assert.match(await p.innerText('#gas-check'), /Check the pressures/);
  await p.fill('#turn', system === 'SI' ? '1500' : '100');
  assert.doesNotMatch(await p.innerText('#gas-check'), /Check the pressures/);
});

test('JB-197 the focused row identifies its error on a small screen', async t => {
  const p = await editor(await context(t));
  await p.setViewportSize({width:320, height:568});
  await p.click('#add-diver');
  await p.click('#add-diver');
  await p.click('#divers button');
  const rows = p.locator('#divers fieldset');
  await gear(rows.first(), '18');
  await gear(rows.last(), '12');
  const amount = rows.first().locator('[data-gear=amount]');
  await amount.fill('');
  await p.click('#step-next');
  assert.equal(await amount.getAttribute('aria-describedby'), 'editor-error');
  const alert = rows.first().locator('#editor-error');
  assert.match(await alert.innerText(), /^Diver 2 · /);
  const bounds = await alert.boundingBox();
  assert.ok(bounds.y >= 0 && bounds.y + bounds.height <= 568);
  p.once('dialog', d => d.accept());
  await rows.first().locator('button').click();
  await rows.first().locator('[data-gear=amount]').fill('999');
  await p.click('#step-next');
  assert.match(await p.innerText('#editor-error'), /^Diver 3 · /);
  await rows.first().locator('[data-gear=amount]').fill('12');
  assert.equal(await rows.first().locator('[data-gear=amount]').getAttribute('aria-describedby'), null);
  assert.equal(await p.isVisible('#editor-error'), false);
});

for (const rate of ['999','100']) test('JB-197 cancel and confirm reset with error ' + rate, async t => {
  const p = await editor(await context(t));
  await p.click('#add-diver');
  await p.click('#divers button');
  await gear(p.locator('#divers fieldset'), rate);
  await p.click('#step-next');
  const alert = p.locator('#editor-error');
  assert.match(await alert.innerText(), /^Diver 2 · /);
  p.once('dialog', d => d.dismiss());
  await p.click('#reset');
  assert.ok(await alert.isVisible());
  assert.equal(await p.inputValue('[data-gear=amount]'), rate);
  p.once('dialog', d => d.accept());
  await p.click('#reset');
  assert.equal(await alert.count(), 1);
  assert.equal(await alert.isVisible(), false);
  assert.doesNotMatch(await p.innerText('#gas-check'), /Diver 2/);
});
