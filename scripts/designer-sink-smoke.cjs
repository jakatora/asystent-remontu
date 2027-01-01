// QA_SINK=1, with the kitchen's real starter layout. No modifications to any existing project.
const assert = require('node:assert/strict');
const path = require('node:path');
module.exports = async function sink(page, shot) {
  const tap = (t) =>
    page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 8000 });
  const el = (id) => page.getByTestId(id).first();
  const click = (id) => el(id).click({ timeout: 8000 });
  const wait = (ms) => page.waitForTimeout(ms);
  async function check(name) {
    await wait(480);
    assert.ok(
      await page.evaluate(() => document.body.scrollWidth <= window.innerWidth + 1),
      'Document overflow'
    );
    await shot(name);
  }
  async function focus(id, name) {
    await el(id).waitFor({ timeout: 8000 });
    await el(id).evaluate((node) => node.scrollIntoView({ block: 'center' }));
    await check(name);
  }
  const open = async () => {
    await tap('Meble');
    await click('sink-plan');
  };
  try {
    await tap('Dalej');
    await wait(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-kuchnia');
    await click('designer-create-submit');
    await tap('Meble');
    await focus('sink-plan', 'entry');
    await click('sink-plan');
    await check('new');
    const single = process.env.QA_SINK_SINGLE === '1';
    await click(single ? 'sink-base-238042' : 'sink-base-set-238042-0');
    await check('results');
    await el('sink-search').fill('czarny zlew');
    await click('sink-shop-leroymerlin');
    await check('leroy');
    await el('sink-search').fill('95484807');
    await focus('sink-pick-95484807', 'found');
    await click('sink-pick-95484807');
    assert.match(await el('sink-total').innerText(), single ? /928,99/ : /1466,99/);
    await check('detail');
    await focus('sink-swap', 'sketch');
    await el('sink-depth').fill('48');
    assert.match(await el('sink-issue').innerText(), /2 cm/);
    assert.ok(await el('sink-save').isDisabled());
    await check('blocked');
    await el('sink-depth').fill('60,5');
    await click('sink-save');
    await wait(900);
    await tap('2D');
    await check('floor');
    await tap('3D');
    await check('real');
    await page.reload();
    await open();
    await el('sink-depth').waitFor({ timeout: 8000 });
    assert.equal(await el('sink-depth').inputValue(), '60,5');
    assert.match(await el('sink-total').innerText(), /699,99/);
    await check('restored');
    await click('sink-swap');
    await el('sink-search').fill('144914');
    await click('sink-fitting');
    await click('sink-pick-144914');
    await click('sink-left');
    if (single) {
      assert.match(await el('sink-issue').innerText(), /ociekacz/);
      assert.ok(await el('sink-save').isDisabled());
    } else {
      assert.ok(await el('sink-save').isEnabled());
      await focus('sink-left', 'supported');
    }
    await check('drain');
    await click('sink-swap');
    await el('sink-search').fill('kitnos');
    await click('sink-shop-bricomarche');
    await click('sink-pick-zlewozmywak-kitnos-56-x-51-cm-czarny');
    assert.match(await el('sink-total').innerText(), /brak pełnej/i);
    await check('brico');
    await click('sink-swap');
    await el('sink-search').fill('5905683114677');
    await click('sink-shop-castorama');
    await click('sink-pick-5905683114677');
    await check('casto');
    await click('sink-save');
    await wait(850);
    await tap('Zakupy');
    const popup = page.waitForEvent('popup', { timeout: 10000 });
    await tap('Eksportuj kosztorys');
    const print = await popup;
    const h = print.getByRole('heading', { name: /Zlewozmywak w zabudowie/ }).first();
    await h.waitFor({ timeout: 8000 });
    const body = await print.locator('body').innerText();
    assert.match(body, /Ryga PRIMAGRAN/);
    assert.doesNotMatch(body, /95484807/);
    assert.match(body, single ? /Blat nad rzędem 80 × 60,5 cm/ : /Blat nad rzędem 240 × 60,5 cm/);
    await h.evaluate((n) => n.scrollIntoView({ block: 'start' }));
    await print.screenshot({ path: path.join(process.argv[3], 'print.png') });
    await print.close();
    await open();
    await click('sink-remove');
    await wait(850);
    await page.reload();
    await open();
    assert.ok(await el('sink-search').isVisible());
    await check('removed');
    await click('sink-close');
    await tap('Materiały');
    await tap('Produkty');
    await el('find-product').fill('95484807');
    const use = 'use-store:leroymerlin:95484807';
    await focus(use, 'catalog');
    await click(use);
    await el('sink-total').waitFor({ timeout: 8000 });
    assert.match(await el('sink-total').innerText(), /699,99/);
    await focus('sink-worktop', 'catalogFit');
    await click('sink-save');
    await wait(850);
    await page.reload();
    await open();
    await el('sink-depth').waitFor({ timeout: 8000 });
    assert.match(await el('sink-total').innerText(), /699,99/);
    await click('sink-swap');
    const sku = single ? '144923' : '32556';
    await el('sink-search').fill(sku);
    await click('sink-pick-' + sku);
    await focus('sink-depth', 'shape');
    await click('sink-save');
    await wait(850);
    await tap('2D');
    await check('shapeFloor');
    await tap('3D');
    await check('shapeReal');
  } catch (e) {
    await shot('failed');
    console.log((await page.locator('body').innerText()).slice(-800));
    throw e;
  }
};
