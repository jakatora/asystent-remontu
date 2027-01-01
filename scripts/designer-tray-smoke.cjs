// QA_TRAY=1. A measured cabin and a separate tray transferred from shopping.
const assert = require('node:assert/strict');
module.exports = async function tray(page, shot) {
  const tap = (text) =>
    page.getByText(text, { exact: true }).filter({ visible: true }).first().click({ timeout: 8000 });
  const el = (id) => page.getByTestId(id).first();
  const click = (id) => el(id).click({ timeout: 9000 });
  const wait = (ms) => page.waitForTimeout(ms);
  async function check(name, id) {
    if (id)
      await el(id).evaluate((node) => node.scrollIntoView({ block: 'center' }), undefined, { timeout: 8500 });
    await wait(600);
    assert(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth + 1), 'width overflow');
    await shot(name);
  }
  const c = '3663602317166',
    b = '5063022090607',
    key = 'store:castorama:' + b;
  try {
    await tap('Dalej');
    await wait(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-lazienka');
    await click('designer-create-submit');
    await el('designer-create-submit').waitFor({ state: 'hidden' });
    await tap('Materiały');
    await tap('Produkty');
    await el('find-product').fill(b);
    await check('tray-product', 'add-good-' + key);
    await click('add-good-' + key);
    await tap('Meble');
    await click('show-products');
    const open = '3663602440628';
    await el('find-furniture').fill(open);
    await click('plan-model-castorama-' + open);
    await check('walk-in', 'model-field-1');
    assert.equal(await el('model-field-1').inputValue(), '');
    assert.match(await page.locator('body').innerText(), /Strefa \(cm\)/);
    await tap('Zamknij');
    await el('find-furniture').fill(c);
    await check('cabin', 'plan-model-castorama-' + c);
    await click('plan-model-castorama-' + c);
    await check('dimensions', 'fixture-apply');
    for (const [i, v] of ['90', '90', '195', '798'].entries())
      assert.equal(await el('model-field-' + i).inputValue(), v);
    await click('replace-bathtub-0');
    await click('fixture-apply');
    await tap('Dobierz brodzik');
    await check('trays', 'find-tray');
    await el('find-tray').fill(b);
    await check('match', 'choose-tray-' + b);
    await click('choose-tray-' + b);
    await check('sum', 'tray-summary');
    const info = await el('tray-summary').innerText();
    assert.match(info, /210 cm/);
    assert.match(info, /1156,00 zł/);
    assert.match(info, /z zakupów/);
    await click('tray-alternatives');
    assert.equal(await el('find-tray').inputValue(), '');
    await el('find-tray').fill(b);
    await click('choose-tray-' + b);
    await el('tray-lift').fill('20');
    await check('invalid', 'tray-warning');
    assert.equal(await el('tray-apply').count(), 0);
    await el('tray-lift').fill('2,5');
    assert.match(await el('tray-summary').innerText(), /197,5 cm/);
    await el('tray-lift').fill('15');
    await click('tray-apply');
    await wait(750);
    await check('installed');
    await tap('Zmień model');
    await el('find-model').fill(open);
    await click('pick-online-store:castorama:' + open);
    await check('walk-in-replacement', 'model-field-1');
    assert.equal(await el('model-field-0').inputValue(), '120');
    assert.equal(await el('model-field-1').inputValue(), '');
    await tap('Wróć do modeli');
    if (!(await el('model-field-2').count())) {
      await el('find-model').fill(c);
      await click('model-' + c);
    }
    await check('rebound', 'model-field-2');
    assert.equal(await el('model-field-2').inputValue(), '195');
    await el('model-field-2').fill('246');
    await click('fixture-apply');
    await check('over-ceiling', 'fixture-apply');
    assert.match(await page.locator('body').innerText(), /Kabina z brodzikiem przekracza wysokość pokoju/);
    await el('model-field-2').fill('195');
    await click('fixture-apply');
    await wait(550);
    await tap('Edytuj brodzik');
    await check('edit', 'tray-summary');
    await click('tray-remove');
    await tap('Dobierz brodzik');
    await el('find-tray').fill(b);
    await click('choose-tray-' + b);
    await click('tray-apply');
    await wait(950);
    await tap('Gotowe');
    await tap('Oba');
    await check('scene');
    await page.reload();
    await tap('Zakupy');
    await click('cost-group-wyposazenie');
    await click('cost-line-' + key);
    await check('cost', 'cost-line-' + key);
    assert.match(await page.locator('body').innerText(), /Pod kabiną 1 szt/);
    const popup = page.waitForEvent('popup', { timeout: 10000 });
    await tap('Eksportuj kosztorys');
    const print = await popup;
    const head = print.getByRole('heading', { name: 'Kabina prysznicowa', exact: true }).first();
    await head.waitFor({ timeout: 8000 });
    assert.match(await print.locator('body').innerText(), /Wysokość zestawu 210 cm/);
    await head.evaluate((node) => node.scrollIntoView({ block: 'center' }));
    await wait(450);
    await print.screenshot({ path: require('node:path').join(process.argv[3], 'print.png') });
    await print.close();
    const round = '3663602486763';
    await tap('Meble');
    await click('show-products');
    await el('find-furniture').fill(round);
    await click('plan-model-castorama-' + round);
    await click('replace-shower-0');
    await click('fixture-apply');
    await tap('Brodzik w zestawie');
    await check('included');
    assert.match(await page.locator('body').innerText(), /Nie doliczamy drugiego/);
    await page.getByRole('button', { name: 'Zamknij', exact: true }).last().click();
    await tap('Gotowe');
    await tap('Oba');
    await wait(850);
    await check('round');
  } catch (e) {
    await shot('failed');
    console.log((await page.locator('body').innerText()).slice(-880));
    throw e;
  }
};
