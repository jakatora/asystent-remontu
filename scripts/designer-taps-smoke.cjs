// QA_TAPS=1, with the kitchen's real starter layout. No modifications to any existing project.
const assert = require('node:assert/strict');
const path = require('node:path');
module.exports = async function taps(page, shot) {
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
    await click('sink-base-set-238042-0');
    await el('sink-search').fill('95484807');
    await click('sink-pick-95484807');
    await click('tap-open');
    const input = el('tap-search');
    await input.fill('czarna bateria');
    await click('tap-priced');
    await check('catalog');
    for (const shop of ['leroymerlin', 'merkurymarket', 'castorama', 'bricomarche']) {
      await click('tap-store-' + shop);
      assert.match(await el('tap-count').innerText(), /· [1-9]/);
    }
    await el('tap-max').fill('5');
    await el('tap-reset').waitFor({ timeout: 5000 });
    await check('small');
    await click('tap-reset');
    await input.fill('3663602482017');
    await focus('tap-pick-3663602482017', 'found');
    await click('tap-pick-3663602482017');
    assert.match(await el('sink-total').innerText(), /1774,99/);
    await check('chosen');
    await focus('sink-depth', 'preview');
    await click('sink-save');
    await wait(920);
    await tap('2D');
    await check('plan');
    await tap('3D');
    await check('scene');
    await page.reload();
    await open();
    await el('tap-space').waitFor({ timeout: 5500 });
    assert.match(await el('sink-total').innerText(), /1007,99/);
    await check('saved');
    await click('sink-change-base');
    await check('change');
    await click('sink-base-238042');
    await el('sink-search').waitFor({ timeout: 6000 });
    assert.equal(await el('tap-clear').count(), 0);
    await click('sink-close');
    await click('sink-plan');
    assert.match(await el('sink-total').innerText(), /1007,99/);
    await click('sink-swap');
    await el('sink-search').fill('5901736568800');
    await click('sink-pick-5901736568800');
    assert.ok(await el('sink-save').isDisabled());
    await check('bundle');
    await click('tap-remove');
    assert.ok(await el('sink-save').isEnabled());
    await click('sink-close');
    await click('sink-plan');
    await click('tap-open');
    await input.fill('5907798723539');
    await click('tap-pick-bateria-zlewozmywakowa-z-filtrem-magic-czarna-invena');
    assert.ok(await el('sink-save').isDisabled());
    await el('tap-height').fill('80');
    assert.ok(await el('sink-save').isDisabled());
    // User-provided test measurement only. Does not become a shop observation.
    await el('tap-height').fill('33,5');
    await check('manual');
    assert.match(await el('sink-total').innerText(), /1148,99/);
    await click('sink-save');
    await wait(920);
    await page.reload();
    await open();
    assert.equal(await el('tap-height').inputValue({ timeout: 6000 }), '33,5');
    await click('sink-close');
    await tap('Materiały');
    await tap('Produkty');
    await el('find-product').fill('235611');
    await focus('use-store:merkurymarket:235611', 'product');
    await click('use-store:merkurymarket:235611');
    assert.match(await el('sink-total').innerText(), /1008,99/);
    await check('direct');
    await click('sink-save');
    await wait(920);
    await tap('Zakupy');
    const popup = page.waitForEvent('popup', { timeout: 10000 });
    await tap('Eksportuj kosztorys');
    const print = await popup;
    const h = print.getByRole('heading', { name: /Zlewozmywak w zabudowie/ }).first();
    await h.waitFor({ timeout: 8000 });
    const body = await print.locator('body').innerText();
    assert.match(body, /Rea Fresh High/);
    assert.doesNotMatch(body, /MAGIC czarna/);
    await h.evaluate((n) => n.scrollIntoView({ block: 'start' }));
    await print.screenshot({ path: path.join(process.argv[3], 'print.png') });
    await print.close();
    await tap('Materiały');
    await tap('Produkty');
    await el('find-product').fill('86223891');
    const id = 'store:leroymerlin:86223891';
    await click('add-good-' + id);
    await tap('Zakupy');
    await focus('fit-saved-' + id, 'shopping');
    await click('fit-saved-' + id);
    assert.match(await el('sink-total').innerText(), /898,99/);
    await click('sink-save');
    await wait(1100);
    await page.reload();
    await open();
    assert.match(await el('sink-total').innerText(), /898,99/);
    await check('final');
    await click('tap-remove');
    assert.match(await el('sink-total').innerText(), /699,99/);
    await click('sink-save');
    await wait(900);
    await page.reload();
    await open();
    assert.equal(await el('tap-remove').count(), 0);
    await check('removed');
  } catch (e) {
    await shot('failed');
    console.log((await page.locator('body').innerText()).slice(-800));
    throw e;
  }
};
