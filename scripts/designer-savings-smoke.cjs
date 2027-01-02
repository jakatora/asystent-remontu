// QA_TILE_SAVINGS=1. Use real SKUs and compare a shared surface budget.
const assert = require('node:assert/strict');
module.exports = async function tileSavings(page, shot) {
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
  const prefix = 'store:leroymerlin:';
  const input = el('find-product');
  try {
    await tap('Dalej');
    await wait(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-lazienka');
    await click('designer-create-submit');
    // The creation screen also has a "Pokój" room type during navigation.
    await page.getByText('Materiały', { exact: true }).first().waitFor({ state: 'visible' });
    await el('designer-create-submit').waitFor({ state: 'hidden' });
    await tap('Pokój');
    await el('room-size-0').fill('3,20');
    await tap('Zastosuj zmiany');
    await tap('Materiały');
    await input.fill('czarna płytka');
    await click('finish-solace-black-60');
    await click('cheaper-tiles');
    await check('savings', 'cheaper-tiles');
    const deltas = page.locator('[data-testid^="tile-delta-"]');
    const getValues = async () =>
      (await deltas.allInnerTexts()).map((s) => {
        assert.match(s, /mniej za płytki/);
        return Number(
          s
            .match(/[\d ]+,\d+/)[0]
            .replaceAll(' ', '')
            .replace(',', '.')
        );
      });
    const first = await getValues();
    assert.ok(first.length > 1);
    assert.deepEqual(
      first,
      first.slice().sort((a, b) => b - a)
    );
    await tap('Domyślnie');
    await tap('Ściany');
    await tap('Północ');
    await click('finish-solace-black-60');
    await check('shared', 'selected-surface-quantity');
    assert.match(await el('selected-surface-quantity').innerText(), /11 opak/);
    await click('cheaper-tiles');
    await check('shared-savings', 'cheaper-tiles');
    assert.ok((await getValues()).length > 1);
    assert.match(await deltas.first().innerText(), /Po zmianie.*za [\d ]+,\d\d\s+zł/);
    await check('shared-card', await deltas.first().getAttribute('data-testid'));
    await input.fill('94484245');
    await page.getByText('Tańsze płytki · 0', { exact: true }).waitFor({ state: 'visible', timeout: 8000 });
    assert.equal(await deltas.count(), 0);
    await check('no-cheaper', 'cheaper-tiles');
    assert.equal(await page.getByText('Produkty ze sklepów', { exact: true }).count(), 0);
    await tap('Wyczyść filtry');
    await page
      .getByText(/^Gotowe do użycia · /)
      .first()
      .waitFor({ state: 'visible', timeout: 8000 });
    assert.equal(await input.inputValue(), '');
    await input.fill('94484245');
    await check('wall', 'finish-tile:' + prefix + '94484245');
    await click('finish-tile:' + prefix + '94484245');
    await check('wall-qty', 'selected-surface-quantity');
    assert.match(await el('selected-surface-quantity').innerText(), /16 opak\. · 4080,00\szł/);
    await tap('Podłoga');
    await input.fill('78157343');
    await check('real', 'finish-tile:' + prefix + '78157343');
    const cents = async () => {
      const match = (await page.locator('body').innerText()).match(/Suma częściowa · ([\d ]+,\d\d) zł/);
      assert.ok(match);
      return Number(match[1].replace(/\D/g, ''));
    };
    const previous = await cents();
    const diff = (await el('tile-delta-tile:' + prefix + '78157343').innerText()).match(
      /([\d ]+,\d\d) zł mniej/
    );
    assert.ok(diff);
    await click('finish-tile:' + prefix + '78157343');
    await check('used', 'selected-surface-quantity');
    assert.match(await el('selected-surface-quantity').innerText(), /8 opak\. · 769,52\szł/);
    assert.equal(previous - (await cents()), Number(diff[1].replace(/\D/g, '')));
    await tap('Produkty');
    await input.fill('76963217');
    await check('archive', 'tile-reference');
    const old = el('shop-card-' + prefix + '76963217');
    assert.match(await old.innerText(), /Brak ceny/);
    assert.match(await old.innerText(), /LUX MOSAIC/);
    await input.fill('82743063');
    await click('measure-' + prefix + '82743063');
    await check('sheets', 'tile-coverage');
    await click('tile-coverage');
    assert.equal(await el('tile-value-2').inputValue(), '0,09');
    await page.reload();
    await tap('Zakupy');
    await click('cost-group-podloga');
    await check('saved', 'cost-group-podloga');
    assert.match(await page.locator('body').innerText(), /769,52 zł/);
  } catch (e) {
    await shot('failed');
    console.log((await page.locator('body').innerText()).slice(-660));
    throw e;
  }
};
