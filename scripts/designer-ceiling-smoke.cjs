// QA_CEILING=1. Real price cards and pooled paint after a reload.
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
    const bath = process.env.QA_WET_CEILING === '1';
    await tap('Dalej');
    await wait(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click(bath ? 'start-lazienka' : 'start-salon');
    await click('designer-create-submit');
    await tap('Materiały');
    const fill = async (q) => {
      await el('ceiling-search').fill(q);
      await wait(250);
    };
    const paint = 'finish:store:leroymerlin:99381378';
    const dulux = 'finish:store:castorama:5904078206898';
    const brico = 'finish:store:bricomarche:farba-dulux-idealny-sufit-9-l';
    await tap('Sufit');
    await check('list');
    await fill('Dulux Idealny');
    if (bath) {
      await check('wet');
      await click('ceiling-reset');
      await fill('H0912');
      assert.equal(await page.locator('[data-testid^="ceil-offer-"]').count(), 3);
      await click('ceil-offer-' + paint);
      await check('bath');
      await click('ceiling-apply');
      await wait(1200);
      await check('ceiling');
      return;
    }
    await click('ceiling-store-castorama');
    await check('white');
    await click('ceil-offer-' + dulux);
    await check('sizes', 'ceil-pack-' + brico);
    await click('ceil-pack-' + brico);
    assert.match(await el('ceiling-quantity').innerText(), /219,00 zł/);
    await click('ceiling-close');
    await tap('Sufit');
    await fill('H0912');
    assert.equal(await page.locator('[data-testid^="ceil-offer-"]').count(), 9);
    await click('ceil-offer-' + paint);
    await check('color');
    await click('ceiling-apply');
    await wait(1400);
    await check('ceiling');
    await page.reload();
    await tap('Materiały');
    await tap('Ściany');
    await tap('Farby');
    await el('find-product').fill('99381378');
    await click('finish-' + paint);
    await check('wall', 'ceiling-shared-' + paint);
    assert.match(await el('ceiling-shared-' + paint).innerText(), /3 pusz.*978,00/);
    await click('ceiling-' + paint);
    assert.match(await el('ceiling-quantity').innerText(), /ściany/);
    await click('ceiling-close');
    await tap('Sufit');
    await check('saved', 'ceiling-quantity');
    assert.match(await el('ceiling-quantity').innerText(), /ściany/);
    await click('ceiling-back');
    await click('ceil-wall-' + paint);
    await click('ceiling-apply');
    await wait(1000);
    await check('combined');
    await tap('Zakupy');
    await click('open-ceiling');
    await click('ceiling-remove');
    await wait(1300);
    await check('removed');
    await tap('Materiały');
    await tap('Sufit');
    await check('wall-list');
    await fill('NicNieMa999');
    await check('empty');
    await click('ceiling-reset');
    await click('ceiling-close');
    await tap('Produkty');
    await el('find-product').fill('5904078206898');
    const key = 'store:castorama:5904078206898';
    await click('ceiling-' + key);
    assert.match(await el('ceiling-sheet').innerText(), /Dulux Idealny/);
    await click('ceiling-close');
    await click('add-good-' + key);
    await tap('Zakupy');
    await click('ceiling-saved-' + key);
    assert.match(await el('ceiling-sheet').innerText(), /zastąpi/);
    await check('transfer', 'ceiling-quantity');
    await click('ceiling-apply');
    await wait(1300);
    await tap('Zakupy');
    await check('cost', 'open-ceiling');
    assert.match(await el('open-ceiling').innerText(), /Dulux Idealny/);
    assert.equal(await el('ceiling-saved-' + key).count(), 0);
  } catch (e) {
    await shot('failed');
    console.log((await page.locator('body').innerText()).slice(-900));
    throw e;
  }
};
