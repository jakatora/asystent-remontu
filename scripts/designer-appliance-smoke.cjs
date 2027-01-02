// QA_APPLIANCE=1. Use a disposable starter bathroom and the existing model picker.
const assert = require('node:assert/strict');

module.exports = async function run(page, shot) {
  const tap = (t) =>
    page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 8000 });
  const el = (id) => page.getByTestId(id).first();
  const click = (id) => el(id).click({ timeout: 8000 });
  const read = async (id) => (await el(id).innerText({ timeout: 7500 })).replace(/\u00a0/g, ' ');
  const check = async (label, id) => {
    await el(id).evaluate((node) => node.scrollIntoView({ block: 'center' }), undefined, { timeout: 8500 });
    await shot(label);
    assert(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth + 1), 'width overflow');
  };
  try {
    await tap('Dalej');
    await page.waitForTimeout(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-lazienka');
    await click('designer-create-submit');
    await tap('2D');
    const washer = page
      .locator('svg text')
      .filter({ hasText: /^Pralka$/ })
      .first();
    await washer.click({ force: true, timeout: 8500 });
    await tap('Wybierz model');
    assert.match(await read('fixture-results'), /bez dostawy · \d+/);
    const q = el('find-model');
    await q.fill('8059019115603');
    const order = async () =>
      page
        .locator('[data-testid="model-76593303"], [data-testid="model-8059019115603"]')
        .evaluateAll((nodes) => nodes.map((n) => n.getAttribute('data-testid')));
    assert.deepEqual(await order(), ['model-76593303', 'model-8059019115603']);
    await click('appliance-ship');
    await el('appliance-zip').fill('30001');
    assert.match(await read('fixture-results'), /1 z 2/);
    assert.deepEqual(await order(), ['model-8059019115603', 'model-76593303']);
    assert.match(await read('appliance-shipping-8059019115603'), /Dostawa · 0,00 zł/);
    assert.match(await read('appliance-shipping-76593303'), /od 99,00 zł/);
    await check('delivery', 'appliance-zip');
    await check('candy', 'model-8059019115603');
    await page.getByText('Szukam w katalogach sklepów…').first().waitFor({ state: 'hidden', timeout: 11000 });
    for (const name of ['Pralka Candy EY26SB7-S ProWash 100', 'Pralka wolnostojąca EY26SB7-S 6kg Candy'])
      assert.equal(await page.getByText(name, { exact: true }).count(), 1, name);
    await check('unique', 'model-76593303');
    await q.fill('WAN2823GPL');
    await click('model-4242005531820');
    assert.match(await read('washer-summary'), /106,3 cm/);
    await check('bosch', 'washer-summary');
    await tap('Wróć do modeli');
    await q.fill('BM3WFSU37215WBDC');
    assert.match(await read('fixture-results'), /1 z 2/);
    await click('model-93554189');
    assert.match(await read('washer-alternative'), /675,00 zł taniej/);
    assert.match(await read('washer-alternative'), /Z dostawą · 1474,00 zł/);
    assert.equal(await el('model-field-1').inputValue(), '49,6');
    await check('switch', 'washer-alternative');
    await click('washer-switch');
    assert.match(await read('washer-alternative'), /675,00 zł drożej/);
    assert.match(await page.locator('body').innerText(), /Castorama · ELEKTROHOME/i);
    assert.equal(await el('model-field-1').inputValue(), '49,6');
    await check('reverse', 'washer-alternative');
    await click('washer-switch');
    await click('fixture-apply');
    await el('fixture-apply').waitFor({ state: 'hidden', timeout: 6500 });
    await tap('Zakupy');
    await click('plan-basket');
    const best = await read('basket-option-0');
    console.log(best);
    assert.match(best, /ten sam model/);
    assert.match(best, /8690842651458/);
    assert.match(best, /ELEKTROHOME/i);
    assert.match(best, /675,00 zł mniej za produkty/);
    assert.equal(await el('basket-zip').inputValue(), '30-001');
    await check('basket', 'basket-option-0');
    await click('basket-apply-0');
    await page.waitForTimeout(1000);
    await page.reload();
    await tap('Zakupy');
    await click('room-orders');
    await check('order', 'mark-8690842651458');
    assert.equal(await page.getByTestId('mark-93554189').count(), 0);
    const orderText = (await page.locator('body').innerText()).replace(/\u00a0/g, ' ');
    assert.match(orderText, /1474,00 zł/);
    assert.match(orderText, /ELEKTROHOME/i);
    await page.goBack();
    await tap('Materiały');
    await tap('Produkty');
    await el('find-product').fill('8059019115603');
    await click('add-good-store:castorama:8059019115603');
    await tap('Zakupy');
    await click('room-orders');
    const notice = page.getByText(/Darmowa wysyłka dotyczy 1 szt. osobno/).first();
    await notice.evaluate((n) => n.scrollIntoView({ block: 'center' }), undefined, { timeout: 8500 });
    await shot('combined');
    assert.equal(await el('mark-8690842651458').count(), 1);
    assert.equal(await el('mark-8059019115603').count(), 1);
    await click('mark-8059019115603');
    await check('remaining', 'mark-8690842651458');
    assert.equal(await notice.count(), 0);
    assert.match(await page.locator('body').innerText(), /Darmowa wysyłka wg oferty/);
  } catch (error) {
    await shot('error');
    throw error;
  }
};
