// QA_TILE_OFFERS=1. Verify retail prices before selection, measurement and a saved design.
const assert = require('node:assert/strict');
module.exports = async function tileOffers(page, shot) {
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
  const id = 'store:leroymerlin:92719971';
  const single = 'store:castorama:5063022515674';
  const wall = 'store:leroymerlin:94728177';
  const content = async () => (await page.locator('body').innerText()).replace(/\s+/g, ' ');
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
    await input.fill('94728177');
    await check('wall', 'wall-' + wall);
    assert.match(await content(), /83,83/);
    await input.fill('5063022515674');
    await check('piece', 'wall-' + single);
    assert.match(await content(), /178(?:,00)?\s*zł/);
    await input.fill('92719971');
    await check('partner', 'floor-' + id);
    assert.match(await content(), /138,59/);
    assert.match(await content(), /HISATU/i);
    await click('add-good-' + id);
    await tap('Zakupy');
    await click('measure-saved-' + id);
    await el('measure-result').waitFor({ timeout: 8000 });
    await check('quote', 'measure-result');
    const summary = (await el('measure-result').innerText()).replace(/\s+/g, ' ');
    assert.match(summary, /9 opak/);
    assert.match(summary.replace(/\s/g, ''), /1247,31/);
    await click('measure-apply');
    await wait(1000);
    await check('applied', 'selected-surface-quantity');
    assert.match(await el('selected-surface-quantity').innerText(), /Podłoga · 10,80 m² · 9 opak/);
    await page.reload();
    await tap('Zakupy');
    await page
      .getByText(/^▸ Podłoga$/)
      .first()
      .click({ timeout: 8000 });
    const saved = page.getByText(/Georgia Black High Glossy/).first();
    await saved.scrollIntoViewIfNeeded({ timeout: 8000 });
    await check('saved');
    assert.match((await content()).replace(/\s/g, ''), /1247,31/);
  } catch (e) {
    await shot('failed');
    console.log((await page.locator('body').innerText()).slice(-660));
    throw e;
  }
};
