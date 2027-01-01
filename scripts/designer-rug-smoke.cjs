// QA_RUG=1. Match the size and price, position, change the outline and restore after reload.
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
    await click('start-salon');
    if (page.viewportSize().width === 390) await click('designer-starter');
    await click('designer-create-submit');
    await tap('Meble');
    await click('rug-plan');
    await check('catalog', 'rug-search');
    await el('rug-search').fill('czarny 230 na 160');
    await click('rug-fit');
    await click('rug-cheapest');
    await check('matches', 'rug-choose-184243');
    await click('rug-choose-184243');
    await click('rug-stripes');
    if (page.viewportSize().width !== 390)
      await page.locator('[data-testid^="rug-under-"]').first().click({ timeout: 5000 });
    await check('preview', 'rug-preview');
    assert.match(await el('rug-apply').innerText(), /159,00 zł/);
    await click('rug-turn');
    await check('turn', 'rug-turn');
    await el('rug-price').fill('0');
    await check('bad-price', 'rug-price');
    assert.equal(await el('rug-apply').isDisabled(), true);
    await el('rug-price').fill('153,99');
    await el('rug-thickness').fill('12');
    await check('price', 'rug-price');
    await click('rug-apply');
    await wait(600);
    await check('plan');
    await tap('Zmień model');
    assert.equal(await el('rug-price').inputValue(), '153,99');
    assert.equal(await el('rug-thickness').inputValue(), '12');
    await click('rug-back');
    await el('rug-search').fill('194338');
    await click('rug-choose-194338');
    await check('round', 'rug-width');
    assert.equal(await el('rug-apply').isDisabled(), true);
    await el('rug-width').fill('900');
    await check('blocked', 'rug-error');
    assert.match(await el('rug-error').innerText(), /poza pokój/);
    await el('rug-width').fill('120');
    await click('rug-confirm');
    await click('rug-stripes');
    await click('rug-apply');
    await wait(600);
    await tap('Gotowe');
    await tap('Oba');
    await wait(1700);
    await check('both');
    await page.reload();
    await tap('Meble');
    await click('rug-plan');
    await click('rug-edit');
    await check('saved', 'rug-preview');
    assert.match(await el('rug-stripes').innerText(), /Pasy włączone/);
    assert.match(await el('rug-dimensions').innerText(), /120 × 120 cm · Koło/);
    await click('rug-back');
    await el('rug-search').fill('160x230');
    await click('rug-store-leroymerlin');
    if (page.viewportSize().width === 390) {
      const fail = (route) => route.abort();
      await page.route('**/designer/products**', fail);
      await click('rug-online');
      await check('offline', 'rug-retry');
      await page.unroute('**/designer/products**', fail);
      await click('rug-retry');
    } else await click('rug-online');
    await page.locator('[data-testid^="rug-choose-"]').first().waitFor({ timeout: 18000 });
    await check('online', 'rug-web-state');
    await page.locator('[data-testid^="rug-choose-"]').first().click();
    await check('remote', 'rug-width');
    await click('rug-back');
    await click('rug-close');
    await tap('Zakupy');
    await click('cost-group-wyposazenie');
    await wait(450);
    await check('cost');
    assert.match(await page.locator('body').innerText(), /Bcf Reverso/i);
    await tap('Meble');
    await click('rug-plan');
    await click('rug-add');
    await el('rug-search').fill('73328905');
    await click('rug-online');
    await click('rug-choose-73328905');
    await check('partner', 'rug-width');
    await click('rug-confirm');
    await el('rug-price').fill('123,45');
    await click('rug-apply');
    await tap('Gotowe');
    await tap('Zakupy');
    await click('room-orders');
    await click('order-pickup');
    await check('delivery', 'order-check-seller');
    assert.match(await el('order-check-seller').innerText(), /odbioru i koszt wysyłki/);
    assert.match(await page.locator('body').innerText(), /123,45 zł/);
  } catch (e) {
    await shot('failed');
    console.log((await page.locator('body').innerText()).slice(-800));
    throw e;
  }
};
