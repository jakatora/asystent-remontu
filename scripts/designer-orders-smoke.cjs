// An isolated user journey. Synthetic postcodes select public delivery zones, no outside order.
const assert = require('node:assert/strict');
module.exports = async function orders(page, shot) {
  const tap = (t) => page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 7500 });
  const test = (id) => page.getByTestId(id);
  const click = (id) => test(id).click({ timeout: 8300 });
  const body = () => page.locator('body').innerText();
  const wait = (t) => page.getByText(t).first().waitFor({ timeout: 5500 });
  const scroll = async (id) => test(id).scrollIntoViewIfNeeded({ timeout: 5500 });
  const check = async (label) => {
    await shot(label);
    assert.ok(
      await page.locator('body').evaluate((b) => b.scrollWidth <= window.innerWidth + 1),
      'Document overflow'
    );
  };
  try {
    await page
      .context()
      .grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(page.url()).origin });
    await tap('Dalej');
    await page.waitForTimeout(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-lazienka');
    await click('designer-create-submit');
    await tap('Materiały');
    await test('find-product').fill('czarna płytka');
    await click('finish-solace-black-60');
    await page.getByLabel('Wróć do pomieszczeń').first().click({ timeout: 7000 });
    await wait('Zakupy z pokoi');
    await check('list');
    await tap('Duplikuj');
    await tap('Zakupy');
    await check('editor');
    await click('room-orders');
    await wait('Odbiór własny');
    await check('first');
    await click('select-all-rooms');
    await wait(/Po połączeniu · 10 → 9/);
    await test('orders-zip').fill('30020');
    await wait('Kraków');
    await scroll('orders-zip');
    await check('ambiguous');
    await click('area-Kraków');
    await wait(/Dostawa wg cennika · 45,00/);
    await scroll('orders-total');
    await check('together');
    await scroll('mark-151995');
    await check('tile');
    const total = await test('orders-total').innerText();
    await click('orders-share');
    await wait(/Skopiowano pozostałe zakupy/);
    const pasted = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(pasted, /9 opak[.]/);
    assert.ok(!pasted.includes('30-020'));
    await click('mark-151995');
    await wait(/Odhaczone · 1/);
    assert.notEqual(await test('orders-total').innerText(), total);
    await click('orders-all');
    assert.equal(await test('mark-151995').getAttribute('aria-checked'), 'true');
    await scroll('mark-151995');
    await check('done');
    await page.waitForTimeout(400);
    await page.reload();
    await wait(/Odhaczone · 1/);
    await click('orders-all');
    await click('mark-151995');
    await test('orders-zip').fill('30001');
    await wait(/Dostawa wg cennika · 45,00/);
    assert.equal(await test('orders-total').innerText(), total);
    await click('order-pickup');
    // The primer is now sold by DRAGON online. Pickup cannot turn a separate
    // marketplace shipment into a free trip to the store.
    await wait(/Oferty tylko online wymagają osobnej wysyłki/);
    assert.match(await body(), /Grupy bez wyceny dostawy · 1/);
    assert.match(await body(), /Castorama · DRAGON/);
    const primer = 'mark-5903649007612';
    await scroll(primer);
    await check('online-seller');
    await click(primer);
    await wait(/Odhaczone · 1/);
    await wait(/Dostępność odbioru sprawdź w sklepie/);
    assert.ok(!(await body()).includes('Grupy bez wyceny dostawy'));
    await scroll('orders-total');
    await check('pickup');
    await tap('Bez ceny 2');
    await tap('Uzupełnij cenę');
    await test('order-price').fill('12,345');
    assert.equal(await test('apply-order-price').count(), 0);
    await test('order-price').fill('12,50');
    await scroll('apply-order-price');
    await check('price');
    await click('apply-order-price');
    await wait('Bez ceny 1');
    await tap('Bez ceny 1');
    await tap('Uzupełnij cenę');
    await test('order-price').fill('10');
    await click('apply-order-price');
    await wait('Produkty do odbioru');
    await scroll('orders-total');
    await check('complete');
    await tap('Wyczyść');
    await wait('Zaznacz pokoje, żeby przygotować listę zakupów.');
    await check('empty');
    await click('back-orders');
    await wait('Zakupy z pokoi');
    await click('designer-orders');
    await wait('Zaznacz pokoje, żeby przygotować listę zakupów.');
    await page.goto(new URL('/renovation-basket', page.url()).href);
    await wait('Zakupy z projektanta wnętrz');
    await check('basket');
    await tap('Zakupy z projektanta wnętrz →');
    await wait('Zaznacz pokoje, żeby przygotować listę zakupów.');
  } catch (e) {
    await shot('failed');
    console.log((await body()).slice(0, 840));
    throw e;
  }
};
