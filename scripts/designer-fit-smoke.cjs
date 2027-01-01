// QA_FIT=1. The two public product cards are checked against the live service.
const assert = require('node:assert/strict');
module.exports = async function fit(page, shot) {
  const el = (id) => page.getByTestId(id);
  const tap = (t) =>
    page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 8000 });
  const click = (id) => el(id).click({ timeout: 8000 });
  const field = (i) => el('model-field-' + i);
  const wait = (id) => el(id).waitFor({ state: 'visible', timeout: 19000 });
  const centre = async (id) => {
    await el(id).evaluate((node) => node.scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(300);
  };
  const sizes = async () => Promise.all([0, 1, 2].map((i) => field(i).inputValue()));
  const mobile = page.viewportSize().width < 760;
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
    const input = el('find-furniture');
    await input.fill('Fotel Lottie');
    await click('limit-size');
    await el('max-size-0').fill('91,9');
    assert.equal(await el('plan-model-merkurymarket-238186').count(), 0);
    await el('max-size-0').fill('92');
    await el('max-size-1').fill('82');
    await el('max-size-2').fill('71');
    await wait('plan-model-merkurymarket-238186');
    await centre('size-summary');
    await shot('filter');
    await click('reset-size');
    await input.fill('208556');
    await click('plan-model-merkurymarket-208556');
    assert.equal(await field(2).inputValue(), '109');
    await click('chair-height-1');
    assert.equal(await field(2).inputValue(), '125,5');
    await centre('chair-height-1');
    await shot('adjustable');
    await tap('Wróć do modeli');
    await el('fixture-apply').waitFor({ state: 'hidden', timeout: 4500 });
    await input.fill('238533');
    await click('plan-model-merkurymarket-238533');
    await click('table-open');
    assert.deepEqual(await sizes(), ['180','80','78']);
    await tap('Wróć do modeli');
    await el('fixture-apply').waitFor({ state: 'hidden', timeout: 4500 });
    // source: https://www.merkurymarket.pl/produkt/stol-rozkladany-st28-160200x80cm-dab-wotan,106564.html
    await input.fill(
      'https://www.merkurymarket.pl/produkt/stol-rozkladany-st28-160200x80cm-dab-wotan,106564.html'
    );
    await click('plan-link');
    await wait('table-open');
    assert.deepEqual(await sizes(), ['160', '80', '77']);
    assert.ok(Number((await field(3).inputValue()).replace(',', '.')) > 0);
    await wait('table-clearance');
    await click('photo-selected-model');
    await wait('photo-full');
    await page.waitForTimeout(500);
    await shot('photo');
    await click('photo-close');
    assert.match(await el('table-clearance').innerText(), /mieści/);
    await centre('table-closed');
    await shot('measurements');
    await centre('fit-preview');
    await shot('closed');
    await click('table-open');
    assert.deepEqual(await sizes(), ['200', '80', '77']);
    await centre('fit-preview');
    await shot('open');
    await click('table-closed');
    await click('fixture-apply');
    await el('fixture-apply').waitFor({ state: 'hidden', timeout: 5000 });
    await shot('room');
    if (mobile) await tap('Meble');
    if (!(await input.isVisible())) await click('show-products');
    await page.route(
      '**/designer/products?store=merkurymarket&facts=100008',
      async (route) => {
        const response = await route.fetch();
        await page.waitForTimeout(1400);
        await route.fulfill({ response });
      },
      { times: 1 }
    );
    // source: https://www.merkurymarket.pl/produkt/krzeslo-w35-jasny-orzech-livia-8,100008.html
    await input.fill('https://www.merkurymarket.pl/produkt/krzeslo-w35-jasny-orzech-livia-8,100008.html');
    await click('plan-link');
    await field(0).fill('50');
    await wait('model-lead');
    await wait('photo-selected-model');
    assert.deepEqual(await sizes(), ['50', '42', '105']);
    await centre('model-lead');
    await shot('chair');
    await click('read-model');
    await wait('accept-model');
    await click('accept-model');
    assert.deepEqual(await sizes(), ['47', '42', '105']);
    await click('fixture-apply');
    await el('fixture-apply').waitFor({ state: 'hidden', timeout: 5000 });
    await page.reload();
    await tap('Zakupy');
    await click('cost-group-wyposazenie');
    await page.getByText(/ST28/i).first().waitFor({ timeout: 4000 });
    const content = await page.locator('body').innerText();
    assert.match(content, /W35/i);
    await centre('cost-group-wyposazenie');
    await shot('shopping');
  } catch (e) {
    await shot('failure');
    console.log((await page.locator('body').innerText()).slice(-900));
    throw e;
  }
};
