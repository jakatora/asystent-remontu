// QA_BR_TILES=1. Use real Brico cards, leave unobserved prices blank.
const assert = require('node:assert/strict');
module.exports = async function brTiles(page, shot) {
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
  const id = 'store:bricomarche:plytka-scienna-metro-black-10-x-20-cm-gat-i';
  const grey = 'store:bricomarche:gres-szkliwiony-taigo-silver-60-x-60-cm-rektyfikowany-cerrad';
  const input = el('find-product');
  try {
    await tap('Dalej');
    await wait(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-kuchnia');
    await click('designer-create-submit');
    await tap('Materiały');
    await tap('Produkty');
    await input.fill('8436589873957');
    await check('tile', 'wall-' + id);
    assert.equal(await el('floor-' + id).count(), 0);
    await click('add-good-' + id);
    await input.fill('5903313347426');
    await check('silver', 'floor-' + grey);
    await click('add-good-' + grey);
    await tap('Zakupy');
    await click('measure-saved-' + id);
    await el('measure-only-wall').waitFor({ timeout: 7000 });
    await click('measure-side-north');
    assert.match(await el('measure-result').innerText(), /opak.*Brak ceny/);
    await check('measure');
    await click('measure-apply');
    await wait(950);
    assert.match(await el('selected-surface-quantity').innerText(), /Ściana · Północ · 8,04 m² · 9 opak/);
    await check('applied');
    await page.reload();
    await tap('Zakupy');
    await click('measure-saved-' + grey);
    await click('measure-target-floor');
    await check('rounded');
    assert.match(await page.locator('body').innerText(), /59,7×59,7 cm z tabeli/);
    await click('measure-apply');
    await wait(900);
    assert.match(await el('selected-surface-quantity').innerText(), /Podłoga · 10,80 m² · 7 opak/);
    await check('floor', 'selected-surface-quantity');
    await page.reload();
    await tap('Zakupy');
    const popup = page.waitForEvent('popup', { timeout: 10000 });
    await tap('Eksportuj kosztorys');
    const print = await popup;
    await print
      .getByText(/METRO BLACK/)
      .first()
      .waitFor({ timeout: 8000 });
    const body = await print.locator('body').innerText();
    assert.match(body, /Taigo silver/);
    await print.close();
    await check('final');
  } catch (e) {
    await shot('failed');
    console.log((await page.locator('body').innerText()).slice(-660));
    throw e;
  }
};
