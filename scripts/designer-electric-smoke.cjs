// QA_ELECTRIC=1. Wall devices, real pictures and an isolated layout.
const assert = require('node:assert/strict');
const path = require('node:path');
module.exports = async function electric(page, shot) {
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
  const sku = 'store:bricomarche:gniazdo-hermetyczne-podwojne-z-uziemieniem-gh-2z-bialy-dymna-klapka';
  const sw = 'store:bricomarche:lacznik-krzyzowy-czarny-lp-4-simon10';
  try {
    await tap('Dalej');
    await wait(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-lazienka');
    await click('designer-create-submit');
    await tap('Materiały');
    await tap('Produkty');
    await el('find-product').fill('gniazdko hermetyczne podwójne');
    await check('offer', 'use-' + sku);
    await click('use-' + sku);
    await check('picker');
    await click('mount-seg-2');
    await check('door', 'mount-conflict');
    assert.match(await el('device-apply').innerText(), /Zmień położenie/);
    assert.match(await el('mount-conflict').innerText(), /drzwi/);
    assert.equal(await el('device-apply').getAttribute('aria-disabled'), 'true');
    await el('mount-left').fill('45,5');
    await el('mount-bottom').fill('125');
    await check('valid', 'mount-readout');
    assert.match(await el('mount-readout').innerText(), /45,5 cm od lewej · 125 cm od podłogi/);
    await click('device-apply');
    await check('placed');
    await tap('Montaż');
    assert.equal(await el('mount-left').inputValue(), '45,5');
    await el('mount-left').fill('51');
    await click('mount-save');
    await tap('Meble');
    await click('electric-plan');
    await check('stock');
    await click('device-light-switch');
    await el('device-search').fill('włącznik krzyżowy czarny');
    await check('switch', 'choose-' + sw);
    await click('choose-' + sw);
    await click('mount-seg-2');
    await el('mount-left').fill('51');
    await el('mount-bottom').fill('125');
    await check('overlap', 'mount-conflict');
    assert.match(await el('mount-conflict').innerText(), /Gniazdko/i);
    await el('mount-bottom').fill('145');
    await click('device-apply');
    await tap('3D');
    await check('scene');
    await tap('2D');
    await check('plan');
    await tap('Wybierz · Gniazdko · 125 cm');
    await tap('Montaż');
    assert.equal(await el('mount-left').inputValue(), '51');
    assert.equal(await el('mount-bottom').inputValue(), '125');
    await click('mount-save');
    await tap('Wybierz · Włącznik · 145 cm');
    await check('stacked');
    await page.reload();
    await tap('Zakupy');
    await click('cost-group-instalacje');
    await check('cost', 'cost-group-instalacje');
    const popup = page.waitForEvent('popup', { timeout: 10000 });
    await tap('Eksportuj kosztorys');
    const print = await popup;
    const heading = print.getByText(/51 cm od lewej/).first();
    await heading.waitFor({ timeout: 8000 });
    const body = await print.locator('body').innerText();
    for (const re of [/125 cm od podłogi/, /145 cm od podłogi/, /15,99/, /24,99/, /GH-2Z/, /SIMON10/i])
      assert.match(body, re);
    await heading.evaluate((n) => n.scrollIntoView({ block: 'center' }));
    await print.screenshot({ path: path.join(process.argv[3], 'print.png') });
    await print.close();
    // A real online product without a price. The amount is entered only in this test project.
    const manualId = 'store:leroymerlin:72943983';
    await tap('Materiały');
    await tap('Produkty');
    await el('find-product').fill('gniazdo hermetyczne podwójne');
    await click('add-good-' + manualId);
    await tap('Zakupy');
    await click('fit-saved-' + manualId);
    await check('transfer', 'device-transfer');
    await click('device-existing-0');
    assert.equal(await el('mount-left').inputValue(), '51');
    await el('device-price').fill('19,4,0');
    assert.equal(await el('device-apply').getAttribute('aria-disabled'), 'true');
    assert.match(await el('device-apply').innerText(), /Popraw cenę/);
    await el('device-price').fill('19,40');
    await check('manual', 'device-price');
    await click('device-apply');
    await tap('Mam już');
    await check('owned');
    await page.reload();
    await tap('Zakupy');
    await click('cost-group-instalacje');
    assert.equal(await el('fit-saved-' + manualId).count(), 0);
    const popup2 = page.waitForEvent('popup', { timeout: 10000 });
    await tap('Eksportuj kosztorys');
    const printed = await popup2;
    await printed
      .getByText(/51 cm od lewej/)
      .first()
      .waitFor({ timeout: 8000 });
    const updated = await printed.locator('body').innerText();
    assert.match(updated, /Aquant.*mam już/i);
    assert.doesNotMatch(updated, /GH-2Z/);
    await printed.close();
    await check('updated', 'cost-group-instalacje');
    const receipt = await page.locator('body').innerText();
    assert.match(receipt, /Aquant[^\n]*Elektro-Plast\s+1 szt\. · Mam już/);
    assert.equal(receipt.match(/mam już/gi)?.length, 1);
  } catch (e) {
    await shot('failed');
    console.log((await page.locator('body').innerText()).slice(-790));
    throw e;
  }
};
