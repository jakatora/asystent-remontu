// QA_ESTIMATE=lazienka|pokoj. Fresh project, staged choices, undo and persistent totals.
const assert = require('node:assert/strict');
module.exports = async function estimate(page, shot, room) {
  const tap = (t) =>
    page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 8000 });
  const el = (id) => page.getByTestId(id).first();
  const click = (id) => el(id).click({ timeout: 8000 });
  const read = async (id) => (await el(id).innerText({ timeout: 8000 })).replace(/\s+/g, ' ');
  const bath = room === 'lazienka';
  const slats = !bath && process.env.QA_SLATS === '1';
  const clinker = !bath && process.env.QA_CLINKER === '1';
  const gypsum = !bath && process.env.QA_GYPSUM === '1';
  const vox = slats && process.env.QA_VOX === '1';
  const floor = 'legacy-podloga-' + (bath ? 'tiles' : 'oak-panels');
  const paint = 'legacy-sciany-paint';
  async function frame(id, name) {
    await el(id).waitFor({ timeout: 8000 });
    await el(id).evaluate((node) => node.scrollIntoView({ block: 'center' }));
    await shot(name);
    assert(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth + 1), name);
    assert(await el(id).evaluate((n) => n.scrollWidth <= n.clientWidth + 1), name);
  }
  try {
    await tap('Dalej');
    await page.waitForTimeout(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-' + room);
    await click('designer-create-submit');
    await page.getByText('Zakupy', { exact: true }).first().waitFor({ timeout: 14000 });
    await shot('room');
    await tap('Zakupy');
    await click('cost-group-podloga');
    await click('cost-line-' + floor);
    await el('price-' + floor).fill('12,345');
    await el('price-' + floor).blur();
    await frame('price-error-' + floor, 'manual-error');
    assert.match(await read('price-error-' + floor), /nie została zapisana/);
    await el('price-' + floor).fill('');
    await el('price-' + floor).blur();
    await click('price-catalog-' + floor);
    await frame('estimate-search', 'direct');
    await click('estimate-back');
    assert.match(await read('estimate-summary'), /bez ceny 2 poz/);
    await click('close-planner');
    await click('cost-group-podloga');
    await frame('plan-estimate', 'start');
    await click('plan-estimate');
    await frame('estimate-summary', 'missing');
    const before = await read('estimate-summary');
    assert.match(before, /bez ceny 2 poz/);
    await click('gap-' + floor);
    await click('estimate-mode');
    await el('estimate-price').fill('12,345');
    assert.equal(await el('estimate-add-price').count(), 0);
    await frame('estimate-price', 'invalid');
    await el('estimate-price').fill('12,34');
    await frame('estimate-add-price', 'rate');
    await click('estimate-add-price');
    await frame('estimate-change-' + floor, 'staged-rate');
    assert.match(await read('estimate-summary'), /bez ceny 1 poz/);
    await click('estimate-undo');
    assert.equal(await read('estimate-summary'), before);
    await click('gap-' + floor);
    await click('estimate-mode');
    await el('estimate-price').fill('0');
    await click('estimate-add-price');
    await click('close-planner');
    await click('plan-estimate');
    assert.equal(await read('estimate-summary'), before);
    await click('gap-' + floor);
    await frame('estimate-search', 'catalog');
    await el('estimate-search').fill('xyzzy321brak');
    await shot('empty');
    assert.equal(await el('estimate-row-0').count(), 0);
    await el('estimate-search').fill(bath ? 'czarna płytka' : 'lugano');
    await frame('estimate-row-0', 'search');
    await click('estimate-filter');
    await frame('estimate-store-merkurymarket', 'filters');
    await click('estimate-store-' + (bath ? 'merkurymarket' : 'bricomarche'));
    await frame('estimate-row-0', 'filtered');
    assert.match(await read('estimate-row-0'), bath ? /Merkury Market/ : /Bricomarché/);
    await click('estimate-ship');
    await el('estimate-zip').fill('30001');
    await frame('estimate-zip', 'address');
    assert.equal(await el('estimate-zip').inputValue(), '30-001');
    await frame('estimate-row-0', 'delivery');
    assert.match(await read('estimate-shipping-0'), /dostaw|stacjonarn|dostępność/i);
    console.log('floor', await read('estimate-row-0'));
    await click('estimate-pick-0');
    await frame('estimate-summary', 'one');
    assert.match(await read('estimate-summary'), /bez ceny 1 poz/);
    await click('gap-' + paint);
    await el('estimate-zip').waitFor({ timeout: 8000 });
    assert.equal(await el('estimate-zip').inputValue(), '30-001');
    if (bath) assert.equal(await el('estimate-wall-slats').count(), 0);
    if (bath) assert.equal(await el('estimate-wall-gypsum').count(), 0);
    await click('estimate-no-ship');
    if (!bath && process.env.QA_PANEL === '1') {
      const input = el('estimate-search');
      await input.fill('Modern Line');
      await frame('estimate-wall-slats', 'find-panel');
      await input.fill('170305');
      await frame('estimate-row-0', 'panel');
      assert.match(await read('estimate-row-0'), /121 szt\..*do 5 dni roboczych/);
      await click('estimate-ship');
      await el('estimate-zip').fill('00002');
      await frame('estimate-shipping-0-panel', 'whole');
      assert.match(await read('estimate-shipping-0'), /8463,95.*Dostawa bez opłaty.*121 szt\./);
      await input.fill('91044206');
      await frame('estimate-shipping-0', 'teaser');
      assert.match(await read('estimate-shipping-0'), /Dostawa od 99,00/);
      await input.fill('170305');
      await click('estimate-pick-0');
      await frame('estimate-summary', 'applied');
      await frame('estimate-change-' + paint, 'choice');
      assert.match(await read('estimate-change-' + paint), /do 5 dni roboczych/);
      return;
    }
    if (clinker) {
      await el('estimate-search').fill('płytka klinkierowa');
      await frame('estimate-wall-brick', 'clinker-search');
      await el('estimate-search').fill('loft brick chili');
    }
    if (gypsum) {
      await el('estimate-search').fill('Stegu Linea');
      await frame('estimate-wall-slats', 'stegu-slats');
      assert.match(await read('estimate-row-0'), /Linea Slim/);
      await el('estimate-search').fill('biała cegiełka z fugą');
      await frame('estimate-row-0', 'white');
      assert.match(await read('estimate-row-0'), /Gotowa fuga/);
      await click('estimate-wall-gypsum');
      await el('estimate-search').fill('kamień dekoracyjny');
      await frame('estimate-wall-gypsum', 'gypsum-filter');
      await frame('estimate-row-0', 'stone');
      assert.match(await read('estimate-row-0'), /City 1/);
      assert.match(await read('estimate-gypsum-0'), /4471,17 zł/);
      await el('estimate-search').fill('63167394');
    }
    if (slats) {
      await el('estimate-search').fill(vox ? 'Linerio' : '98733932');
      if (vox) {
        await page.waitForTimeout(1000);
        await frame('estimate-row-0', 'series');
        assert.match(await read('estimate-row-0'), /Linerio/i);
      }
      assert.match(await read('estimate-row-0'), /Pasy pionowe/);
      await click('estimate-wall-brick');
      await el('estimate-search').fill('loft brick chili');
      await frame('estimate-row-0', 'brick');
      assert.match(await read('estimate-row-0'), /Płytka cegłopodobna/);
      assert.match(await read('estimate-manual-mount-0'), /do wyceny w zł\/m²/);
      await click('estimate-pick-0');
      await frame('estimate-summary', 'brick-summary');
      assert.match(await page.locator('body').innerText(), /Materiały do montażu cegiełek/);
      assert.doesNotMatch(await page.locator('body').innerText(), /Klej Atlas/);
      await click('estimate-undo');
      await click('gap-' + paint);
      await el('estimate-search').fill('czarne lamele');
      await frame('estimate-row-0', 'black');
      assert.match(await read('estimate-row-0'), /Pasy pionowe/);
      await click('estimate-wall-slats');
      await click('estimate-filter');
      await click('estimate-store-bricomarche');
      await frame('estimate-row-0', 'joint');
      assert.match(await read('estimate-row-0'), /łączenie na wysokości/);
      await el('estimate-search').fill(vox ? '91044206' : '98733932');
    }
    await click('estimate-filter');
    await click(clinker ? 'estimate-store-merkurymarket' : 'estimate-store-leroymerlin');
    await frame('estimate-row-0', clinker ? 'brick' : gypsum ? 'parma' : slats ? 'panel' : 'paint');
    if (gypsum) {
      assert.match(await read('estimate-row-0'), /76 opak\. × 56,21 zł/);
      assert.match(await read('estimate-gypsum-0'), /Płytki z materiałami · 5925,43 zł/);
      await click('estimate-ship');
      await frame('estimate-shipping-0', 'fee');
      assert.match(await read('estimate-shipping-0'), /dostaw|sprzedawc/i);
      await click('estimate-no-ship');
    }
    if (vox) {
      await frame('estimate-mount-0', 'mount-offer');
      assert.match(await read('estimate-row-0'), /121 szt\. × 83,99 zł/);
      assert.match(await read('estimate-mount-0'), /Panele z klejem · 11467,50 zł/);
      assert.equal(await el('estimate-manual-mount-0').count(), 0);
    } else if (slats) assert.match(await read('estimate-row-0'), /48 szt\. × 72,99 zł/);
    console.log('wall', await read('estimate-row-0'));
    if (clinker) {
      assert.match(await read('estimate-clinker-0'), /Płytki z materiałami · 4253,12 zł/);
      await frame('estimate-clinker-0', 'preset');
      await click('estimate-clinker-pick-0');
      await frame('estimate-clinker', 'kit');
      assert.match(await read('estimate-clinker'), /1116,35 zł/);
      assert.match(await read('estimate-clinker'), /9 szt\. × 81,49 zł/);
      await click('estimate-clinker-toggle');
      await frame('estimate-clinker-details', 'details');
      assert.match(await read('estimate-clinker-details'), /8 × 5 mm/);
      await click('estimate-clinker-toggle');
    } else await click('estimate-pick-0');
    if (gypsum) {
      await frame('estimate-gypsum', 'kit');
      assert.match(await read('estimate-gypsum'), /1653,47 zł/);
      assert.match(await read('estimate-gypsum'), /23 szt\. × 60,98 zł/);
      await click('estimate-gypsum-toggle');
      await frame('estimate-gypsum-details', 'details');
      assert.match(await read('estimate-gypsum-details'), /1,5 m²/);
      await click('estimate-gypsum-toggle');
    }
    if (vox) {
      await frame('estimate-glue', 'glue');
      assert.match(await read('estimate-glue'), /637,2 m/);
      assert.match(await read('estimate-glue'), /1304,71 zł/);
    } else if (slats) {
      await frame('estimate-change-' + paint, 'slats-summary');
      assert.match(await read('estimate-summary'), /bez ceny 1 poz/);
      await click('gap-wall-mount-finish:store:leroymerlin:98733932');
      await el('estimate-price').fill('4,20');
      await frame('estimate-add-price', 'mount');
      await click('estimate-add-price');
    }
    await frame('estimate-summary', 'complete');
    const after = await read('estimate-summary');
    console.log(after);
    assert.match(after, /Wszystkie pozycje mają cenę/);
    assert.doesNotMatch(after, /NaN|undefined/);
    const total = after.match(/[0-9]+,[0-9]{2} zł/)[0];
    await click('estimate-set-address');
    await frame('estimate-budget', 'budget');
    assert.match(await read('estimate-budget'), /suma częściowa/);
    await click('estimate-parcels');
    await frame('estimate-sellers', 'sellers');
    assert.match(await read('estimate-sellers'), bath ? /Merkury Market/ : /Bricomarché/);
    assert.match(await read('estimate-sellers'), /Leroy Merlin/);
    if (clinker) assert.match(await read('estimate-sellers'), /Merkury Market/);
    if (gypsum) assert.match(await read('estimate-sellers'), /Stegu/);
    if (bath) assert.match(await read('estimate-budget'), /Wycenione dostawy · 45,00 zł/);
    const orderTotal = (await read('estimate-budget')).match(/[0-9]+,[0-9]{2} zł/)[0];
    await click('estimate-parcels');
    await frame('estimate-apply', 'accept');
    await click('estimate-apply');
    await el('plan-estimate').waitFor({ state: 'detached', timeout: 8000 });
    await frame('cost-group-podloga', 'applied');
    const cost = await read('cost-group-podloga');
    assert.match(cost, /zł/);
    await page.keyboard.press('Control+z');
    await click('plan-estimate');
    assert.equal(await read('estimate-summary'), before);
    await click('close-planner');
    await page.keyboard.press('Control+y');
    await el('plan-estimate').waitFor({ state: 'detached', timeout: 8000 });
    await page.waitForTimeout(1200);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.getByText('Zakupy', { exact: true }).first().waitFor({ timeout: 45000 });
    await tap('Zakupy');
    await frame('cost-group-podloga', 'reload');
    assert.equal(await el('plan-estimate').count(), 0);
    assert.equal(await read('cost-group-podloga'), cost);
    assert.ok((await page.locator('body').innerText()).replace(/\s+/g, ' ').includes(total));
    await click('cost-group-podloga');
    await shot('floor');
    await click('cost-group-sciany');
    await frame('cost-group-sciany', 'wall');
    if (slats) {
      const sku = 'cost-line-wall-finish:store:leroymerlin:' + (vox ? '91044206' : '98733932');
      await click(sku);
      await frame(sku, 'expanded');
      assert.match(await read(sku), vox ? /121 szt/ : /48 szt/);
      if (vox) {
        const id = 'supply-vox-linerio-290';
        await click('cost-group-wykonczenie');
        await click('cost-line-' + id);
        await frame('price-' + id, 'glue-edit');
        await click('own-cost-' + id);
        await frame('own-cost-' + id, 'owned');
        assert.match(await read('own-cost-' + id), /Uwzględnij w koszcie/);
        await click('own-cost-' + id);
        assert.match(await read('cost-line-' + id), /1304,71 zł/);
        await click('plan-tools');
        await click('kit-seal');
        await frame('kit-seal-0-add', 'tool');
        assert.match(await page.locator('body').innerText(), /Condor/i);
        await click('close-planner');
      }
    } else if (gypsum || clinker) {
      await frame(
        'cost-line-wall-tile:store:' + (clinker ? 'merkurymarket:9963' : 'leroymerlin:63167394'),
        clinker ? 'clinker' : 'plaster'
      );
      const id = clinker ? 'supply-clinker-43954400' : 'supply-stegu-glue';
      await click('cost-group-wykonczenie');
      await click('cost-line-' + id);
      await frame('price-' + id, 'glue-edit');
      await click('own-cost-' + id);
      await frame('own-cost-' + id, 'owned');
      assert.match(await read('own-cost-' + id), /Uwzględnij w koszcie/);
      await click('own-cost-' + id);
      assert.match(await read('cost-line-' + id), clinker ? /297,96 zł/ : /1402,54 zł/);
      await click('plan-tools');
      if (clinker) {
        await click('kit-grout');
        await frame('kit-grout-0-add', 'sponge');
      } else {
        await click('kit-gypsum');
        await page.waitForTimeout(600);
        await frame('kit-gypsum-0-add', 'saws');
        assert.match(await page.locator('body').innerText(), /Magnusson/);
        const initial = await read('kit-total');
        await click('kit-gypsum-0-add');
        await frame('kit-gypsum-0-add', 'saw-added');
        assert.notEqual(await read('kit-total'), initial);
        await click('kit-gypsum-0-add');
        assert.equal(await read('kit-total'), initial);
      }
      await click('kit-roll');
      await frame('kit-roll-0-add', 'brush');
      await click('close-planner');
    } else if (!bath) await frame('cost-line-wall-finish:store:leroymerlin:82648374', 'swatch');
    await click('room-orders');
    await page.locator('[data-testid^="mark-"]').first().waitFor({ timeout: 11000 });
    await shot('orders');
    const orders = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
    assert.ok(orders.includes(orderTotal), orderTotal);
    assert.match(orders, bath ? /Merkury Market/ : /Bricomarché/);
    assert.match(orders, /Leroy Merlin/);
    assert.doesNotMatch(orders, /NaN|undefined/);
  } catch (e) {
    console.error((await page.locator('body').innerText()).slice(-900));
    await shot('failed');
    throw e;
  }
};
