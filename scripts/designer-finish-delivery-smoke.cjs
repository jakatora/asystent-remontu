// QA_FINISH_DELIVERY=1. Local, disposable project. No store transactions.
const assert = require('node:assert/strict');
module.exports = async function run(page, shot) {
  const tap = (t) =>
    page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 8000 });
  const el = (id) => page.getByTestId(id).first();
  const click = (id) => el(id).click({ timeout: 8000 });
  const read = async (id) => (await el(id).innerText({ timeout: 7500 })).replace(/\u00a0/g, ' ');
  const check = async (name, id) => {
    await el(id).evaluate((node) => node.scrollIntoView({ block: 'center' }), undefined, { timeout: 8500 });
    if (process.env.QA_TILE_PHOTOS === '1' && (name === 'basket' || name === 'advice')) {
      const expected = name === 'basket' ? ['151995', '108329'] : ['151995'];
      await page.waitForFunction(
        (ids) =>
          ids.every((id) =>
            Array.from(document.images).some(
              (img) => img.src.includes('/sklep_oferta/' + id + '/') && img.complete && img.naturalWidth > 0
            )
          ),
        expected,
        { timeout: 12000 }
      );
    }
    await page.waitForTimeout(380);
    await shot(name);
    assert(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth + 1), 'width overflow');
  };
  const input = el('find-product');
  const first = 'solace-black-60',
    second = 'leroy-toronto-60';
  try {
    await tap('Dalej');
    await page.waitForTimeout(300);
    await tap('Pomiń');
    await click('designer-banner');
    if (process.env.QA_CAST_DPD)
      return await require('./designer-cast-dpd-smoke.cjs')({ page, shot, tap, click, el, read, check });
    if (process.env.QA_PATTERN_PAIRS)
      return await require('./designer-pattern-pairs-smoke.cjs')({ page, tap, click, el, read, check });
    if (process.env.QA_PATTERN_WALL)
      return await require('./designer-pattern-walls-smoke.cjs')({ page, tap, click, el, read, check });
    if (process.env.QA_PATTERN_SHOP)
      return await require('./designer-pattern-smoke.cjs')({ page, shot, tap, click, el, read, check });
    if (process.env.QA_KIT_RANK)
      return await require('./designer-kits-smoke.cjs')({ page, shot, tap, click, el, read, check, input });
    if (process.env.QA_TILE_KIT) {
      const mode = process.env.QA_TILE_KIT;
      const split = mode === 'split';
      const otherStore = mode === 'other';
      const patch = mode === 'patch';
      const wall = mode === 'walls';
      await click('start-lazienka');
      await click('designer-create-submit');
      await tap('Materiały');
      if (mode === 'free') {
        const id = 'finish-tile:store:merkurymarket:113663';
        await input.fill('113663');
        await click(id);
        await tap('Ściany');
        await input.fill('113663');
        await click(id);
        await tap('Zakupy');
        await click('plan-packs');
        await click('packs-adhesive');
        await click('tile-kit-ship');
        const zip = el('tile-kit-zip');
        await zip.fill('00002');
        await check('free', 'tile-kit-amount');
        assert.match(
          await read('tile-kit-amount'),
          /Z dostawą · 6960,05 zł[\s\S]+Dostawa bez opłaty[\s\S]+tańsza o 238,00 zł/
        );
        await click('tile-kit-compare');
        await check('national', 'tile-kit-other-castorama');
        assert.match(await read('tile-kit-other-castorama'), /tańszy o 30,94/);
        await zip.fill('30001');
        await check('local', 'tile-kit-other-castorama');
        assert.match(await read('tile-kit-other-castorama'), /poniżej 88,06/);
        assert.match(await read('tile-kit-amount'), /transport lokalny[\s\S]+tańsza o 45,00/);
        return;
      }
      await input.fill(patch ? '69448' : '151995');
      await click('finish-' + (patch ? 'tile:store:merkurymarket:69448' : first));
      if (wall) {
        await tap('Ściany');
        await input.fill('108329');
        await click('finish-tile:store:merkurymarket:108329');
      }
      await tap('Zakupy');
      await click('plan-packs');
      await click('packs-adhesive');
      await check('start', 'tile-kit-ship');
      const amount = () => read('tile-kit-amount');
      assert.match(await amount(), /Bez dostawy/);
      await click('tile-kit-ship');
      const zip = el('tile-kit-zip');
      await zip.fill('30020');
      await check('ambiguous', 'tile-kit-area-Kraków');
      assert.match(await amount(), /Bez dostawy/);
      await click('tile-kit-area-Kraków');
      await check('local', 'tile-kit-amount');
      const local = patch ? '622,12' : wall ? '3369,49' : '957,78';
      assert.ok((await amount()).includes(local + ' zł'));
      assert.match(await amount(), /transport lokalny[\s\S]+tańsza o 45,00/);
      await zip.fill('00002');
      const price = patch ? '696,12' : wall ? '3488,49' : '1031,78';
      await check('joint', 'tile-kit-amount');
      assert.ok((await amount()).includes(price + ' zł'));
      assert.match(await amount(), /Dostawa · 119,00 zł[\s\S]+Przelew tradycyjny[\s\S]+tańsza o 119,00 zł/);
      await click('tile-kit-compare');
      await check('compare', 'tile-kit-other-castorama');
      const other = await read('tile-kit-other-castorama');
      assert.ok(other.includes((patch ? '661,12' : wall ? '3424,45' : '1007,76') + ' zł'));
      assert.ok(other.includes('poniżej ' + (patch ? '35,00' : wall ? '64,04' : '24,02') + ' zł'));
      assert.match(await read('tile-kit-other-bricomarche'), /tańszy o/);
      await click('tile-kit-pick-castorama');
      assert.match(await read('pack-summary'), /Castorama/);
      await click('tile-kit-compare');
      if (mode === 'floor' || split) {
        await click('pack-details');
        await el('pack-rate').fill('0,2');
        await check('separate', 'tile-kit-amount');
        assert.match(
          await amount(),
          /Dwa zamówienia · 953,78 zł[\s\S]+133,99[\s\S]+14,99[\s\S]+do potwierdzenia/
        );
        if (split) {
          await click('pack-details');
        } else {
          await el('pack-rate').fill('1234');
          assert.equal(await el('tile-kit-amount').count(), 0);
          assert.ok(await el('pack-apply').isDisabled());
          await el('pack-rate').fill('');
          await click('pack-details');
          await check('reset', 'tile-kit-amount');
          assert.match(await amount(), /1031,78 zł/);
        }
      }
      if (!otherStore) {
        await click('tile-kit-select');
        await check('chosen', 'tile-kit-chosen');
        assert.match(await read('pack-summary'), /Merkury Market/);
        if (patch) assert.match(await read('pack-summary'), /1 × 20 kg \+ 1 × 5 kg|1 × 5 kg \+ 1 × 20 kg/);
      } else {
        await check('other-chosen', 'pack-summary');
        assert.match(await read('pack-summary'), /Castorama.+1 × 25 kg \+ 1 × 5 kg/);
        assert.match(await read('pack-apply'), /103,96/);
      }
      await click('pack-apply');
      await page.waitForTimeout(1000);
      await page.reload();
      await tap('Zakupy');
      await click('room-orders');
      const body = async () => (await page.locator('body').innerText()).replace(/\s+/g, ' ');
      await check('cart', patch ? 'mark-69448' : 'mark-151995');
      assert.equal(await el('orders-zip').inputValue(), '00-002');
      if (otherStore) {
        assert.doesNotMatch(await body(), /Płytki i klej z dostawą/);
        assert.ok((await body()).includes('Razem z dostawą · 903,80 zł'));
        assert.equal(await el('mark-59114').count(), 0);
        await check('glue', 'mark-5905400488555');
        return;
      }
      if (split) {
        assert.match(
          await body(),
          /2 osobne zamówienia.+Płytki i klej z dostawą · 953,78 zł.+Dostawa płytek 119,00 zł, kleju 14,99 zł.+do potwierdzenia/
        );
      } else assert.ok((await body()).includes('Płytki i klej z dostawą · ' + price + ' zł'));
      await check('cart-total', 'orders-total');
      if (!split) await click('mark-59114');
      if (patch || split) await click('mark-59115');
      await check('remaining', patch ? 'mark-69448' : 'mark-151995');
      assert.doesNotMatch(await body(), /Płytki i klej z dostawą/);
      assert.ok(
        (await body()).includes(
          'Razem z dostawą · ' + (patch ? '597,14' : wall ? '3104,55' : '903,80') + ' zł'
        )
      );
      return;
    }
    if (process.env.QA_TILE_GOODS === '1') {
      await click('start-lazienka');
      await click('designer-create-submit');
      await tap('Zakupy');
      await click('plan-estimate');
      await click('gap-legacy-podloga-tiles');
      await el('estimate-search').fill('69448');
      await check('estimate', 'estimate-row-0');
      assert.match(await read('estimate-row-0'), /6,65 m² × 71,90 zł\/m²[\s\S]+478,14/);
      await click('estimate-pick-0');
      await check('price', 'estimate-change-legacy-podloga-tiles');
      assert.match(await read('estimate-change-legacy-podloga-tiles'), /6,65 m² × 71,90 zł\/m²[\s\S]+478,14/);
      await click('estimate-undo');
      await click('close-planner');
      await tap('Materiały');
      await tap('Produkty');
      const good = 'store:merkurymarket:69448';
      await input.fill(
        'https://www.merkurymarket.pl/produkt/gres-patchwork-vertigo-black-29-829-8,69448.html'
      );
      await el('shop-card-' + good)
        .getByText('Do zakupów', { exact: true })
        .click({ timeout: 8000 });
      await check('lead', 'panel-info-' + good);
      assert.match(await read('panel-info-' + good), /Na zamówienie · do 7 dni/);
      await click('edit-quantity-' + good);
      await el('quantity-' + good).fill('5');
      await check('quantity', 'save-quantity-' + good);
      assert.match(await read('shop-card-' + good), /6,65 m² × 71,90 zł\/m² = 478,14 zł/);
      await click('save-quantity-' + good);
      await check('saved', 'purchase-calculation-' + good);
      assert.match(
        await read('purchase-calculation-' + good),
        /5 opak. · 6,65 m² × 71,90 zł\/m² = 478,14 zł/
      );
      return;
    }
    if (process.env.QA_TILE_SPARE === '1') {
      await click('start-pokoj');
      await page.locator('input[value="3.8"]').first().fill('9');
      await page.locator('input[value="3.2"]').first().fill('5.9');
      await click('designer-create-submit');
      await tap('Materiały');
      await input.fill('151995');
      await click('surface-ship');
      const zip = el('surface-zip');
      await zip.fill('00002');
      const id = 'surface-fee-' + first;
      await check('advice', id + '-option');
      assert.match(
        await read(id),
        /6673,36[\s\S]+238,00[\s\S]+41 opak.[\s\S]+42 opak.[\s\S]+6592,32[\s\S]+81,04/
      );
      await zip.fill('30001');
      await check('no-advice', id);
      assert.match(await read(id), /6435,36 zł[\s\S]+Dostawa bez opłaty/);
      assert.equal(await el(id + '-option').count(), 0);
      return;
    }
    if (process.env.QA_PANEL === '1') {
      await click('start-pokoj');
      const split = process.env.QA_PANEL_SPLIT === '1';
      if (split) await page.locator('input[value="3.8"]').first().fill('7');
      await click('designer-create-submit');
      await tap('Materiały');
      await tap('Ściany');
      await tap('Północ');
      const code = 'finish:store:merkurymarket:170305';
      const other = 'finish:store:merkurymarket:106004';
      await input.fill('170305');
      await click('surface-ship');
      const zip = el('surface-zip');
      await zip.fill('00002');
      await check('north', 'surface-fee-' + code + '-panel');
      if (split) {
        assert.match(
          await read('surface-fee-' + code),
          /4396,98[\s\S]+199,98[\s\S]+27 szt. \+ 33 szt.[\s\S]+49,02/
        );
        await click('compare-' + code);
        await click('sample-parcels');
        await check('split', 'sample-sellers');
        assert.match(await read('sample-sellers'), /2 osobne zamówienia[\s\S]+27 szt.[\s\S]+33 szt./);
        return;
      }
      assert.match(await read('surface-fee-' + code), /2408,34[\s\S]+99,99[\s\S]+33 szt\./);
      assert.match(await read('lead-' + code), /do 5 dni roboczych/);
      await zip.fill('30001');
      await check('local', 'surface-fee-' + code + '-panel');
      assert.match(await read('surface-fee-' + code), /2308,35[\s\S]+bez opłaty[\s\S]+Kraków/);
      await zip.fill('00002');
      await click('compare-' + code);
      await check('one', 'sample-fee-0');
      assert.match(await read('sample-fee-0'), /99,99/);
      await click('compare-more');
      await input.fill('106004');
      await check('linerio', 'slats-' + other);
      assert.match(await read('lead-' + other), /Na zamówienie · do 10 dni/);
      await click('compare-' + other);
      await check('both', 'sample-fee-1');
      assert.match(await read('sample-fee-1'), /3217,35[\s\S]+249,00/);
      await click('sample-parcels');
      await check('summary', 'sample-sellers');
      assert.match(await read('sample-sellers'), /Wycena koszyka z/);
      await click('compare-apply');
      await check('applied-panel', 'selected-panel-lead');
      assert.match(await read('selected-surface-quantity'), /Północ[\s\S]+33 szt\./);
      assert.match(await read('selected-panel-lead'), /Na zamówienie · do 10 dni/);
      return;
    }
    await click('start-lazienka');
    await click('designer-create-submit');
    await tap('Materiały');
    const wall = process.env.QA_FINISH_WALL === '1';
    if (wall) await tap('Ściany');
    await input.fill('czarna płytka');
    await click('surface-ship');
    const zip = el('surface-zip');
    if (process.env.QA_TILE_CHECKOUT === '1') {
      await zip.fill('00002');
      await check('rank-pl', 'surface-delivery-count');
      assert.match(await read('surface-delivery-count'), /24 z 156/);
      const tile = 'tile:store:merkurymarket:69448';
      await input.fill('69448');
      await check('area-charge', 'surface-fee-' + tile + '-tiles');
      assert.match(await read('tile-charge-' + tile), /6,65 m² × 71,90 zł\/m²/);
      assert.match(
        await read('surface-fee-' + tile),
        /597,14 zł[\s\S]+119,00 zł[\s\S]+przelewem tradycyjnym/
      );
      await input.fill('151995');
      await click('finish-' + first);
      await tap('Ściany');
      await input.fill('108329');
      await click('finish-tile:store:merkurymarket:108329');
      await page.waitForTimeout(950);
      await page.reload();
      await tap('Zakupy');
      await click('room-orders');
      await check('basket', 'mark-151995');
      assert.equal(await el('orders-zip').inputValue(), '00-002');
      const body = async () => (await page.locator('body').innerText()).replace(/\s+/g, ' ');
      assert.match(
        await body(),
        /Wycena koszyka z .+przelew tradycyjny.+Razem z dostawą · 3104,55 zł.+2985,55 zł.+119,00 zł/
      );
      await click('mark-108329');
      await check('remaining', 'mark-151995');
      assert.match(
        await body(),
        /Wycena koszyka z .+przelew tradycyjny.+Razem z dostawą · 903,80 zł.+784,80 zł.+119,00 zł/
      );
      assert.equal(await el('mark-108329').count(), 0);
      return;
    }
    await zip.fill('30020');
    await check('ambiguous', 'surface-area-Kraków');
    assert.equal(await el('surface-delivery-count').count(), 0);
    await click('surface-area-Kraków');
    await check('rank', 'surface-delivery-count');
    if (wall) {
      assert.match(await read('surface-delivery-count'), /34 z 129/);
      await input.fill('71434750');
      await check('seller', 'finish-tile:store:leroymerlin:71434750');
      assert.match(await read('finish-tile:store:leroymerlin:71434750'), /NEXTERIO[\s\S]+Dostawa od 99,99/);
      await input.fill('151995');
      await check('walls', 'surface-fee-' + first);
      assert.match(await read('surface-fee-' + first), /Dostawa bez opłaty/);
      await tap('Północ');
      await input.fill('151995');
      await check('north', 'surface-fee-' + first);
      assert.match(await read('surface-fee-' + first), /W tym dostawa 45,00/);
      await click('compare-' + first);
      await check('sample-north', 'sample-fee-0');
      assert.match(await read('sample-fee-0'), /W tym dostawa 45,00/);
      await click('sample-parcels');
      await check('sample-north-parcels', 'sample-sellers');
      await click('compare-apply');
      await check('applied', 'selected-surface-quantity');
      assert.match(await read('selected-surface-quantity'), /Północ/);
      return;
    }
    assert.match(await read('surface-delivery-count'), /24 z 156/);
    const amounts = (await page.locator('[data-testid^="surface-fee-"]').allInnerTexts()).map((s) => {
      assert.match(s, /W tym dostawa 45,00/);
      return Number(s.match(/Z dostawą · ([0-9,]+)/)[1].replace(',', '.'));
    });
    assert(amounts.length >= 2);
    assert.deepEqual(
      amounts,
      [...amounts].sort((a, b) => a - b)
    );
    await check('ranked', 'surface-fee-tile:store:merkurymarket:69448');
    await input.fill('97094202');
    const partner = 'surface-fee-tile:store:leroymerlin:97094202';
    await check('partner', partner);
    assert.match(await read(partner), /od 119,99/);
    assert.equal((await read('finish-tile:store:leroymerlin:97094202')).match(/Mexen PL/g)?.length, 1);
    assert.doesNotMatch(await read(partner), /Z dostawą ·/);
    if (process.env.QA_FINISH_PARTNER === '1') {
      await click('finish-tile:store:leroymerlin:97094202');
      await page.waitForTimeout(650);
      await tap('Zakupy');
      await click('room-orders');
      await check('partner-cart', 'mark-97094202');
      const body = (await page.locator('body').innerText()).replace(/\u00a0/g, ' ');
      assert.match(body, /Leroy Merlin · Mexen PL/);
      assert.match(body, /Wysyłka od 119,99 zł wg karty/);
      assert.match(body, /sprawdź koszt wysyłki u sprzedawcy/i);
      return;
    }
    await input.fill('92719971');
    const promo = 'surface-fee-tile:store:leroymerlin:92719971';
    await check('from-free', promo);
    assert.match(await read(promo), /Możliwa bezpłatna dostawa/);
    assert.doesNotMatch(await read(promo), /Z dostawą ·/);
    await input.fill('151995');
    await check('solace', 'surface-fee-' + first);
    assert.match(await read('surface-fee-' + first), /829,80 zł/);
    await click('compare-' + first);
    await check('selected', 'sample-fee-0');
    assert.match(await read('sample-summary'), /829,80 zł z dostawą/);
    assert.equal(await el('sample-zip').inputValue(), '30-020');
    assert.match(await read('sample-fee-0'), /829,80 zł/);
    await click('compare-more');
    await input.fill('82800797');
    await click('compare-' + second);
    await check('samples', 'sample-1');
    assert.match(await read('sample-fee-1'), /Dostawa od 99,00 zł/);
    assert.match(await read('compare-budget'), /suma częściowa/);
    assert.doesNotMatch(await read('compare-dialog'), /Najniższy koszt/);
    await click('sample-no-ship');
    assert.match(await read('compare-dialog'), /Najniższy koszt/);
    await click('sample-ship');
    await el('sample-zip').fill('00002');
    await check('national', 'sample-fee-0');
    assert.match(await read('sample-fee-0'), /903,80 zł[\s\S]+119,00 zł/);
    await el('sample-zip').fill('30001');
    await click('sample-0');
    await click('sample-parcels');
    await check('parcels', 'sample-sellers');
    assert.match(await read('sample-sellers'), /Merkury Market[\s\S]+45,00 zł/);
    const partial = (await read('compare-budget')).match(/([0-9]+,\d\d) zł/)[1];
    await click('compare-apply');
    await el('compare-dialog').waitFor({ state: 'hidden', timeout: 8500 });
    await page.waitForTimeout(950);
    await page.reload();
    await tap('Zakupy');
    await click('room-orders');
    await check('order', 'orders-total');
    assert.equal(await el('orders-zip').inputValue(), '30-001');
    assert.ok(
      (await read('orders-total')).includes(partial),
      partial + ' vs ' + (await read('orders-total'))
    );
    await check('tile', 'mark-151995');
    assert.match(
      (await page.locator('body').innerText()).replace(/\u00a0/g, ' '),
      /Dostawa wg cennika · 45,00 zł/
    );
  } catch (e) {
    await shot('failed');
    console.log((await page.locator('body').innerText()).slice(0, 1040));
    throw e;
  }
};
