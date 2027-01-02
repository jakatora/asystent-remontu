// QA_BASKET=1. Compare a saved bathroom with and without a delivery address.
const assert = require('node:assert/strict');
module.exports = async function basket(page, shot) {
  const tap = (t) =>
    page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 8000 });
  const el = (id) => page.getByTestId(id).first();
  const click = (id) => el(id).click({ timeout: 8000 });
  const read = async (id) => (await el(id).innerText({ timeout: 8000 })).replace(/\s+/g, ' ');
  async function frame(id, name) {
    await el(id).waitFor({ timeout: 8000 });
    await el(id).evaluate((node) => node.scrollIntoView({ block: 'center' }));
    await shot(name);
    assert(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth + 1), name);
    assert(await el(id).evaluate((n) => n.scrollWidth <= n.clientWidth + 1), name);
  }
  try {
    await tap('Dalej');
    await page.waitForTimeout(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-lazienka');
    await click('designer-create-submit');
    await tap('Zakupy');
    await frame('plan-basket', 'start');
    await click('plan-basket');
    await frame('basket-kept', 'best');
    await click('close-planner');
    await click('plan-packs');
    await click('packs-adhesive');
    await click('pack-shop-merkurymarket');
    await click('pack-apply');
    await click('plan-basket');
    const before = await read('basket-baseline');
    console.log(before, await read('basket-option-0'));
    assert.match(before, /Porównane warianty/);
    await frame('basket-baseline', 'products');
    const change = await read('basket-saving-0');
    assert.match(change, /35,00 zł mniej za produkty/);
    await click('basket-ship');
    await el('basket-zip').fill('30001');
    await frame('basket-zip', 'address');
    assert.equal(await el('basket-zip').inputValue(), '30-001');
    assert.match(await read('basket-partial'), /Brakuje pełnej wyceny/);
    await click('basket-stores-base');
    await frame('basket-details-base', 'current');
    assert.match(await read('basket-details-base'), /Dostawa do potwierdzenia/);
    assert.match(await read('basket-details-base'), /Merkury Market/);
    await frame('basket-option-0', 'choice');
    await click('basket-stores-0');
    await frame('basket-details-0', 'shops');
    assert.match(await read('basket-details-0'), /Castorama/);
    await click('basket-prices-0-0');
    await frame('basket-lines-0-0', 'prices');
    assert.match(await read('basket-lines-0-0'), /Klej Atlas Plus 25 kg.*63,98 zł/);
    await click('basket-prices-0-0');
    assert.doesNotMatch(await read('basket-option-0'), /mniej z dostawą|undefined|NaN/);
    if (await el('basket-option-1').count()) {
      await frame('basket-option-1', 'fewer');
      assert.match(await read('basket-limit'), /mniej niż/);
    }
    await click('basket-apply-0');
    await click('plan-basket');
    await frame('basket-baseline', 'applied');
    const after = await read('basket-baseline');
    assert.notEqual(after.split('Produkty')[0], before.split('Produkty')[0]);
    assert.equal(await el('basket-zip').inputValue(), '30-001');
    await click('close-planner');
    await page.keyboard.press('Control+z');
    await click('plan-basket');
    assert.equal((await read('basket-baseline')).split('Produkty')[0], before.split('Produkty')[0]);
    await click('basket-apply-0');
    await page.waitForTimeout(1200);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.getByText('Zakupy', { exact: true }).first().waitFor({ timeout: 45000 });
    await tap('Zakupy');
    await click('plan-basket');
    await frame('basket-baseline', 'reload');
    assert.equal(await read('basket-baseline'), after);
    await click('basket-no-ship');
    await frame('basket-baseline', 'pickup');
    assert.equal(await el('basket-partial').count(), 0);
    await click('close-planner');

    // Keep only adhesive pending. A single fully priced delivery is not
    // permission to call it cheaper than unquoted shops.
    if (process.env.QA_SMALL_BAGS === '1') {
      await click('plan-packs');
      await click('packs-adhesive');
      await click('pack-details');
      await el('pack-rate').fill('1,5');
      await click('pack-shop-merkurymarket');
      await click('pack-apply');
      await click('plan-basket');
      await click('basket-ship');
      await el('basket-zip').fill('00002');
      await frame('basket-bags-base', 'small-bags');
      assert.match(await read('basket-bags-base'), /98,02 zł mniej.*2 × 5 kg.*Razem 84,97 zł/);
      await el('basket-zip').fill('30001');
      assert.match(await read('basket-bags-base'), /24,02 zł mniej/);
      await click('basket-no-ship');
      assert.equal(await el('basket-bags-base').count(), 0);
      return;
    }
    await click('room-orders');
    const marks = page.locator('[data-testid^="mark-"]');
    await marks.first().waitFor({ timeout: 9000 });
    const ids = await marks.evaluateAll((nodes) => nodes.map((n) => n.getAttribute('data-testid')));
    assert.ok(ids.includes('mark-5905400658866'));
    for (const id of ids) if (id !== 'mark-5905400658866') await click(id);
    assert.equal(await marks.count(), 1);
    await page.waitForTimeout(600);
    await click('back-orders');
    await page.getByText('Zakupy', { exact: true }).first().waitFor({ timeout: 10000 });
    if (!(await el('plan-basket').isVisible())) await tap('Zakupy');
    await click('plan-basket');
    await frame('basket-baseline', 'one-fee');
    assert.match(await read('basket-baseline'), /Pełna wycena z dostawą · 1 z 4/);
    assert.match(await read('basket-option-0'), /Jedyny wariant z wycenioną dostawą.*Z dostawą · 143,98 zł/);
    assert.doesNotMatch(await read('basket-saving-0'), /mniej/);
    await click('basket-stores-0');
    await frame('basket-details-0', 'delivery');
    assert.match(await read('basket-details-0'), /Dostawa · 45,00 zł/);
    await el('basket-zip').fill('00002');
    await frame('basket-details-0', 'national');
    assert.match(await read('basket-details-0'), /Wycena koszyka z 02\.01\.2027/);
    assert.match(await read('basket-details-0'), /Dostawa · 119,00 zł/);
    assert.match(await read('basket-option-0'), /Z dostawą · 217,98 zł/);
    await el('basket-zip').fill('30001');
    assert.match(await read('basket-details-0'), /Dostawa · 45,00 zł/);
    assert.doesNotMatch(await read('basket-details-0'), /Wycena koszyka/);
    await click('close-planner');
    await click('room-orders');
    await click('mark-5905400658866');
    await page.waitForTimeout(600);
    await click('back-orders');
    await page.getByText('Zakupy', { exact: true }).first().waitFor({ timeout: 10000 });
    if (!(await el('plan-basket').isVisible())) await tap('Zakupy');
    await click('plan-basket');
    await frame('basket-complete', 'done');
    assert.equal(await el('basket-option-0').count(), 0);
    assert.equal(await el('basket-ship').count(), 0);
    await click('close-planner');
  } catch (e) {
    console.log((await page.locator('body').innerText()).slice(-1700));
    await shot('failed');
    throw e;
  }
};
