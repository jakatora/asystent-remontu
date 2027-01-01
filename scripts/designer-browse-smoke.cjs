// QA_BROWSE=1. Live index, then a dropped connection and reopening the same room.
const assert = require('node:assert/strict');
module.exports = async function browse(page, shot) {
  const tap = (t) =>
    page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 8500 });
  const el = (id) => page.getByTestId(id);
  const click = (id) => el(id).click({ timeout: 8500 });
  const body = () => page.locator('body').innerText();
  const focus = async (id, name) => {
    await el(id).evaluate((node) => node.scrollIntoView({ block: 'center' }));
    await shot(name);
    assert.ok(
      await page.locator('body').evaluate((b) => b.scrollWidth <= window.innerWidth + 1),
      'Document overflow'
    );
  };
  const input = el('find-product');
  const tile = 'store:bricomarche:gres-szkliwiony-calacata-gold-mat-60-x-60-cm';
  const cards = el('index-results').locator('[data-testid^="shop-card-"]');
  try {
    await tap('Dalej');
    await page.waitForTimeout(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-lazienka');
    await click('designer-create-submit');
    await tap('Materiały');
    await tap('Produkty');
    await click('browse-categories');
    await focus('department-tiles', 'categories');
    await click('department-tiles');
    await click('browse-more-tiles');
    await focus('browse-more-tiles', 'additional');
    const raw = el('shop-local').locator('[data-testid^="shop-card-store:"]');
    await raw.first().locator('[data-testid^="photo-"]').click({ timeout: 5000 });
    await el('photo-full').waitFor({ timeout: 5000 });
    await el('photo-full')
      .locator('img')
      .first()
      .evaluate(async (node) => node.decode());
    await shot('photo');
    await click('photo-close');
    await el('photo-dialog').waitFor({ state: 'hidden', timeout: 4500 });
    const measure = '[data-testid^="measure-store:"]';
    await el('section-search').fill('glazura');
    await raw
      .filter({ hasText: /Glazura /i })
      .first()
      .locator(measure)
      .click({ timeout: 5000 });
    assert.equal(await el('manual-floor').count(), 0);
    await focus('manual-wall', 'glaze');
    await tap('Zwiń');
    await el('section-search').fill('gres szkliwiony');
    const manual = raw
      .filter({ hasText: /Gres szkliwiony/i })
      .first()
      .locator(measure);
    await manual.click({ timeout: 5000 });
    await click('manual-wall');
    // Test input only. These values do not become catalogue data.
    for (const [i, v] of ['60', '60', '1,44'].entries()) await el('tile-value-' + i).fill(v);
    await click('manual-floor');
    assert.equal(await el('tile-value-2').inputValue(), '1,44');
    await focus('tile-value-1', 'manual');
    await tap('Zastosuj na podłodze');
    await page
      .getByText(/W całym pokoju · 5,72 m² · 5 opak/)
      .first()
      .waitFor({ timeout: 5000 });
    await tap('Produkty');
    await click('browse-categories');
    await click('department-tools');
    await click('priced-only');
    await focus('priced-only', 'priced');
    await click('local-next');
    await shot('pageTwo');
    assert.match(await el('shop-local').innerText(), /7–12/);
    for (const [name, id] of [
      ['Leroy Merlin', 'leroymerlin'],
      ['Merkury Market', 'merkurymarket'],
      ['Castorama', 'castorama'],
      ['Bricomarché', 'bricomarche'],
    ]) {
      await tap(name);
      await click('browse-index');
      await el('index-next').waitFor({ timeout: 15000 });
      assert.equal(await cards.count(), 20);
      assert.ok(
        (await cards.evaluateAll((nodes) => nodes.map((n) => n.dataset.testid))).every((key) =>
          key.startsWith('shop-card-store:' + id + ':')
        )
      );
    }
    await focus('floor-' + tile, 'index');
    await click('index-next');
    await el('index-back').waitFor({ timeout: 12000 });
    assert.equal(await el('floor-' + tile).count(), 0);
    assert.match(await el('index-results').innerText(), /Strona 2/);
    await shot('indexTwo');
    await focus('index-back', 'next');
    await page.route('**/designer/products**', (route) => route.abort());
    await click('index-back');
    await el('index-retry').waitFor({ timeout: 12000 });
    await focus('index-retry', 'offline');
    await page.unroute('**/designer/products**');
    await click('index-retry');
    await click('floor-' + tile);
    await page
      .getByText(/W całym pokoju · 5,72 m²/)
      .first()
      .waitFor({ timeout: 5500 });
    await shot('floor');
    await tap('Produkty');
    await page.route('**/designer/products**', (route) => route.abort());
    await input.fill('czarna płytka');
    const first = page.locator('[data-testid^="wall-store:"]').first();
    await first.waitFor({ timeout: 8500 });
    await first.evaluate((node) => node.scrollIntoView({ block: 'center' }));
    await shot('black');
    await first.click();
    await tap('Produkty');
    await input.fill('Beloya');
    await click('place-store:castorama:3663602317128');
    assert.equal(await el('model-field-2').inputValue(), '195');
    await shot('model');
    await click('fixture-apply');
    await page
      .getByText(/Brak wolnego miejsca/)
      .first()
      .waitFor({ timeout: 4500 });
    await click('replace-bathtub-0');
    await focus('replace-bathtub-0', 'replace');
    await click('fixture-apply');
    await el('fixture-apply').waitFor({ state: 'hidden', timeout: 6500 });
    await page.waitForTimeout(1300);
    await page.reload();
    await tap('Materiały');
    await page
      .getByText(/Calacata Gold/)
      .first()
      .waitFor({ timeout: 5500 });
    await tap('Zakupy');
    await click('cost-group-wyposazenie');
    await page
      .getByText(/Kabina prysznicowa kwadratowa GoodHome Beloya/)
      .first()
      .scrollIntoViewIfNeeded({ timeout: 5500 });
    assert.match(await body(), /798,00 zł/);
    await shot('restored');
  } catch (error) {
    await shot('failed');
    console.log((await body()).slice(0, 1250));
    throw error;
  }
};
