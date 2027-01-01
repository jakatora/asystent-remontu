const assert = require('node:assert/strict');
module.exports = async function testTileSize(page, shot) {
  const tap = (t) =>
    page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 8000 });
  const el = (id) => page.getByTestId(id).first();
  const click = (id) => el(id).click({ timeout: 8000 });
  const check = async (label, id = 'tile-sizes') => {
    await el(id).evaluate((n) => n.scrollIntoView({ block: 'center' }), undefined, { timeout: 8500 });
    await shot(label);
    assert(
      await page.evaluate(
        () =>
          document.body.scrollWidth <= innerWidth + 1 &&
          [...document.querySelectorAll('[data-testid="tile-sizes"]')].every(
            (e) => e.scrollWidth <= e.clientWidth + 1
          )
      )
    );
  };
  const n = async () => Number((await el('ready-product-count').innerText()).match(/\d+/)?.[0] ?? 0);
  const field = el('find-product');
  try {
    await tap('Dalej');
    await page.waitForTimeout(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-lazienka');
    await click('designer-create-submit');
    await tap('Materiały');
    await field.fill('czarne płytki do łazienki');
    await check('formats');
    const all = await n();
    assert(all >= 119);
    await click('tile-size-60x120');
    await check('nominal');
    const count = await n();
    assert(count >= 54 && count < all);
    const actual = el('actual-size-tile:store:castorama:5063022738301');
    if (!(await actual.count()))
      await page
        .getByText(/^Więcej wykończeń/)
        .first()
        .click({ timeout: 5000 });
    await check('actual', 'actual-size-tile:store:castorama:5063022738301');
    assert.match(await actual.innerText(), /59,7 × 119,7 cm/);
    await click('exact-tile-size');
    assert.equal(await actual.count(), 0);
    await check('exact', 'exact-tile-size');
    assert((await n()) < count && (await n()) >= 51);
    await click('remove-tile-size');
    assert.equal(await n(), all);
    assert.equal(await field.inputValue(), 'czarne płytki do łazienki');
    for (const size of ['120 × 60 cm', '60/120', '60 na 120 cm', '1200x600 mm', '0,60 × 1,20 m']) {
      await field.fill('czarna płytka ' + size);
      await page.getByText('60 × 120 cm', { exact: true }).first().waitFor({ timeout: 4000 });
      assert.equal(await n(), count);
    }
    await check('meters');
    await field.fill('czarna płytka (60 na 120 cm) do łazienki');
    assert.equal(await n(), count);
    await click('remove-tile-size');
    assert.equal(await field.inputValue(), 'czarna płytka do łazienki');
    assert.equal(await n(), all);
    await field.fill('czarna płytka 118x502');
    await check('absent');
    assert.equal(await n(), 0);
    await click('remove-tile-size');
    await click('tile-size-60x60');
    await check('square');
    await click('finish-solace-black-60');
    await check('selected', 'selected-surface-quantity');
    await page.reload();
    await tap('Materiały');
    await check('restored', 'selected-surface-quantity');
  } catch (e) {
    await shot('failed');
    console.log((await page.locator('body').innerText()).slice(-800));
    throw e;
  }
};
