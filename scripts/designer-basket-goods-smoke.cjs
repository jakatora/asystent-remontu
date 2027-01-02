// QA_BASKET_GOODS=1. Use real local offers with all remote search requests disabled.
const assert = require('node:assert/strict');
module.exports = async function check(page, shot) {
  const tap = (text) =>
    page.getByText(text, { exact: true }).filter({ visible: true }).first().click({ timeout: 8500 });
  const el = (id) => page.getByTestId(id).first();
  const click = (id) => el(id).click({ timeout: 8500 });
  const read = async (id) => (await el(id).innerText({ timeout: 8000 })).replace(/\s+/g, ' ');
  const focus = async (id, file) => {
    await el(id).waitFor({ timeout: 8500 });
    await el(id).evaluate((node) => node.scrollIntoView({ block: 'center' }));
    await shot(file);
    assert.ok(await page.locator('body').evaluate((b) => b.scrollWidth <= window.innerWidth + 1), file);
    assert.ok(await el(id).evaluate((n) => n.scrollWidth <= n.clientWidth + 1), file);
  };
  const costly = 'store:bricomarche:mlotowiertarka-sds-plus-800w-dewalt';
  const drill = '5035048546925';
  const cheap = 'store:castorama:' + drill;
  const shears = '5902062010339';
  const second = 'store:castorama:' + shears;
  try {
    await tap('Dalej');
    await page.waitForTimeout(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-pokoj');
    await click('designer-create-submit');
    await tap('Materiały');
    await tap('Produkty');
    await page.route('**/designer/products**', (route) => route.abort());
    await el('find-product').fill(drill);
    await click('add-good-' + costly);
    await click('add-good-' + costly);
    await focus('edit-quantity-' + costly, 'drill');
    await el('find-product').fill(shears);
    await click('add-good-' + second);
    await tap('Zakupy');
    await click('plan-basket');
    await focus('basket-option-0', 'tools');
    assert.match(await read('basket-saving-0'), /190,99 zł mniej za produkty/);
    const original = await read('basket-baseline');
    const proposed = await read('basket-option-0');
    assert.match(proposed, /EAN 5035048546925.*Bricomarché · 2 szt.*Castorama · 2 szt/);
    assert.match(proposed, /EAN 5902062010339.*Castorama · 1 szt.*Bricomarché · 1 szt/);
    await focus('basket-option-1', 'shop');
    assert.match(await read('basket-option-1'), /Mniej sklepów/);
    await click('basket-apply-0');
    await click('plan-basket');
    const changed = await read('basket-baseline');
    assert.notEqual(changed, original);
    await focus('basket-baseline', 'selected');
    await click('close-planner');
    await page.keyboard.press('Control+z');
    await click('plan-basket');
    assert.equal(await read('basket-baseline'), original);
    await click('basket-apply-0');
    await page.waitForTimeout(1200);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.getByText('Zakupy', { exact: true }).first().waitFor({ timeout: 45000 });
    await tap('Zakupy');
    await click('plan-basket');
    assert.equal(await read('basket-baseline'), changed);
    await click('close-planner');
    await tap('Materiały');
    await tap('Produkty');
    await el('find-product').fill(drill);
    await focus('edit-quantity-' + cheap, 'saved');
    assert.equal(await el('edit-quantity-' + costly).count(), 0);
    await click('edit-quantity-' + cheap);
    assert.equal(await el('quantity-' + cheap).inputValue(), '2');
  } catch (e) {
    console.log((await page.locator('body').innerText()).slice(-1400));
    await shot('failed');
    throw e;
  }
};
