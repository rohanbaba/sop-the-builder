// Opens SOP the Builder in a real browser and works through the example procedure.
// Run it:  npm install --no-save playwright && npx playwright install chromium webkit
//          node --test tests/app.test.mjs      (BROWSER=webkit for Safari's engine)
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as playwright from 'playwright';

const file = (path) => fileURLToPath(new URL('../' + path, import.meta.url));
const example = file('examples/gearbox_cover_example.json');
let browser, page;
const errors = [];

before(async () => {
  browser = await playwright[process.env.BROWSER || 'chromium'].launch();
  page = await browser.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('dialog', (d) => d.accept());
  await page.addInitScript(() => { window.showSaveFilePicker = undefined; }); // plain downloads, no system dialog
  await page.goto('file://' + file('sop_builder.html'));
});
after(() => browser.close());

const open = async (path) => {
  await page.evaluate(() => { state = blankState(); });
  await page.setInputFiles('#loadfile', path);
  await page.waitForFunction(() => state.sections.length > 0);
};
const save = async () => {
  const [dl] = await Promise.all([page.waitForEvent('download'), page.evaluate(() => saveJSON())]);
  return JSON.parse(readFileSync(await dl.path(), 'utf8'));
};

test('opens the example, and every view and step', async () => {
  await open(example);
  const want = JSON.parse(readFileSync(example, 'utf8')).sections.map((s) => [s.title, s.steps.length]);
  assert.deepEqual(await page.evaluate(() => state.sections.map((s) => [s.title, s.steps.length])), want);
  await page.evaluate(() => {
    selectBOM(); selectRecords(); selectDoc();
    state.sections.forEach((sc) => sc.steps.forEach((st) => selectStep(sc.id, st.id)));
  });
});

test('recorded values are judged against their limits', async () => {
  const status = (r) => page.evaluate((x) => recStatus(normRecord(x)), r);
  const torque = { type: 'Number', min: '1.35', max: '1.65' };
  for (const [value, want] of [['1.5', 'ok'], ['1.35', 'ok'], ['1.65', 'ok'], ['1.34', 'bad'], ['1.66', 'bad'], ['abc', 'bad'], ['', '']]) {
    assert.equal(await status({ ...torque, value }), want, `"${value}"`);
  }
  assert.equal(await status({ type: 'Number', max: '5', value: '-1' }), 'ok');
  assert.equal(await status({ type: 'Number', min: '0', value: '-1' }), 'bad');
  assert.equal(await status({ type: 'Pass / Fail', value: 'PASS' }), 'ok');
  assert.equal(await status({ type: 'Pass / Fail', value: 'FAIL' }), 'bad');
});

test('the parts list adds up quantities across steps', async () => {
  const qty = await page.evaluate(() => {
    const keep = state; state = blankState();
    const sc = newSection('S'), a = newStep('a'), b = newStep('b'); sc.steps.push(a, b); state.sections.push(sc);
    a.parts = [{ type: 'Fastener', name: 'M4 screw', pn: 'X1', qty: '4' }, { type: 'Input', name: 'Earlier assembly', qty: '1' }];
    b.parts = [{ type: 'Fastener', name: 'm4 SCREW ', pn: 'x1', qty: '6' }, { type: 'Consumable', name: 'Grease', qty: 'A/R' }];
    a.tools = []; b.tools = [];
    const out = bomCollect().map((g) => [g.name, String(bomQty(g))]);
    state = keep; return out;
  });
  assert.deepEqual(qty, [['M4 screw', '10'], ['Grease', 'A/R']]);
});

test('signing a step records who and when, and marks it done', async () => {
  const st = await page.evaluate(() => {
    const sc = state.sections[0], s = newStep('Sign me'); sc.steps.push(s); selectStep(sc.id, s.id);
    s.exec.performedBy = 'Test Person'; signStep('opSign');
    const out = JSON.parse(JSON.stringify(s)); sc.steps.pop(); selectDoc(); return out;
  });
  assert.equal(st.exec.opSign.name, 'Test Person');
  assert.ok(st.exec.opSign.time && st.exec.start && st.exec.end);
  assert.equal(st.status, 'done');
});

test('a saved project comes back unchanged', async () => {
  await open(example);
  const first = await save();
  await open({ name: 'again.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(first)) });
  assert.deepEqual(await save(), first);
});

test('a file from somewhere else is refused and the open project is kept', async () => {
  const kept = await page.evaluate(() => JSON.stringify(state));
  const refused = page.waitForEvent('dialog');
  await page.setInputFiles('#loadfile', { name: 'other.json', mimeType: 'application/json', buffer: Buffer.from('{"hello":1}') });
  assert.match((await refused).message(), /Could not load file/);
  assert.equal(await page.evaluate(() => JSON.stringify(state)), kept);
});

test('the printed procedure has every step', async () => {
  const [text, titles] = await page.evaluate(() => {
    buildPrint();
    return [document.getElementById('printsrc').textContent, state.sections.flatMap((s) => s.steps.map((x) => x.title))];
  });
  for (const t of titles) assert.ok(text.toLowerCase().includes(t.toLowerCase()), t);
});

test('typed text is shown as text, never run as code', async () => {
  const found = await page.evaluate(() => {
    const keep = JSON.stringify(state), bad = '<img src="x-test">', sc = state.sections[0], st = sc.steps[0];
    state.meta.title = sc.title = st.title = bad; st.lines = [bad]; st.parts = [{ type: 'Part', name: bad, pn: bad, qty: '1', link: '' }];
    let n = 0; const count = () => { n += document.querySelectorAll('img[src="x-test"]').length; };
    selectDoc(); count(); selectBOM(); count(); selectStep(sc.id, st.id); count(); buildPrint(); count();
    state = JSON.parse(keep); selectDoc(); buildPrint(); return n;
  });
  assert.equal(found, 0);
});

test('no errors on the page', () => assert.deepEqual(errors, []));
