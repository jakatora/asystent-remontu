// QA_MOSAIC=1. Verify measured sheets, carton hints and price conversion.
const assert = require('node:assert/strict');
module.exports = async function mosaic(page, shot) {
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
  const id = 'store:castorama:3663602238423';
  const iznik = 'store:leroymerlin:94484245';
  const input = el('find-product');
  try {
    await tap('Dalej');
    await wait(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-kuchnia');
    await click('designer-create-submit');
    await tap('Materiały');
    await input.fill('3663602238423');
    await check('sheet', 'finish-tile:' + id);
    await tap('Produkty');
    await input.fill('3663602238423');
    await check('product', 'floor-' + id);
    assert.match(await el('shop-card-' + id).innerText(), /27,98 zł \/ szt/);
    await click('add-good-' + id);
    await input.fill('5901771100409');
    await check('unconfirmed', 'shop-card-store:castorama:5901771100409');
    assert.match(
      await el('shop-card-store:castorama:5901771100409').innerText(),
      /potwierdź dostępność w sklepie/i
    );
    await input.fill(
      'https://www.leroymerlin.pl/produkty/gres-szkliwiony-color-vibe-graphite-mat-59-8x59-8-gat-i-cersanit-78157343.html'
    );
    await click('measure-store:leroymerlin:78157343');
    await check('assumed', 'tile-hint');
    assert.match(await el('tile-hint').innerText(), /Przyjmij w cm/);
    await click('tile-hint');
    assert.equal(await el('tile-value-0').inputValue(), '59,8');
    assert.equal(await el('tile-value-2').inputValue(), '');
    await input.fill('3663602321996');
    await check('anatolia', 'shop-card-store:castorama:3663602321996');
    assert.match(await el('shop-card-store:castorama:3663602321996').innerText(), /43,98 zł \/ szt/);
    await input.fill('3663602321415');
    await check('conflict', 'carton-restriction');
    assert.match(await el('carton-restriction').innerText(), /Niespójne/);
    await input.fill('5900199232297');
    await check('local', 'shop-card-store:castorama:5900199232297');
    assert.match(await el('shop-card-store:castorama:5900199232297').innerText(), /stacjonarnym/);
    await click('add-good-store:castorama:5900199232297');
    await input.fill(
      'https://www.leroymerlin.pl/produkty/cerames-plytki-iznik-20-20-cm-timur-opakowanie-12-szt-0-48-m2-plytki-ceramiczne-z-orientalnymi-motywami-94484245.html'
    );
    await click('measure-' + iznik);
    await check('hint', 'tile-hint');
    await click('tile-hint');
    for (const [index, text] of ['20', '20', '0,48'].entries())
      assert.equal(await el('tile-value-' + index).inputValue(), text);
    await click('tile-price-area');
    await el('measure-price').fill('124,99');
    await check('price', 'tile-price-converted');
    assert.match(await el('tile-price-converted').innerText(), /60,00 zł/);
    await click('tile-price-unit');
    assert.equal(await el('measure-price').inputValue(), '');
    await tap('Zakupy');
    await click('measure-saved-' + id);
    await click('measure-target-floor');
    await check('amount', 'measure-result');
    assert.match(await el('measure-result').innerText(), /134 szt/);
    await click('measure-apply');
    await wait(1000);
    await check('applied', 'selected-surface-quantity');
    assert.match(await el('selected-surface-quantity').innerText(), /134 szt/);
    await click('open-cut-plan');
    await check('grout', 'mosaic-rate');
    await el('mosaic-rate').fill('-1');
    assert.match(await el('mosaic-amount').innerText(), /Podaj/);
    await el('mosaic-rate').fill('1,2');
    assert.match(await el('mosaic-amount').innerText(), /12,96 kg/);
    await check('dose', 'mosaic-amount');
    await click('cut-grout-graphite');
    await check('graphite', 'cut-grout-product');
    await click('cut-save');
    await wait(950);
    await check('preview', 'open-cut-plan');
    await page.reload();
    await tap('Zakupy');
    const popup = page.waitForEvent('popup', { timeout: 10000 });
    await tap('Eksportuj kosztorys');
    const print = await popup;
    await print.getByText(/Altea/).first().waitFor({ timeout: 8000 });
    const body = await print.locator('body').innerText();
    assert.match(body, /134\s*szt/);
    assert.match(body, /3\s?749,32/);
    assert.match(body, /037 grafitowy/);
    await print.close();
    await check('final');
    await click('room-orders');
    await check('orders', 'mark-5900199232297');
    assert.match(await page.locator('body').innerText(), /Ustal odbiór lub transport w sklepie/);
    assert.match(await page.locator('body').innerText(), /Tylko w sklepie stacjonarnym/);
    await click('mark-5900199232297');
    await wait(600);
    assert.doesNotMatch(await page.locator('body').innerText(), /Ustal odbiór lub transport w sklepie/);
  } catch (e) {
    await shot('failed');
    console.log((await page.locator('body').innerText()).slice(-660));
    throw e;
  }
};
