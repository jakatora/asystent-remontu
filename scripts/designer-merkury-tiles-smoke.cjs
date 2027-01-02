// QA_MK_TILES=1. Check the purchasable unit end-to-end including Polish article search.
const assert = require('node:assert/strict');
module.exports = async function merkuryTiles(page, shot) {
  const tap = (t) =>
    page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 8000 });
  const el = (id) => page.getByTestId(id).first();
  const click = (id) => el(id).click({ timeout: 8000 });
  const wait = (ms) => page.waitForTimeout(ms);
  const check = async (name, id) => {
    if (id)
      await el(id).evaluate((node) => node.scrollIntoView({ block: 'center' }), undefined, { timeout: 8000 });
    await wait(550);
    assert(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth + 1), 'width overflow');
    await shot(name);
  };
  const id = 'store:merkurymarket:';
  const live = page.viewportSize().width === 390;
  const input = el('find-product');
  const search = async (sku, term = sku) => {
    await input.fill(term);
    const card = el('shop-card-' + id + sku);
    await card.waitFor({ timeout: 8000 });
    return card;
  };
  try {
    await tap('Dalej');
    await wait(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-kuchnia');
    await click('designer-create-submit');
    await tap('Materiały');
    await tap('Produkty');
    await search('225979');
    await check('conflict', 'carton-restriction');
    assert.match(await el('carton-restriction').innerText(), /1,42 m².+1,44 m²/);
    assert.equal(await el('measure-' + id + '225979').count(), 0);
    const wall = await search('138237', '3512784');
    await check('carmina', 'wall-' + id + '138237');
    assert.match(await wall.innerText(), /134,82 zł/);
    assert.equal(await el('floor-' + id + '138237').count(), 0);
    await click('wall-' + id + '138237');
    await check('carmina-qty', 'selected-surface-quantity');
    if (live) {
      await click('update-tile');
      await page
        .getByText(/134,82 zł \/ opak\. · bez zmian/)
        .first()
        .waitFor({ timeout: 14000 });
      await check('live', 'update-tile');
    }
    await tap('Produkty');
    const card = await search('163338', '3513431');
    assert.match(await card.innerText(), /371,80 zł \/ opak/);
    await check('box', 'carton-pieces');
    assert.match(await el('carton-pieces').innerText(), /22 szt. × 16,90 zł/);
    if (live) {
      await click('facts-' + id + '163338');
      await page
        .getByText(/Cena bez zmian · 371,80 zł/)
        .first()
        .waitFor({ timeout: 14000 });
    }
    await click('measure-' + id + '163338');
    await check('estimate', 'tile-coverage');
    assert.equal(await el('tile-value-2').inputValue(), '');
    await click('tile-coverage');
    assert.equal(await el('tile-value-2').inputValue(), '1,98');
    await el('tile-value-0').fill('29');
    assert.equal(await el('tile-value-2').inputValue(), '');
    await el('tile-value-0').fill('30');
    await click('tile-coverage');
    await check('accepted', 'tile-coverage');
    await tap('Zastosuj na ścianie');
    await check('result', 'selected-surface-quantity');
    assert.match(await el('selected-surface-quantity').innerText(), /18 opak\. · 6692,40\szł/);
    assert.match(await el('selected-carton').innerText(), /18 opak. × 22 szt. = 396 szt./);
    await wait(850);
    await page.reload();
    await tap('Zakupy');
    await click('cost-group-sciany');
    const text = await page.locator('body').innerText();
    assert.match(text, /Diamand Black Small/);
    assert.match(text, /371,80/);
    assert.match(text, /396 szt/);
    await check('shopping', 'cost-group-sciany');
    await tap('Materiały');
    await tap('Produkty');
    await search('224440');
    await click('measure-' + id + '224440');
    await check('single', 'tile-coverage');
    await click('tile-coverage');
    assert.equal(await el('tile-value-2').inputValue(), '0,08555');
    await tap('Zastosuj na ścianie');
    await check('by-unit', 'selected-surface-quantity');
    assert.match(await el('selected-surface-quantity').innerText(), /szt/);
    if (live) {
      await click('update-tile');
      await page
        .getByText(/34,90 zł \/ szt\. · bez zmian/)
        .first()
        .waitFor({ timeout: 14000 });
    }
    await tap('Produkty');
    for (const [sku, seller] of [
      ['97094202', 'Mexen PL'],
      ['94993749', 'Lux Mosaic PL'],
    ]) {
      await input.fill(sku);
      const key = 'store:leroymerlin:' + sku;
      const choice = el('shop-card-' + key);
      await choice.waitFor({ timeout: 8000 });
      assert.ok((await choice.innerText()).includes('tylko online · ' + seller));
      await click('add-good-' + key);
    }
    await search('151807');
    await click('add-good-' + id + '151807');
    await tap('Zakupy');
    await click('room-orders');
    const pendingStock = page
      .getByText('Potwierdź dostępność i koszt dostawy w sklepie', { exact: true })
      .first();
    await pendingStock.waitFor({ timeout: 8000 });
    await pendingStock.evaluate((n) => n.scrollIntoView({ block: 'center' }));
    await check('stock');
    await click('order-pickup');
    await check('pickup', 'order-pickup');
    const basket = await page.locator('body').innerText();
    assert.match(basket, /Oferty tylko online wymagają osobnej wysyłki/);
    assert.match(basket, /Leroy Merlin · Lux Mosaic PL/);
    assert.match(basket, /Leroy Merlin · Mexen PL/);
    await page
      .getByText('Leroy Merlin · Mexen PL', { exact: true })
      .first()
      .evaluate((n) => n.scrollIntoView({ block: 'center' }));
    await check('sellers');
  } catch (e) {
    await shot('failed');
    console.log((await page.locator('body').innerText()).slice(-660));
    throw e;
  }
};
