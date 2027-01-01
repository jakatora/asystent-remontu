// QA_ONLINE=1 against the real four-store service, with one simulated shop failure.
const assert = require('node:assert/strict');
module.exports = async function online(page, shot) {
  const tap = (t) =>
    page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 8000 });
  const el = (id) => page.getByTestId(id);
  const click = (id) => el(id).first().click({ timeout: 10000 });
  const focus = async (id, name) => {
    await el(id).first().waitFor({ timeout: 8000 });
    await el(id)
      .first()
      .evaluate((n) => n.scrollIntoView({ block: 'center' }));
    await shot(name);
    assert.deepEqual(
      await page
        .locator('body,[data-testid="online-catalog"],[data-testid="online-results"]')
        .evaluateAll((nodes) =>
          nodes.filter((n) => n.scrollWidth > n.clientWidth + 2).map((n) => n.dataset.testid || 'body')
        ),
      []
    );
  };
  const cards = el('online-results').locator('[data-testid^="shop-card-store:"]');
  const list = async () => {
    await cards.first().waitFor({ timeout: 16000 });
    return cards.evaluateAll((nodes) => nodes.map((n) => n.dataset.testid.slice(10)));
  };
  const names = (a) => [...new Set(a.map((k) => k.split(':')[1]))].sort();
  try {
    await tap('Dalej');
    await page.waitForTimeout(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-lazienka');
    await click('designer-create-submit');
    await tap('Materiały');
    await tap('Produkty');
    await click('browse-topics');
    await focus('online-group-bath', 'groups');
    await click('online-group-tiles');
    await focus('online-kind-finishcandidate-czarn', 'kinds');
    await click('online-kind-finishcandidate-czarn');
    const first = await list();
    assert.deepEqual(names(first), ['bricomarche', 'castorama', 'leroymerlin', 'merkurymarket']);
    assert.equal(first.length, 12);
    await focus('online-page', 'black');
    await click('online-next');
    const next = await list();
    assert.ok(next.every((k) => !first.includes(k)));
    await focus('online-page', 'next');
    await click('online-prev');
    assert.deepEqual(await list(), first);
    assert.equal(await page.getByText('Bricomarché', { exact: true }).filter({ visible: true }).count(), 1);
    await click('online-shop-bricomarche');
    assert.deepEqual(names(await list()), ['bricomarche']);
    assert.equal(await el('online-next').count(), 0);
    await focus('online-shop-bricomarche', 'brico');
    await click('online-all');
    await list();
    await click('online-types');
    await click('online-groups');
    await el('online-filter').fill('plafony');
    await focus('online-kind-plafon', 'filtered');
    const route = '**/designer/products?terms=plafon&store=castorama*';
    await page.route(route, (r) => r.abort());
    await click('online-kind-plafon');
    const some = await list();
    assert.equal(names(some).length, 3);
    assert.match(await el('online-partial').innerText(), /Castorama/);
    await focus('online-partial', 'partial');
    await page.unroute(route);
    await click('online-retry');
    assert.equal(names(await list()).length, 4);
    assert.equal(await el('online-partial').count(), 0);
    await click('online-shop-merkurymarket');
    await el('online-filter').fill('237490');
    const lamp = 'store:merkurymarket:237490';
    assert.deepEqual(await list(), [lamp]);
    await focus('shop-card-' + lamp, 'lamp');
    if (process.env.QA_INDEX_V11 === '1') {
      await click('online-shop-castorama');
      for (const [sku, name, pattern] of [
        ['5903855109148', 'bed', /3299,00 zł/],
        ['5903631115776', 'mattress', /479,00 zł/],
        ['5907854113427', 'manual', /Sprawdź wymiary w sklepie/],
        ['0718472888872', 'finish-photo', /Lausan/i],
      ]) {
        const card = 'shop-card-store:castorama:' + sku;
        await el('online-filter').fill(sku);
        await el(card).first().waitFor({ timeout: 15000 });
        const label = await el(card).first().innerText();
        assert.match(label, pattern);
        assert.match(await el('online-by-code').innerText(), /Plafony/);
        if (name === 'bed') assert.match(label, /Podrożało o 140,00 zł/);
        await page.waitForTimeout(600);
        await focus(card, name);
      }
      await click('online-shop-merkurymarket');
    }
    await click('online-types');
    await el('online-filter').fill('wiertarki');
    await click('online-kind-wiertarka');
    await list();
    await click('online-shop-castorama');
    const tools = await list();
    const tool = tools[0];
    assert.match(await el('shop-card-' + tool).innerText(), /Narzędzie/);
    await click('add-good-' + tool);
    await click('edit-quantity-' + tool);
    await el('quantity-' + tool).fill('2');
    await focus('quantity-' + tool, 'quantity');
    await click('save-quantity-' + tool);
    await page.reload();
    await tap('Materiały');
    await tap('Produkty');
    await el('find-product').fill(tool.split(':')[2]);
    assert.match(
      await el('edit-quantity-' + tool)
        .first()
        .innerText({ timeout: 15000 }),
      /2 szt/
    );
    await focus('edit-quantity-' + tool, 'restored');
  } catch (e) {
    await shot('failed');
    console.log((await page.locator('body').innerText()).slice(0, 800));
    throw e;
  }
};
