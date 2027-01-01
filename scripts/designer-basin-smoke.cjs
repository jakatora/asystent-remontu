// QA_BASIN=1. Real cabinets, real pictures and an isolated layout.
const assert = require('node:assert/strict');
const path = require('node:path');
module.exports = async function basin(page, shot) {
  const tap = (t) =>
    page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 8000 });
  const el = (id) => page.getByTestId(id).first();
  const click = (id) => el(id).click({ timeout: 8000 });
  const wait = (ms) => page.waitForTimeout(ms);
  async function check(name, id) {
    if (id)
      await el(id).evaluate((node) => node.scrollIntoView({ block: 'center' }), undefined, { timeout: 8000 });
    await wait(600);
    assert(
      await page.evaluate(() => document.body.scrollWidth <= window.innerWidth + 1),
      'Document overflow'
    );
    await shot(name);
  }
  const find = el('find-furniture');
  const insert = async (store, sku) => {
    await find.fill(sku);
    await click('plan-model-' + store + '-' + sku);
  };
  try {
    await tap('Dalej');
    await wait(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-lazienka');
    await click('designer-create-submit');
    await tap('Meble');
    await click('show-products');
    await tap('Szafka z umywalką');
    await check('shelf');
    await insert('leroymerlin', '91036957');
    await check('partial', 'basin-partial');
    assert.equal(await el('model-field-2').inputValue(), '');
    await click('fixture-apply');
    assert(await el('fixture-apply').isVisible());
    await el('model-field-2').fill('84');
    await check('provided', 'basin-summary');
    assert.equal(await el('mount-mode').count(), 0);
    await tap('Zamknij');
    await insert('merkurymarket', '229047');
    await check('bowl', 'basin-summary');
    assert.match(await el('basin-summary').innerText(), /blat 67 cm/);
    await tap('Zamknij');
    await insert('castorama', '5901771099758');
    assert.equal(await el('model-field-2').inputValue(), '60,5');
    await click('replace-washbasin-0');
    await check('selected', 'basin-summary');
    await click('mount-mode');
    await click('mount-seg-0');
    await el('mount-left').fill('35');
    await el('mount-bottom').fill('26,5');
    await check('conflict', 'mount-conflict');
    await click('fixture-apply');
    assert(await el('fixture-apply').isVisible());
    await click('mount-seg-1');
    await el('mount-left').fill('105');
    await check('wall', 'mount-readout');
    assert.match(await el('mount-readout').innerText(), /góra 87 cm/);
    await check('suggestion', 'mount-suggest');
    await click('mount-suggest');
    assert.equal(await el('mount-bottom').inputValue(), '26,5');
    assert.equal(await el('mount-suggest').count(), 0);
    await check('alternative', 'mount-readout');
    await click('fixture-apply');
    await el('fixture-apply').waitFor({ state: 'hidden', timeout: 5500 });
    await wait(900);
    await tap('Montaż');
    assert.equal(await el('mount-bottom').inputValue(), '26,5');
    await el('mount-bottom').fill('29,5');
    await check('adjusted', 'mount-readout');
    await click('mount-save');
    await tap('3D');
    await check('scene');
    await tap('2D');
    await check('plan');
    await page.reload();
    await tap('Zakupy');
    await click('cost-group-wyposazenie');
    await check('cost', 'cost-group-wyposazenie');
    const popup = page.waitForEvent('popup', { timeout: 10000 });
    await tap('Eksportuj kosztorys');
    const print = await popup;
    const heading = print.getByRole('heading', { name: /Umywalka w łazience/ }).first();
    await heading.waitFor({ timeout: 8000 });
    const body = await print.locator('body').innerText();
    assert.match(body, /Góra 90 cm · dół 29,5 cm/);
    assert.match(body, /Cersanit Canta/);
    assert.match(body, /448,00/);
    await heading.evaluate((n) => n.scrollIntoView({ block: 'start' }));
    await print.screenshot({ path: path.join(process.argv[3], 'print.png') });
    await print.close();
    await tap('Materiały');
    await tap('Produkty');
    await el('find-product').fill('https://www.bricomarche.pl/zestaw-szafka-z-umywalka-iga-60-cm-biala');
    const id = 'place-store:bricomarche:zestaw-szafka-z-umywalka-iga-60-cm-biala';
    await check('brico', id);
    await click(id);
    await check('standing', 'basin-summary');
    assert.match(await el('basin-summary').innerText(), /stojąca/);
    assert.equal(await el('mount-mode').count(), 0);
    await tap('Zamknij');
    await el('find-product').fill('https://www.bricomarche.pl/szafka-z-umywalka-venus-50-cm');
    await click('place-store:bricomarche:szafka-z-umywalka-venus-50-cm');
    await check('manual', 'basin-choices');
    assert.equal(await el('model-field-3').inputValue(), '287');
    assert.equal(await el('model-field-0').inputValue(), '');
    // Simulated inputs for a product with no trusted set of dimensions.
    await click('basin-choose-hanging');
    for (const [i, v] of ['50', '40', '55'].entries()) await el('model-field-' + i).fill(v);
    await check('hanging', 'basin-summary');
    assert.match(await el('basin-summary').innerText(), /wisząca/);
    await click('mount-mode');
    await click('basin-choose-standing');
    assert.equal(await el('mount-mode').count(), 0);
    assert.match(await el('basin-summary').innerText(), /stojąca/);
    await check('changed', 'basin-summary');
  } catch (e) {
    await shot('failed');
    console.log((await page.locator('body').innerText()).slice(-800));
    throw e;
  }
};
