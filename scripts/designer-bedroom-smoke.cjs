// QA_BEDROOM=1. Check sleep size, frame limits, offers, transfer and persistence.
const assert = require('node:assert/strict');

module.exports = async function run(page, shot) {
  const tap = (t) =>
    page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 8000 });
  const el = (id) => page.getByTestId(id).first();
  const click = (id) => el(id).click({ timeout: 8000 });
  const wait = (ms) => page.waitForTimeout(ms);
  async function check(name, id) {
    if (id)
      await el(id).evaluate((node) => node.scrollIntoView({ block: 'center' }), undefined, { timeout: 8500 });
    await wait(550);
    assert(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth + 1), 'width overflow');
    await shot(name);
  }
  try {
    await tap('Dalej');
    await wait(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-sypialnia');
    const starter = page.viewportSize().width !== 320;
    if (!starter) await click('designer-starter');
    await click('designer-create-submit');
    await tap('Meble');
    if (starter) {
      assert.doesNotMatch(await page.locator('body').innerText(), /brakuje miejsca z przodu/i);
      await check('starter');
      await click('bed-plan');
      await el('bed-width').fill('170');
      await el('bed-length').fill('200');
      assert(await el('bed-save').isDisabled());
      await el('bed-width').fill('160');
      await check('manual');
      await click('bed-back');
    }
    await click('show-products');
    const field = el('find-furniture');
    const id = 'plan-model-merkurymarket-237969';
    if (process.env.QA_BED_DELIVERY === '1') {
      await field.fill('łóżko 160 na 200');
      await click('bed-sets');
      await click('kit-ship');
      const code = el('kit-zip');
      const read = async (n) => Number((await el(n).innerText()).replace(/[^\d,]/g, '').replace(',', '.'));
      await code.fill('00002');
      await check('destination', 'kit-zip');
      const first = page.locator('[data-testid^="plan-model-"]').first();
      assert.match(await first.innerText(), /Z dostawą · 1477,00 zł/);
      await check('winner', await first.getAttribute('data-testid'));
      await field.fill('70027674');
      assert.match(await el('plan-model-leroymerlin-70027674').innerText(), /do potwierdzenia/);
      await check('unknown', 'kit-70027674');
      await field.fill('5903855109148');
      assert.match(await el('price-delta-5903855109148').innerText(), /Podrożało o 140,00 zł/);
      assert.match(await el('plan-model-castorama-5903855109148').innerText(), /Z dostawą · 3299,00 zł/);
      await check('promo', 'kit-5903855109148');
      await field.fill('237969');
      assert.match(await el(id).innerText(), /Z dostawą · 3255,00 zł/);
      await code.fill('30020');
      await click('kit-area-małopolskie');
      assert.match(await el(id).innerText(), /Z dostawą · 3156,00 zł/);
      await check('choice', 'kit-area-Kraków');
      await click('kit-area-Kraków');
      assert.match(await el(id).innerText(), /Z dostawą · 3057,00 zł/);
      await code.fill('30001');
      assert.match(await el(id).innerText(), /Z dostawą · 3057,00 zł/);
      await check('city', 'kit-237969');
      await code.fill('00002');
      await click(id);
      if (starter) await click('replace-bed-0');
      assert.equal(await read('kit-delivery-total'), 3255);
      await el('model-field-3').fill('2400');
      assert.equal(await read('kit-delivery-total'), 3356);
      await el('model-field-3').fill('2299');
      await check('preview', 'kit-delivery-total');
      await click('fixture-apply');
      await el('fixture-apply').waitFor({ state: 'hidden', timeout: 5500 });
      await tap('Materac i stelaż');
      assert.equal(await read('bed-total'), 3255);
      await check('summary', 'kit-delivery-total');
      await click('bed-back');
      await tap('Gotowe');
      await wait(900);
      await page.reload();
      await tap('Zakupy');
      await click('room-orders');
      await el('orders-zip').waitFor({ timeout: 9000 });
      await wait(400);
      assert.equal(await el('orders-zip').inputValue(), '00-002');
      await check('orders', 'orders-total');
      const before = await read('orders-total');
      await el('orders-zip').fill('30001');
      await wait(300);
      assert.equal(before - (await read('orders-total')), 198);
      await check('orders-city', 'orders-total');
      await el('orders-zip').fill('30020');
      await click('area-małopolskie');
      await wait(500);
      await page.reload();
      await el('orders-zip').waitFor({ timeout: 8500 });
      await wait(350);
      assert.equal(await el('orders-zip').inputValue(), '30-020');
      assert.equal(before - (await read('orders-total')), 99);
      await check('orders-saved', 'orders-zip');
      return;
    }
    if (process.env.QA_BED_QUOTE === '1') {
      await field.fill('łóżko 160 na 200');
      await click('bed-sets');
      const models = page.locator('[data-testid^="plan-model-"]');
      await models.first().waitFor({ timeout: 8000 });
      const cards = await models.allInnerTexts();
      const totals = cards.map((t) => Number(t.match(/Zestaw · ([0-9,]+) zł/)?.[1].replace(',', '.')));
      assert(totals.length > 1 && totals.every((n) => n > 0));
      assert.deepEqual(
        totals,
        [...totals].sort((a, b) => a - b)
      );
      await check('compared', await models.first().getAttribute('data-testid'));
      const included = page.viewportSize().width === 390;
      const sku = included ? '5903855109148' : '237969';
      await field.fill(sku);
      await check('single', 'kit-' + sku);
      await click(included ? 'plan-model-castorama-' + sku : id);
      const full = included ? 3299 : 3057;
      assert.match(await el('kit-total').innerText(), new RegExp(String(full)));
      await check('kit', 'kit-preview');
      if (starter) await click('replace-bed-0');
      await click('fixture-apply');
      await el('fixture-apply').waitFor({ state: 'hidden', timeout: 5500 });
      await tap('Materac i stelaż');
      assert.match(await el('bed-total').innerText(), new RegExp(String(full)));
      assert.equal(await el('bed-cheapest').count(), 0);
      assert.equal(await el('bed-open-mattress').count(), included ? 0 : 1);
      await check('installed');
      await click('bed-back');
      await tap('Gotowe');
      await wait(1000);
      await page.reload();
      await tap('Meble');
      await click('bed-plan');
      assert.match(await el('bed-total').innerText(), new RegExp(String(full)));
      await check('kit-saved');
      return;
    }
    await field.fill('łóżko 160 na 200 Tao');
    await el(id).waitFor({ timeout: 9000 });
    await click('limit-size');
    await el('max-size-0').fill('160');
    assert.equal(await el(id).count(), 0);
    await el('max-size-0').fill('167');
    await check('model', id);
    await click(id);
    assert.equal(await el('model-field-0').inputValue(), '166,6');
    if (starter) await click('replace-bed-0');
    await el('model-field-0').fill('155');
    await click('fixture-apply');
    await page
      .getByText(/Rama nie może być mniejsza/)
      .first()
      .waitFor({ timeout: 4000 });
    await el('model-field-0').fill('166,6');
    await click('fixture-apply');
    await el('fixture-apply').waitFor({ state: 'hidden', timeout: 5500 });
    await tap('Materac i stelaż');
    const total = async () =>
      Number((await el('bed-total').innerText()).replace(/[^\d,]/g, '').replace(',', '.'));
    assert.equal(await total(), 2299);
    await check('set');
    await click('bed-cheapest');
    const best = await total();
    assert(best > 2299 && best <= 3217);
    await check('best', 'bed-summary-support');
    await click('bed-open-mattress');
    await click('bed-store-leroymerlin');
    await check('market');
    await click('bed-store-merkurymarket');
    await el('bed-filter').fill('134218');
    await check('filter');
    await click('bed-pick-134218');
    await click('bed-owned-support');
    assert.equal(await total(), 2958);
    await check('own', 'bed-summary-support');
    await click('bed-save');
    await tap('Zbliż w 3D');
    await wait(1300);
    await check('scene');
    await tap('Gotowe');
    await wait(800);
    await page.reload();
    await tap('Meble');
    await click('bed-plan');
    assert.equal(await total(), 2958);
    await check('saved');
    await click('bed-clear-support');
    await click('bed-open-support');
    await el('bed-filter').fill('111819');
    await check('support');
    await click('bed-pick-111819');
    assert.equal(await total(), 3237);
    await click('bed-save');
    await tap('Gotowe');
    await tap('Zakupy');
    await click('cost-group-wyposazenie');
    await check('purchases');
    const body = await page.locator('body').innerText();
    assert.match(body, /Materac Rollo Plus/i);
    assert.match(body, /Stelaż Arco/i);
    assert.doesNotMatch(body, /cm · do wyboru/);
    await tap('Materiały');
    await tap('Produkty');
    await el('find-product').fill('186538');
    const key = 'store:merkurymarket:186538';
    await click('use-' + key);
    assert.equal(await total(), 3217);
    await click('bed-back');
    await click('add-good-' + key);
    await tap('Zakupy');
    await click('fit-saved-' + key);
    await check('transfer', 'bed-summary-mattress');
    assert.match(await el('bed-summary-mattress').innerText(), /Przeniesiemy 1 szt/);
    assert.equal(await total(), 3217);
    await click('bed-save');
    await tap('Gotowe');
    await tap('Zakupy');
    assert.equal(await el('fit-saved-' + key).count(), 0);
    await click('cost-group-wyposazenie');
    await check('transferred');
    const applied = await page.locator('body').innerText();
    assert.match(applied, /Materac Pure/i);
    assert.doesNotMatch(applied, /Materac Rollo Plus/i);
  } catch (e) {
    await shot('failed');
    console.log((await page.locator('body').innerText()).slice(-900));
    throw e;
  }
};
