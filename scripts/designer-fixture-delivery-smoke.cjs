// QA_MODEL_DELIVERY=1. Use real products in an empty, isolated test room.
const assert = require('node:assert/strict');
module.exports = async function run(page, shot) {
  const tap = (t) =>
    page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 8000 });
  const el = (id) => page.getByTestId(id).first();
  const click = (id) => el(id).click({ timeout: 8000 });
  const body = () => page.locator('body').innerText();
  const check = async (label, id) => {
    await el(id).evaluate((node) => node.scrollIntoView({ block: 'center' }), undefined, { timeout: 8500 });
    await page.waitForTimeout(300);
    await shot(label);
    assert(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth + 1), 'width overflow');
  };
  const id = 'plan-model-merkurymarket-237287';
  try {
    await tap('Dalej');
    await page.waitForTimeout(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-salon');
    await click('designer-starter');
    await click('designer-create-submit');
    await tap('Meble');
    await click('show-products');
    const field = el('find-furniture');
    await field.fill('sofa');
    await click('model-price-sort');
    await check('sort', 'model-price-sort');
    await click('kit-ship');
    const zip = el('kit-zip');
    await zip.fill('00002');
    await check('country', 'kit-zip');
    const first = page.locator('[data-testid^="plan-model-"]').first();
    assert.match(await first.innerText(), /Z dostawą · \d+,\d\d zł/);
    const amounts = await page.locator('[data-testid^="model-total-"]').allInnerTexts();
    const ranked = amounts
      .filter((v) => v.startsWith('Z dostawą'))
      .map((s) => Number(s.replace(/[^\d,]/g, '').replace(',', '.')));
    assert(ranked.length >= 2);
    assert.deepEqual(
      ranked,
      ranked.slice().sort((a, b) => a - b)
    );
    await check('ranked', await first.getAttribute('data-testid'));
    await field.fill('70027674');
    await check('unknown', 'model-total-70027674');
    assert.match(await el('plan-model-leroymerlin-70027674').innerText(), /do potwierdzenia/);
    assert.doesNotMatch(await el('model-total-70027674').innerText(), /Z dostawą/);
    await field.fill('186661');
    await check('single', 'model-total-186661');
    assert.match(await el('model-total-186661').innerText(), /Z dostawą · 1078,40 zł/);
    await field.fill('237287');
    const price = async (v) => assert((await el(id).innerText()).includes(v), await el(id).innerText());
    await price('Z dostawą · 3408,00 zł');
    await check('product', id);
    await zip.fill('30020');
    await check('ambiguous', 'kit-area-Kraków');
    assert.doesNotMatch(await el(id).innerText(), /Z dostawą/);
    await click('kit-area-małopolskie');
    await price('Z dostawą · 3338,00 zł');
    await click('kit-area-Kraków');
    await price('Z dostawą · 3239,00 zł');
    await check('free', id);
    await click('kit-no-ship');
    assert.doesNotMatch(await el(id).innerText(), /Z dostawą/);
    await click('kit-ship');
    await zip.fill('00002');
    await click(id);
    const preview = el('model-delivery-preview');
    await check('preview', 'model-delivery-preview');
    assert.match(await preview.innerText(), /3408,00 zł/);
    await el('model-field-3').fill('3200,10');
    assert.match(await preview.innerText(), /3369,10 zł/);
    await el('model-field-3').fill('3239');
    await click('fixture-apply');
    await el('fixture-apply').waitFor({ state: 'hidden', timeout: 6500 });
    await page.waitForTimeout(900);
    await page.reload();
    await tap('Zakupy');
    await click('room-orders');
    const code = el('orders-zip');
    await code.waitFor({ timeout: 9000 });
    await page.waitForTimeout(450);
    assert.equal(await code.inputValue(), '00-002');
    await check('order', 'mark-237287');
    assert.match(await body(), /Kurier wielkogabarytowy · 169,00 zł/);
    await code.fill('30001');
    await check('order-local', 'mark-237287');
    assert.match(await body(), /Dostawa wg cennika · 0,00 zł/);
    assert.doesNotMatch(await body(), /Kurier wielkogabarytowy · 169,00 zł/);
  } catch (e) {
    await shot('failed');
    console.log((await body()).slice(0, 830));
    throw e;
  }
};
