// QA_MK_BATH=1. Article search, price and manual tray-height confirmation.
const assert = require('node:assert/strict');
module.exports = async function mkBath(page, shot) {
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

  const store = 'merkurymarket',
    key = 'store:merkurymarket:233207';
  const body = () => page.locator('body').innerText();
  async function selectModel(code, sku, expected) {
    await el('find-furniture').fill(code);
    const id = 'plan-model-' + store + '-' + sku;
    await check('card-' + sku, id);
    await click(id);
    await check('dimensions-' + sku, 'fixture-apply');
    for (const [i, v] of expected.entries()) assert.equal(await el('model-field-' + i).inputValue(), v);
  }
  async function pickTray(code, sku) {
    await click('tray-store-merkurymarket');
    await el('find-tray').fill(code);
    const id = 'choose-tray-' + sku;
    await check('tray-' + sku, id);
    await click(id);
  }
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
    await el('find-product').fill('1800844');
    await check('manual', 'bath-manual-181129');
    assert.match(await el('bath-manual-181129').innerText(), /Wymiary w nazwie i tabeli są różne/);
    assert.equal(await el('use-store:merkurymarket:181129').count(), 0);
    await el('add-good-store:merkurymarket:181129').waitFor();
    await tap('Meble');
    await click('show-products');
    await selectModel('1801232', '235531', ['170', '75', '58', '2299']);
    assert.match(await body(), /250 l/);
    assert.match(await body(), /Syfon w zestawie/);
    await click('replace-bathtub-0');
    await click('fixture-apply');
    await tap('Obrys wanny');
    await check('outlines', 'tub-profile-oval');
    await click('tub-profile-oval');
    await check('bath-plan');
    await tap('Zbliż w 3D');
    await el('back-from-detail').waitFor();
    await wait(1200);
    await check('bath-3d');
    await click('back-from-detail');
    await tap('Gotowe');
    await tap('Meble');
    await click('show-products');
    await selectModel('3101117', '238311', ['90', '90', '190', '949']);
    await click('replace-bathtub-0');
    await click('fixture-apply');
    await tap('Dobierz brodzik');
    await pickTray('3200202', '129076');
    await check('verify-height', 'tray-discrepancy');
    assert.equal(await el('tray-lift').inputValue(), '');
    assert.equal(await el('tray-apply').count(), 0);
    assert.match(await el('tray-discrepancy').innerText(), /1,5 cm.+3 cm/);
    await el('tray-lift').fill('4');
    assert.equal(await el('tray-apply').count(), 0);
    await el('tray-lift').fill('1,5');
    assert.match(await el('tray-summary').innerText(), /191,5 cm/);
    await click('tray-apply');
    await tap('Edytuj brodzik');
    assert.equal(await el('tray-lift').inputValue(), '1,5');
    await click('tray-alternatives');
    await pickTray('3101181', '233207');
    await check('sum', 'tray-summary');
    const info = await el('tray-summary').innerText();
    assert.match(info, /206 cm/);
    assert.match(info, /1\s?498,00 zł/);
    await click('tray-apply');
    await wait(850);
    await tap('Zbliż w 3D');
    await el('back-from-detail').waitFor();
    await wait(1200);
    await check('shower-3d');
    await click('back-from-detail');
    await tap('Gotowe');
    await tap('Oba');
    await wait(800);
    await check('scene');
    await click('locate-problem');
    await page.getByText('Zobacz propozycję →', {exact:true}).waitFor({timeout:8000});
    await click('locate-problem');
    await check('layout', 'apply-placement');
    await click('layout-before');
    await check('before', 'layout-before');
    await click('layout-after');
    await click('apply-placement');
    await wait(550);
    assert.equal(await el('locate-problem').count(), 0);
    await check('fixed');
    await tap('Gotowe');
    await page.reload();
    await tap('Zakupy');
    await click('cost-group-wyposazenie');
    await click('cost-line-' + key);
    await check('cost', 'cost-line-' + key);
    assert.match(await body(), /Pod kabiną 1 szt/);
    assert.equal(await el('cost-line-store:merkurymarket:129076').count(), 0);
    const popup = page.waitForEvent('popup', { timeout: 10000 });
    await tap('Eksportuj kosztorys');
    const print = await popup;
    const head = print.getByRole('heading', { name: 'Kabina prysznicowa', exact: true }).first();
    await head.waitFor({ timeout: 8000 });
    assert.match(await print.locator('body').innerText(), /Wysokość zestawu 206 cm/);
    await head.evaluate((node) => node.scrollIntoView({ block: 'center' }));
    await wait(450);
    await print.screenshot({ path: require('node:path').join(process.argv[3], 'print.png') });
    await print.close();
  } catch (e) {
    await shot('failed');
    console.log((await page.locator('body').innerText()).slice(-880));
    throw e;
  }
};
