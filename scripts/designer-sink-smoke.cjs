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
    if (process.env.QA_SINK_DELIVERY === '1') {
      const find = (value) => el('sink-search').fill(value);
      const content = async (id, pattern) => {
        await page.waitForFunction(
          ([key, source]) => {
            const node = document.querySelector('[data-testid="' + key + '"]');
            return node && new RegExp(source, 'iu').test(node.textContent.replace(/\s+/g, ' '));
          },
          [id, pattern.source],
          { timeout: 8000 }
        );
      };
      await click('sink-ship');
      await el('sink-zip').fill('00002');
      await content('sink-count', /Z wyceną dostawy · 231/);
      await focus('sink-count', 'catalog');
      await content('sink-delivery-31495', /153,99/);
      await focus('sink-card-31495', 'cheapest');
      await find('1000104');
      await content('sink-delivery-144899', /1 ?028/);
      await focus('sink-card-144899', 'national');
      await el('sink-zip').fill('30001');
      await content('sink-delivery-144899', /944/);
      await focus('sink-card-144899', 'regional');
      await find('');
      await click('sink-sets');
      await content('sink-count', /Zestawy z wyceną · 231/);
      await content('sink-set-31495', /941,00/);
      await focus('sink-set-31495', 'lowest-set');
      await find('1050004');
      await content('sink-set-140666', /Wycena koszyka/);
      await content('sink-set-140666', /1 ?415/);
      await focus('sink-card-140666', 'joint-set');
      await el('sink-zip').fill('00002');
      await find('');
      await content('sink-set-31495', /1 ?019,99/);
      await content('sink-set-31495', /5,01 zł mniej/);
      await focus('sink-card-31495', 'split-set');
      await click('sink-pick-31495');
      await content('sink-order', /2 osobne zamówienia/);
      await content('sink-order', /Oszczędzasz 5,01/);
      await focus('sink-order', 'split');
      await click('sink-swap');
      await find('BW6020');
      await content('sink-count', /Brak pełnej wyceny zestawu/);
      assert.equal(await el('sink-delivery-95870114').count(), 0);
      await focus('sink-no-sets', 'unquoted');
      await click('sink-show-singles');
      await find('1050004');
      await content('sink-delivery-140666', /648/);
      await el('sink-zip').fill('30001');
      await find('1000240');
      await content('price-delta-226113', /Staniało o 71/);
      await focus('sink-card-226113', 'drop');
      await find('1001212');
      await content('price-delta-194989', /Staniało o 101/);
      await focus('sink-card-194989', 'kit');
      await find('');
      await click('sink-with-tap');
      await click('sink-with-siphon');
      await content('sink-count', /Wyniki · 23\./);
      await focus('sink-count', 'filters');
      await find('BW6020');
      await content('sink-card-95870114', /Prima Gran/);
      await content('sink-card-95870114', /Możliwa bezpłatna/);
      await focus('sink-card-95870114', 'seller');
      await click('sink-pick-95870114');
      await content('tap-included', /Nie doliczamy drugiej/);
      assert.equal(await el('tap-open').count(), 0);
      await check('included');
      await click('sink-swap');
      await find('1050004');
      await content('sink-delivery-140666', /648/);
      await click('sink-pick-140666');
      await content('sink-order', /Wycena koszyka/);
      await content('sink-order', /1 ?415/);
      await focus('sink-order', 'joint-order');
      await click('sink-order-expand');
      await focus('sink-order-lines', 'lines');
      await click('sink-swap');
      await click('sink-with-tap');
      await find('1000240');
      await click('sink-pick-226113');
      await content('sink-order', /1 ?110/);
      await focus('sink-order', 'together');
      await click('sink-swap');
      await click('sink-with-siphon');
      await find('kitnos');
      await click('sink-pick-zlewozmywak-kitnos-56-x-51-cm-czarny');
      await el('sink-unit').fill('0');
      assert.ok(await el('sink-save').isDisabled());
      await focus('sink-unit', 'invalid');
      await el('sink-unit').fill('329,90');
      await content('sink-total', /1 ?096,90/);
      await focus('sink-unit', 'manual');
      await click('sink-save');
      await wait(1000);
      await page.reload();
      await open();
      await content('sink-total', /329,90/);
      await content('sink-total', /bez dostawy/);
      assert.equal(await el('sink-zip').inputValue(), '30-001');
      await focus('sink-unit', 'saved');
      await click('sink-close');
      await tap('Materiały');
      await tap('Produkty');
      await el('find-product').fill('1000240');
      await content('price-delta-226113', /Staniało o 71/);
      await focus('price-delta-226113', 'product-delta');
      await el('find-product').fill('1001212');
      await content('price-delta-194989', /Staniało o 101/);
      await focus('price-delta-194989', 'product-kit');
      return;
    }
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
