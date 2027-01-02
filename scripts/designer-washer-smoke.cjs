// QA_WASHER=1. Use a disposable starter bathroom and the existing model picker.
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
    await click('washer-here');
    await click('washer-load-7');
    await check('filters', 'washer-filters');
    const query = el('find-model');
    await query.fill('pralki slim');
    assert.match(await read('fixture-results'), /· 2$/);
    await check('slim', 'model-74258405');
    await click('washer-load-9');
    assert.match(await read('fixture-results'), /Brak pasujących/);
    await check('empty', 'washer-reset');
    await click('washer-reset');
    await query.fill('93554188');
    await click('model-93554188');
    assert.equal(await el('model-field-1').inputValue(), '49,6');
    assert.match(await read('washer-summary'), /wystającymi elementami/);
    await el('model-field-1').fill('41,8');
    assert.match(await read('washer-depth-warning'), /Brakuje 7,8 cm/);
    assert.match(await read('fixture-apply'), /Zastosuj mniejszy obrys/);
    assert.match(await read('fit-preview'), /Sprawdzono tylko mniejszy obrys/);
    await check('depth', 'washer-depth-warning');
    await check('reduced', 'fit-preview');
    await click('washer-depth-restore');
    assert.equal(await el('model-field-1').inputValue(), '49,6');
    assert.equal(await el('washer-depth-warning').count(), 0);
    assert.doesNotMatch(await read('fit-preview'), /mniejszy obrys/);
    await check('restored', 'model-field-1');
    await tap('Wróć do modeli');
    await query.fill('pralka slim 7kg');
    await click('model-8690842670428');
    assert.match(await read('washer-summary'), /7 kg · 1200 obr/);
    assert.match(await read('washer-change'), /wzrośnie o 289,00 zł/);
    await check('cast', 'washer-summary');
    await el('model-field-3').fill('1199,50');
    assert.match(await read('washer-change'), /spadnie o 199,50 zł/);
    await check('discount', 'washer-summary');
    await tap('Wróć do modeli');
    await query.fill('pralka czarna 8 kg');
    await click('model-98729130');
    for (const [i, v] of ['59,7', '45,7', '84,5', '1979'].entries())
      assert.equal(await el('model-field-' + i).inputValue(), v);
    assert.match(await read('washer-change'), /wzrośnie o 580,00 zł/);
    await check('leroy', 'washer-summary');
    await check('preview', 'model-field-3');
    await click('fixture-apply');
    await shot('placed');
    await tap('Mam już');
    await tap('Zmień model');
    await query.fill('pralka czarna 8 kg');
    await click('model-98729130');
    assert.match(await read('washer-change'), /Masz już ten model. Koszt pokoju bez zmian/);
    await check('own', 'washer-summary');
    await tap('Wróć do modeli');
    await query.fill('pralka slim 7kg');
    await click('model-8690842670428');
    assert.match(await read('washer-change'), /wzrośnie o 1688,00 zł/);
    await tap('Zamknij');
    await tap('Mam już');
    await page.waitForTimeout(1000);
    await page.reload();
    await tap('Zakupy');
    await click('room-orders');
    await check('order', 'mark-98729130');
    const order = (await page.locator('body').innerText()).replace(/\u00a0/g, ' ');
    assert.match(order, /1979,00 zł/);
    await page.goBack();
    await tap('Meble');
    await click('show-products');
    await el('find-furniture').fill('pralka slim 7kg');
    await check('products', 'plan-model-castorama-8690842670428');
    assert.match(await read('plan-model-castorama-8690842670428'), /7 kg · 1200 obr/);
    await click('plan-model-castorama-8690842670428');
    await check('store-preview', 'washer-summary');
    assert.match(await read('washer-change'), /wzrośnie o 1688,00 zł/);
    await click('replace-washer-0');
    await check('replace', 'replace-washer-0');
    assert.match(await read('washer-change'), /spadnie o 291,00 zł/);
    await click('fixture-apply');
    await el('fixture-apply').waitFor({ state: 'hidden', timeout: 6500 });
    await tap('Zakupy');
    await click('room-orders');
    await check('new-order', 'mark-8690842670428');
    assert.equal(await page.getByTestId('mark-98729130').count(), 0);
  } catch (error) {
    await shot('error');
    throw error;
  }
};
