// QA_SECTIONS=1. Use real shop card data and a fresh project in isolated browser storage.
const assert = require('node:assert/strict');
module.exports = async function check(page, shot) {
  const tap = (text) =>
    page.getByText(text, { exact: true }).filter({ visible: true }).first().click({ timeout: 7500 });
  const get = (id) => page.getByTestId(id);
  const click = (id) => get(id).click({ timeout: 7000 });
  const focus = async (id, file) => {
    await get(id).evaluate((node) => node.scrollIntoView({ block: 'center' }));
    await shot(file);
    assert.ok(
      await page.locator('body').evaluate((b) => b.scrollWidth <= window.innerWidth + 1),
      'Document overflow'
    );
  };
  const card = 'store:bricomarche:poziomica-rs-3-libelle-600-mm-maan';
  const tape = 'store:bricomarche:tasma-tynkarska-38-mm-x-50-m-blue-dolphin';
  const details = get('shop-card-' + card);
  const field = get('section-search');
  try {
    await tap('Dalej');
    await page.waitForTimeout(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-lazienka');
    await click('designer-create-submit');
    await tap('Materiały');
    await tap('Produkty');
    await tap('Bricomarché');
    await focus('department-tools', 'departments');
    await click('department-tools');
    await focus('section-list', 'tools');
    await click('section-Pomiary');
    await click('priced-only');
    await click('order-price');
    await focus('order-price', 'sorted');
    await field.fill('niewystępujący');
    assert.match(await get('shop-local').innerText(), /Brak wyników w tym dziale/);
    await field.fill('5907776919527');
    await details.waitFor({ timeout: 4000 });
    assert.match(await details.innerText(), /79,99/);
    await click('add-good-' + card);
    await click('edit-quantity-' + card);
    const q = get('quantity-' + card);
    await q.fill('0');
    assert.equal(await get('save-quantity-' + card).count(), 0);
    await q.fill('2,5');
    await focus('quantity-' + card, 'invalid');
    assert.equal(await get('save-quantity-' + card).count(), 0);
    await q.fill('3');
    assert.match(await details.innerText(), /239,97/);
    await focus('quantity-' + card, 'edit');
    await click('save-quantity-' + card);
    await focus('edit-quantity-' + card, 'saved');
    await click('all-departments');
    await click('department-supplies');
    await click('section-Folie i taśmy');
    await field.fill('taśmy blue dolphin');
    await click('add-good-' + tape);
    await click('edit-quantity-' + tape);
    await get('quantity-' + tape).fill('12');
    await click('save-quantity-' + tape);
    assert.match(await get('shop-card-' + tape).innerText(), /323,88/);
    await focus('edit-quantity-' + tape, 'tape');
    await page.waitForTimeout(650);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await tap('Materiały');
    await tap('Produkty');
    await page.route('**/designer/products**', (route) => route.abort());
    await get('find-product').fill('poziomice 600 mm MAAN');
    await get('edit-quantity-' + card).waitFor({ timeout: 9500 });
    assert.match(await details.innerText(), /239,97/);
    await focus('edit-quantity-' + card, 'reopened');
    await get('find-product').fill('5907758522936');
    await get('edit-quantity-' + tape).waitFor({ timeout: 8000 });
    assert.match(await get('shop-card-' + tape).innerText(), /323,88/);
    await focus('edit-quantity-' + tape, 'offline');
    const costly = 'store:castorama:5902115748943';
    const better = 'store:bricomarche:slupek-claso-bialy-dsm';
    await get('find-product').fill('5902115748943');
    await click('add-good-' + costly);
    await click('add-good-' + costly);
    await focus('cheaper-' + costly, 'comparison');
    assert.match(await get('shop-card-' + costly).innerText(), /taniej o 46,00 zł za 2 szt/);
    await click('cheaper-' + costly);
    assert.match(await get('shop-card-' + costly).innerText(), /taniej o 46,00 zł za 2 szt/);
    assert.match(await get('shop-card-' + better).innerText(), /taniej o 46,00 zł za 2 szt/);
    assert.equal(await get('edit-quantity-' + costly).count(), 0);
    assert.match(await get('shop-card-' + better).innerText(), /950,00 zł/);
    await focus('edit-quantity-' + better, 'changed');
    await page.reload({ waitUntil: 'domcontentloaded' });
    await tap('Materiały');
    await tap('Produkty');
    await get('find-product').fill('5902115748943');
    await get('edit-quantity-' + better).waitFor({ timeout: 8000 });
    assert.equal(await get('edit-quantity-' + costly).count(), 0);
    assert.match(await get('shop-card-' + better).innerText(), /950,00 zł/);
  } catch (err) {
    console.log((await page.locator('body').innerText()).slice(0, 2000));
    await shot('failed');
    throw err;
  }
};
