// QA_TILE_PRICE=pack, shop or piece. Only modifies a throwaway room in an isolated browser.
const assert = require('node:assert/strict');
module.exports = async function run(page, shot) {
  const tap = (t) =>
    page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 8000 });
  const el = (id) => page.getByTestId(id).first();
  const click = (id) => el(id).click({ timeout: 7500 });
  const read = async (id) => (await el(id).innerText({ timeout: 7500 })).replace(/\u00a0/g, ' ');
  const check = async (name, id) => {
    await el(id).evaluate((node) => node.scrollIntoView({ block: 'center' }), undefined, { timeout: 7500 });
    await page.waitForTimeout(380);
    await shot(name);
    assert(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth + 1), 'width overflow');
  };
  const input = el('find-product');
  const amount = el('pack-price');
  const save = async () => {
    await click('save-pack-price');
    await el('tile-price-dialog').waitFor({ state: 'hidden', timeout: 4500 });
    await page.waitForTimeout(300);
  };
  const quantity = 'selected-surface-quantity';
  const id = 'tile:store:castorama:5902767924603';
  const brico = 'brico-toronto-60';
  const piece = 'tile:store:castorama:5063022515650';
  try {
    await tap('Dalej');
    await page.waitForTimeout(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-lazienka');
    await click('designer-create-submit');
    await tap('Materiały');
    if (process.env.QA_TILE_PRICE === 'piece') {
      await tap('Ściany');
      await input.fill('5063022515650');
      await check('piece-list', 'price-reference-' + piece);
      await click('edit-pack-' + piece);
      await check('piece-editor', 'pack-reference');
      assert.match(await read('pack-reference'), /168,00 zł\/szt/);
      assert.equal(await amount.inputValue(), '');
      await click('copy-pack-reference');
      await check('piece-total', 'pack-price-total');
      assert.match(await read('pack-price-total'), /336,00 zł/);
      await click('pack-basis-pack');
      assert.equal(await amount.inputValue(), '');
      await click('cancel-pack-price');
      assert.match(await read('finish-' + piece), /Potwierdź cenę paczki/);
      return;
    }
    if (process.env.QA_TILE_PRICE === 'shop') {
      await input.fill('toronto super black');
      await check('shop', 'finish-' + brico);
      await click('edit-pack-' + brico);
      await click('pack-basis-area');
      assert.equal(await el('copy-pack-reference').count(), 0);
      await amount.fill('59.99');
      await check('rate', 'pack-price-total');
      assert.match(await read('pack-price-total'), /5 opak. × 86,39 zł = 431,95 zł/);
      await save();
      await check('shop-priced', 'finish-' + brico);
      assert.match(await read('finish-' + brico), /86,39 zł \/ opak\.[\s\S]*59,99 zł\/m²/);
      assert.doesNotMatch(await read('finish-' + brico), /Wybrano/);
      await tap('Filtry');
      await tap('Do 60 zł/m²');
      await check('included', 'finish-' + brico);
      await click('edit-pack-' + brico);
      assert.equal(await amount.inputValue(), '86,39');
      await amount.fill('130');
      await save();
      assert.equal(await el('finish-' + brico).count(), 0);
      await tap('Dowolna cena');
      await check('restored', 'finish-' + brico);
      assert.match(await read('finish-' + brico), /130,00 zł \/ opak\./);
      return;
    }
    await input.fill('5902767924603');
    await check('list', 'finish-' + id);
    assert.match(await read('price-reference-' + id), /224,36 zł \/ opak/);
    await click('finish-' + id);
    await check('selected', 'enter-pack-price');
    assert.match(await read(quantity), /5 opak. · Brak ceny/);
    await click('enter-pack-price');
    await check('edit', 'pack-price');
    assert.equal(await amount.inputValue(), '');
    assert.equal(await el('pack-basis-area').count(), 0);
    await click('copy-pack-reference');
    assert.equal(await amount.inputValue(), '224,36');
    await amount.fill('4,567');
    await check('invalid', 'pack-price-error');
    assert.equal(await el('save-pack-price').getAttribute('aria-disabled'), 'true');
    await amount.fill('220,50');
    await check('editor', 'pack-price-total');
    assert.match(await read('pack-price-total'), /5 opak. × 220,50 zł = 1102,50 zł/);
    await save();
    await check('priced', quantity);
    assert.match(await read(quantity), /1102,50 zł/);
    assert.equal(await el('open-substitutes').count(), 0);
    const history = async (redo) => {
      if (page.viewportSize().width <= 480)
        await page
          .getByLabel(redo ? 'Ponów' : 'Cofnij', { exact: true })
          .first()
          .click({ timeout: 5000 });
      else await page.keyboard.press(redo ? 'Control+Shift+z' : 'Control+z');
      await page.waitForTimeout(350);
    };
    await history(false);
    assert.match(await read(quantity), /Brak ceny/);
    await history(true);
    await page.waitForTimeout(900);
    await page.reload();
    await tap('Materiały');
    await check('saved', quantity);
    assert.match(await read(quantity), /1102,50 zł/);
    await click('enter-pack-price');
    await check('reset', 'reset-pack-price');
    await click('reset-pack-price');
    await el('tile-price-dialog').waitFor({ state: 'hidden', timeout: 4500 });
    await check('removed', 'open-substitutes');
    assert.match(await read(quantity), /Brak ceny/);
    await history(false);
    assert.match(await read(quantity), /1102,50 zł/);
    await tap('Zakupy');
    await click('room-orders');
    await check('basket', 'mark-5902767924603');
    const summary = (await page.locator('body').innerText()).replace(/\u00a0/g, ' ');
    assert.match(summary, /1102,50 zł/);
    assert.doesNotMatch(summary, /224,36 zł/);
  } catch (e) {
    await shot('failed');
    console.log((await page.locator('body').innerText()).slice(0, 1150));
    throw e;
  }
};
