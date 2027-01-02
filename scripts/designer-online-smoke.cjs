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
    if (process.env.QA_INDEX_CODES === '1') {
      const field = el('online-filter');
      const card = (key) => el('shop-card-store:' + key).first();
      const panel = 'bricomarche:panel-podlogowy-dab-lugano-ac5-8mm';
      const other = 'castorama:4003992570830';
      await focus('online-filter', 'start');
      await field.pressSequentially('4003992570830', { delay: 55 });
      assert.equal(await field.inputValue(), '4003992570830');
      assert.ok(await field.evaluate((n) => document.activeElement === n));
      assert.deepEqual(names(await list()), ['bricomarche', 'castorama']);
      assert.match(await card(other).innerText(), /98,61 zł/);
      assert.match(await card(panel).innerText(), /108,50 zł/);
      await focus('online-by-code', 'barcode');
      await click('online-shop-bricomarche');
      assert.deepEqual(await list(), ['store:' + panel]);
      await focus('shop-card-store:' + panel, 'panel');
      await field.clear();
      await el('online-group-tiles').waitFor();
      for (const [label, key, pattern, title] of [
        ['Kod sklepu 3513539', 'merkurymarket:151995', /Kod sklepu 3513539/, 'tile'],
        ['4828967', 'merkurymarket:223046', /Kod sklepu 4828967/, 'door'],
        [
          '5906365463045',
          'bricomarche:szafka-kuchenna-a80-wiszaca-2d0s-dsm-bialy',
          /5906365457419 lub 5906365463045/,
          'pair',
        ],
        ['Kod produktu 5001014', 'merkurymarket:231600', /Kod sklepu 5001014/, 'handle'],
        ['3360627', 'merkurymarket:134762', /Kod sklepu 3360627/, 'cabinet'],
        ['5907553800673', 'bricomarche:blat-alhambra-3050-x-600-x-38-mm-u2r5-juan-2', /397,00 zł/, 'top'],
      ]) {
        await field.fill(label);
        await card(key).waitFor({ timeout: 15000 });
        assert.match(await card(key).innerText(), pattern);
        await page.waitForTimeout(600);
        await focus('shop-card-store:' + key, title);
        if (['door', 'pair', 'handle'].includes(title)) await click('add-good-store:' + key);
      }
      const lost = '**/designer/products?terms=3514597&store=merkurymarket*';
      await page.route(lost, (r) => r.abort());
      await field.fill('3514597');
      await el('online-saved-offers').waitFor({ timeout: 15000 });
      assert.match(await el('online-saved-offers').innerText(), /Kod sklepu 3514597/);
      await focus('online-partial', 'offline');
      await click('add-good-store:merkurymarket:102847');
      await page.unroute(lost);
      await click('online-retry');
      assert.deepEqual(await list(), ['store:merkurymarket:102847']);
      assert.equal(await el('online-saved-offers').count(), 0);
      await field.fill('5901503230848 Brico');
      const sigurd = 'bricomarche:gres-szkliwiony-rektyfikowany-sigurd-wood-brown-30-x-120-cm';
      await card(sigurd).waitFor({ timeout: 15000 });
      assert.match(await card(sigurd).innerText(), /5901503218693 lub 5901503230848/);
      await focus('shop-card-store:' + sigurd, 'double');
      const silver = 'bricomarche:gres-szkliwiony-silver-peak-grey-matt-59-8-x-59-8-cm-gat-i';
      const lag = '**/designer/products?terms=5901771051565&store=bricomarche*';
      await page.route(lag, async (r) => {
        const response = await r.fetch();
        const json = await response.json();
        await r.fulfill({ response, json: { ...json, items: [] } });
      });
      await field.fill('5901771051565 Brico');
      await card(silver).waitFor({ timeout: 15000 });
      assert.match(await el('online-saved-offers').innerText(), /2050003104272 lub 5901771051565/);
      assert.equal(await el('online-not-found').count(), 0);
      await focus('online-saved-offers', 'silver');
      await page.unroute(lag);
      await field.fill('99999999999999');
      await focus('online-not-found', 'absent');
      await field.fill('EAN: 4 003992 570830 Brico');
      assert.deepEqual(await list(), ['store:' + panel]);
      await click('online-all');
      assert.deepEqual(names(await list()), ['bricomarche', 'castorama']);
      await field.fill('plafony');
      await focus('online-kind-plafon', 'topics');
      await tap('Zakupy');
      const opened = page.waitForEvent('popup', { timeout: 12000 });
      await click('room-list-print');
      const report = await opened;
      await report.getByRole('heading', { name: 'Lista do sklepu' }).waitFor({ timeout: 9000 });
      const row = (label) => report.locator('article').filter({ hasText: label });
      for (const label of ['Kod 4828967', 'Kod 5001014', '5906365457419', 'Kod 3514597']) {
        assert.equal(await row(label).count(), 1, label);
        assert.equal(await row(label).locator('.barcode').count(), 0, label);
      }
      assert.match(await row('5906365457419').innerText(), /5906365463045/);
      assert.ok(await report.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
      await row('Kod 4828967').evaluate((n) => n.scrollIntoView({ block: 'center' }));
      await report.screenshot({ path: require('node:path').join(process.argv[3], 'printed.png') });
      await row('5906365457419').evaluate((n) => n.scrollIntoView({ block: 'center' }));
      await report.screenshot({ path: require('node:path').join(process.argv[3], 'printed-pair.png') });
      await report.close();
      return;
    }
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
