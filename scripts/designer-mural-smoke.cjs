// QA_MURAL=1. Use real cards, exercise crop, price, online product and persistence.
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
    await click('designer-starter');
    await click('designer-create-submit');
    const walls = async () => {
      await tap('Materiały');
      await tap('Ściany');
    };
    await walls();
    if (process.env.QA_MURAL_SEARCH === '1') {
      await el('find-product').fill('70026490');
      const roll = el('shop-card-store:leroymerlin:70026490');
      await roll.getByText('Ustaw wymiary', { exact: true }).click({ timeout: 17000 });
      await check('roll', 'roll-hint');
      await click('roll-hint');
      await check('hint', 'tile-value-1');
      assert.equal(await el('tile-value-0').inputValue(), '53');
      assert.equal(await el('tile-value-1').inputValue(), '10,05');
      for (const i of [2, 3]) assert.equal(await el('tile-value-' + i).inputValue(), '');
      await el('find-product').fill(
        'https://www.leroymerlin.pl/produkty/fototapeta-las-zielony-400-x-250-cm-sanders-sanders-87899680.html'
      );
      await check('link', 'use-store:leroymerlin:87899680');
      assert.equal(await page.getByText('Ustaw wymiary', { exact: true }).count(), 0);
      await click('use-store:leroymerlin:87899680');
      await check('fit', 'mural-preview');
      await click('mural-close');
      await el('find-product').fill('82544845');
      await check('roll-with-price', 'finish-finish:store:leroymerlin:82544845');
      assert.match(await page.locator('body').innerText(), /156,19 zł/);
      return;
    }
    await check('walls', 'mural-plan');
    await click('mural-plan');
    await check('catalog', 'mural-search');
    await el('mural-search').fill('las');
    await click('mural-fit');
    await click('mural-sort');
    await wait(800);
    await check('matches', 'mural-search');
    await el('mural-search').fill('87899680');
    await click('mural-choose-87899680');
    await check('fit', 'mural-preview');
    assert.match(await el('mural-apply').innerText(), /1138,08 zł/);
    assert.match(await el('mural-texture').innerText(), /Pokaż jednolity kolor/);
    await click('mural-texture');
    assert.equal(await el('mural-image').count(), 0);
    await click('mural-texture');
    await wait(1600);
    await check('picture', 'mural-preview');
    await click('mural-x-end');
    await check('cut', 'mural-cut');
    assert.equal(await el('mural-apply').isDisabled(), true);
    await click('mural-cut');
    await click('mural-y-start');
    assert.equal(await el('mural-apply').isDisabled(), true);
    await click('mural-cut');
    await click('mural-subtract');
    await el('mural-price').fill('0');
    await check('bad-price', 'mural-price');
    assert.equal(await el('mural-apply').isDisabled(), true);
    await el('mural-price').fill('1050,50');
    await click('mural-apply');
    await wait(2400);
    await check('scene');
    await tap('Oba');
    await check('plan');
    await page.reload();
    await walls();
    await click('mural-edit-north');
    await check('saved', 'mural-preview');
    assert.match(await el('mural-apply').innerText(), /1050,50 zł/);
    await click('mural-wall-east');
    await check('east', 'mural-preview');
    if (await el('mural-cut').count()) await click('mural-cut');
    await click('mural-apply');
    await wait(1800);
    await check('moved');
    await tap('Zakupy');
    if (!(await page.getByText(/Fototapeta las zielony/).count())) await click('cost-group-sciany');
    await wait(500);
    await page
      .getByText(/Fototapeta las zielony/)
      .first()
      .evaluate((n) => n.scrollIntoView({ block: 'center' }), undefined, { timeout: 5500 });
    await check('cost');
    assert.match(await page.locator('body').innerText(), /1050,50 zł/);
    await walls();
    await click('mural-plan');
    if (page.viewportSize().width === 390) {
      const abort = (r) => r.abort();
      await page.route('**/designer/products**', abort);
      await el('mural-search').fill('Ginko');
      await wait(1000);
      await check('offline', 'mural-search');
      await page.unroute('**/designer/products**', abort);
      await tap('Spróbuj ponownie');
    } else await el('mural-search').fill('Ginko');
    await page.locator('[data-testid^="mural-choose-"]').first().waitFor({ timeout: 17000 });
    await check('remote', 'mural-search');
    await page.locator('[data-testid^="mural-choose-"]').first().click();
    await check('hint', 'mural-size-0');
    assert.equal(await el('mural-apply').isDisabled(), true);
    await click('mural-wall-north');
    await click('mural-confirm');
    if (await el('mural-cut').count()) await click('mural-cut');
    await click('mural-apply');
    await walls();
    await click('mural-edit-north');
    await click('mural-remove');
    await click('mural-edit-east');
    await check('last', 'mural-preview');
    await click('mural-close');
    await tap('Zakupy');
    await click('room-orders');
    await click('order-pickup');
    await wait(550);
    await page
      .getByText(/Tapetyexpo/)
      .first()
      .evaluate((n) => n.scrollIntoView({ block: 'center' }), undefined, { timeout: 5500 });
    await check('delivery');
    assert.match(await page.locator('body').innerText(), /1050,50 zł/);
  } catch (e) {
    await shot('failed');
    console.log((await page.locator('body').innerText()).slice(-800));
    throw e;
  }
};
