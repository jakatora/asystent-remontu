// QA_WITHDRAWN=1. Restore a legacy material in a new room in an isolated browser context.
const assert = require('node:assert/strict');
module.exports = async function withdrawn(page, shot) {
  const tap = (t) =>
    page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 8000 });
  const el = (id) => page.getByTestId(id).first();
  const click = (id) => el(id).click({ timeout: 8000 });
  const body = () => page.locator('body').innerText();
  const show = async (locator, name) => {
    await locator.evaluate((node) => node.scrollIntoView({ block: 'center' }), undefined, { timeout: 7500 });
    await shot(name);
    assert(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth + 1));
  };
  try {
    await tap('Dalej');
    await page.waitForTimeout(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-kuchnia');
    await click('designer-create-submit');
    await tap('2D');
    await page.waitForTimeout(900);
    // Let the app write its own pagehide checkpoint, then simulate opening a room
    // saved before the supplier discontinued this SKU. Only this test room is touched.
    await page.evaluate(() => {
      const id = location.pathname.split('/').pop();
      if (!id?.startsWith('dsn_')) throw Error('Missing new room id ' + id);
      const key = 'room-designer.pending.v1.' + id;
      window.addEventListener(
        'pagehide',
        () => {
          const saved = JSON.parse(localStorage.getItem(key));
          if (saved?.id !== id) throw Error('Missing local room checkpoint');
          saved.floorMaterialId = 'tile:store:castorama:5063022022509';
          saved.floorFinish = 'tiles';
          saved.updatedAt = new Date(Date.parse(saved.updatedAt) + 1).toISOString();
          localStorage.setItem(key, JSON.stringify(saved));
        },
        { once: true }
      );
    });
    await page.reload();
    await tap('Materiały');
    await show(el('selected-surface-quantity'), 'material');
    assert.match(await body(), /Produkt wycofany/);
    await tap('Zakupy');
    await click('room-orders');
    const line = el('mark-5063022022509');
    await show(page.getByText(/Oferta wycofana/).first(), 'retired');
    assert.match(await body(), /wybierz zamiennik/i);
    await click('order-pickup');
    await show(el('order-pickup-notice'), 'pickup');
    assert.match(await el('order-pickup-notice').innerText(), /Zamień wycofane produkty/);
    assert.doesNotMatch(await body(), /Grupy bez wyceny dostawy|Potwierdź dostępność i koszt dostawy/);
    await line.click({ timeout: 8000 });
    await show(el('order-pickup-notice'), 'purchased');
    assert.doesNotMatch(await el('order-pickup-notice').innerText(), /wycofan/);
    assert.doesNotMatch(await body(), /Oferta wycofana/);
  } catch (e) {
    await shot('failed');
    console.log((await body()).slice(0, 600));
    throw e;
  }
};
