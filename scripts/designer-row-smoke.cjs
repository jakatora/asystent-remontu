// QA_ROW=1, with the kitchen's real starter layout. No modifications to any existing project.
const assert = require('node:assert/strict');
const path = require('node:path');
module.exports = async function row(page, shot) {
  const tap = (t) =>
    page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 8000 });
  const el = (id) => page.getByTestId(id).first();
  const click = (id) => el(id).click({ timeout: 8000 });
  const wait = (ms) => page.waitForTimeout(ms);
  async function check(name) {
    await wait(480);
    assert.ok(
      await page.evaluate(() => document.body.scrollWidth <= window.innerWidth + 1),
      'Document overflow'
    );
    await shot(name);
  }
  async function focus(id, name) {
    await el(id).waitFor({ timeout: 8000 });
    await el(id).evaluate((node) => node.scrollIntoView({ block: 'center' }));
    await check(name);
  }
  const open = async () => {
    await tap('Meble');
    await click('kitchen-plan');
  };
  try {
    await tap('Dalej');
    await wait(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-kuchnia');
    await click('designer-create-submit');
    await tap('Meble');
    await focus('kitchen-plan', 'entry');
    await click('kitchen-plan');
    await check('start');
    await click('row-edit-0');
    if (process.env.QA_ROW_STORES === '1') {
      await click('row-back');
      await click('open-handles');
      await el('handle-count').fill('9');
      await click('handle-shop-castorama');
      await el('handle-spacing').fill('192');
      await el('handle-search').fill('czarny Dukkah');
      const d = '5059340482002';
      await focus('handle-card-' + d, 'cast');
      assert.match(await el('handle-card-' + d).innerText(), /16–20 mm/);
      assert.match(await el('handle-card-' + d).innerText(), /344,90/);
      await el('handle-spacing').fill('257');
      assert.equal(await el('handle-card-' + d).count(), 0);
      await focus('handle-results', 'no-match');
      await el('handle-spacing').fill('');
      await click('handle-shop-bricomarche');
      await el('handle-search').fill('5908211484761');
      const br = 'uchwyt-meblowy-u-d-u3756-128-czarny';
      await focus('handle-card-' + br, 'brico');
      assert.match(await el('handle-card-' + br).innerText(), /97,11/);
      await click('handle-ship');
      await el('handle-zip').fill('30001');
      await focus('handle-quote-' + br, 'local');
      assert.match(await el('handle-quote-' + br).innerText(), /97,11/);
      assert.match(await el('handle-quote-' + br).innerText(), /do potwierdzenia/);
      await click('handle-add-' + br);
      await focus('handles-added', 'confirmed');
      await click('row-close');
      await wait(1000);
      await page.reload();
      await open();
      await click('open-handles');
      await el('handle-count').fill('1');
      await el('handle-search').fill('5908211484761');
      await click('handle-room');
      await focus('handle-quote-' + br, 'restored');
      assert.match(await el('handle-quote-' + br).innerText(), /107,90/);
      return;
    }
    if (process.env.QA_ROW_HARDWARE === '1' || process.env.QA_ROW_TOPS === '1') {
      const shown = async (id, re) => {
        await page.waitForFunction(
          ([key, part]) =>
            new RegExp(part, 'i').test(
              (document.querySelector('[data-testid="' + key + '"]')?.textContent ?? '').replace(
                /\u00a0/g,
                ' '
              )
            ),
          [id, re.source],
          { timeout: 9500 }
        );
      };
      // Already on the plan: three cabinets eligible for one shared delivery.
      await click('row-ship');
      await el('row-zip').fill('00002');
      await el('row-search').fill('Valorous');
      await shown('row-delivery-0', /906,00/);
      await click('row-suggest-0');
      await click('row-swap-0');
      await el('row-search').fill('7327940');
      await shown('cabinet-delivery-238042', /243,99/);
      await click('row-pick-238042');
      await shown('row-total-delivered', /866,00/);
      await click('row-save');
      await wait(970);
      await open();
      if (process.env.QA_ROW_TOPS === '1') {
        await click('open-tops');
        await shown('top-measure', /240 × 60 cm/);
        await focus('top-measure', 'tops');
        const find = async (q) => el('top-search').fill(q);
        await find('czarny blat');
        await shown('top-card-237979', /249,95/);
        await click('top-plan-237979');
        await shown('top-cuts-237979', /63,7/);
        await focus('top-cuts-237979', 'cuts');
        await shown('top-quote-237979', /1115,95/);
        await focus('top-quote-237979', 'quoted');
        await click('top-details-237979');
        await shown('top-lines-237979', /Valorous/);
        await focus('top-lines-237979', 'included');
        await click('top-alone');
        await shown('top-quote-237979', /348,95/);
        await focus('top-quote-237979', 'alone');
        await el('top-zip').fill('30001');
        await shown('top-quote-237979', /294,95/);
        await focus('top-quote-237979', 'krakow');
        await el('top-thick').fill('99');
        await shown('top-results', /Brak pasujących/);
        await focus('top-results', 'none');
        await el('top-thick').fill('');
        await click('top-shop-bricomarche');
        await find('blat biały kamień');
        const br = 'blat-bialy-kamien-3050-x-600-x-38-mm-u2r5-juan';
        await shown('top-card-' + br, /349,00/);
        await shown('top-quote-' + br, /do potwierdzenia/);
        await focus('top-card-' + br, 'brico');
        await click('top-shop-leroymerlin');
        await find('83282281');
        await shown('top-card-83282281', /375,00/);
        await focus('top-card-83282281', 'leroy');
        await click('top-shop-castorama');
        await find('5903246290523');
        await shown('top-card-5903246290523', /708,00/);
        await focus('top-card-5903246290523', 'cast');
        await click('top-shop-all');
        await el('top-zip').fill('00002');
        await click('top-room');
        await find('5601782');
        await shown('top-quote-237979', /1115,95/);
        await click('top-add-237979');
        await shown('handles-added', /K205/);
        await shown('top-summary', /Obmiar dla obecnego układu/);
        await focus('open-tops', 'added');
        await click('row-close');
        await wait(1000);
        await page.reload();
        await open();
        await click('open-tops');
        await shown('top-selected', /K205/);
        await click('top-saved-plan');
        await shown('top-saved-cuts', /63,7/);
        await focus('top-selected', 'saved');
        await find('237979');
        await shown('top-card-237979', /Masz już ten blat/);
        await shown('top-quote-237979', /1115,95/);
        await find('237976');
        await shown('top-delta-237976', /50,00 zł więcej/);
        await click('top-add-237976');
        await focus('top-confirm', 'confirm');
        await click('top-cancel');
        await click('top-add-237976');
        await click('top-confirm');
        await shown('handles-added', /CREMONA/);
        await click('row-close');
        await tap('Zakupy');
        const popup = page.waitForEvent('popup', { timeout: 10000 });
        await tap('Eksportuj kosztorys');
        const print = await popup;
        const head = print.getByRole('heading', { name: 'Blaty kuchenne', exact: true }).first();
        await head.waitFor({ timeout: 8000 });
        const text = await print.locator('body').innerText();
        assert.match(text, /odc. 1 \(240 × 60 cm\)/);
        assert.doesNotMatch(text, /K205 BETON/);
        await print.setViewportSize({ width: 980, height: 700 });
        await head.evaluate((n) => n.scrollIntoView({ block: 'center' }));
        await print.screenshot({ path: path.join(process.argv[3], 'print.png') });
        await print.close();
        await click('room-orders');
        await el('orders-zip').fill('00002');
        await focus('mark-237976', 'group');
        const body = await page.locator('body').innerText();
        assert.match(body, /1066,95 zł/);
        assert.match(body, /Dostawa wg cennika · 99,00 zł/);
        await click('mark-237976');
        await page
          .getByText(/^767,00 zł$/)
          .first()
          .waitFor({ timeout: 5000 });
        await focus('mark-238042', 'bought');
        return;
      }
      await click('open-handles');
      await el('handle-count').fill('9');
      await shown('handle-results', /8 z \d+/);
      await focus('handle-results', 'by-price');
      await shown('handle-quote-78328', /41,90/);
      await focus('handle-card-78328', 'courier');
      await click('handle-room');
      await el('handle-search').fill('2744439');
      await shown('handle-quote-78328', /892,91/);
      await shown('handle-quote-78328', /Dopłacisz 26,91/);
      await focus('handle-quote-78328', 'joint');
      await click('handle-details-78328');
      await shown('handle-lines-78328', /538,00/);
      await focus('handle-lines-78328', 'lines');
      await el('handle-search').fill('2726015');
      await shown('handle-quote-215332', /907,90/);
      await shown('handle-quote-215332', /2 osobne/);
      await focus('handle-quote-215332', 'separate');
      await el('handle-zip').fill('30001');
      await shown('handle-quote-215332', /838,91/);
      await focus('handle-quote-215332', 'regional');
      await el('handle-zip').fill('00002');
      await el('handle-search').fill('84335822');
      await shown('handle-quote-84335822', /do potwierdzenia/);
      await focus('handle-card-84335822', 'unknown');
      await el('handle-search').fill('2744439');
      await el('handle-zip').fill('00');
      await shown('handle-results', /bez dostawy/);
      assert.equal(await el('handle-quote-78328').count(), 0);
      await el('handle-zip').fill('00002');
      await shown('handle-quote-78328', /892,91/);
      await click('handle-add-78328');
      await shown('handles-added', /9 szt/);
      await click('row-close');
      await wait(1000);
      await page.reload();
      await open();
      await click('open-handles');
      await el('handle-count').fill('3');
      await el('handle-search').fill('2744439');
      await shown('handle-quote-78328', /23,96/);
      assert.equal(await el('handle-zip').inputValue(), '00-002');
      await click('handle-room');
      await shown('handle-quote-78328', /892,91/);
      await shown('handle-quote-78328', /916,87/);
      await focus('handle-quote-78328', 'extra');
      await click('row-close');
      await tap('Zakupy');
      await click('room-orders');
      await el('orders-zip').fill('00002');
      await focus('orders-total', 'checkout');
      // The room total includes other stores and materials. Check the MM group and the change in total.
      const total = async () => Number((await el('orders-total').innerText()).replace(/\D/g, ''));
      const before = await total();
      const courier = /Dostawa wg cennika · 99,00/;
      await page.getByText(courier).first().waitFor({ timeout: 5000 });
      await page
        .getByText(/^793,91 zł$/)
        .first()
        .waitFor({ timeout: 5000 });
      await focus('mark-78328', 'group');
      await click('mark-78328');
      await page
        .getByText(/^767,00 zł$/)
        .first()
        .waitFor({ timeout: 5000 });
      await page.getByText(courier).first().waitFor({ timeout: 5000 });
      await focus('mark-238042', 'bought');
      assert.equal(before - (await total()), 2691);
      return;
    }
    if (process.env.QA_ROW_HANDLES === '1') {
      await el('row-search').fill('96187497');
      await wait(430);
      await click('row-suggest-0');
      await click('row-save');
      await wait(910);
      await open();
      await click('open-handles');
      assert.equal(await el('handle-count').inputValue(), '9');
      await check('needed');
      await el('handle-spacing').fill('128');
      await click('handle-shop-leroymerlin');
      await el('handle-search').fill('Sara');
      await focus('handle-card-84335822', 'pack');
      assert.match(await el('handle-card-84335822').innerText(), /zostanie 3 szt\./);
      await click('handle-add-84335822');
      await focus('handles-added', 'added');
      assert.match(await el('handles-added').innerText(), /3 opak\./);
      await click('row-close');
      await wait(1000);
      await page.reload();
      await open();
      await click('open-handles');
      await check('restored');
      assert.equal(await el('handle-count').inputValue(), '');
      await el('handle-count').fill('1');
      await el('handle-spacing').fill('160');
      await click('handle-shop-merkurymarket');
      await el('handle-search').fill('2721292');
      await focus('handle-card-193905', 'market');
      await el('handle-spacing').fill('0');
      await check('bad-pitch');
      assert.equal(await el('handle-add-193905').count(), 0);
      await click('row-back');
      await click('row-close');
      return;
    }
    if (process.env.QA_ROW_RETAIL === '1') {
      const rowPrice = async (re) => assert.match(await el('row-price').innerText(), re);
      const search = async (term) => {
        await el('row-search').fill(term);
        await wait(340);
      };
      await search('96187497');
      await focus('proposal-kit-0-toggle', 'proposal');
      await click('proposal-kit-0-toggle');
      await focus('proposal-kit-0-list', 'components');
      assert.match(await el('proposal-kit-0-list').innerText(), /6 szt\. · nr 80129292/);
      await click('row-suggest-0');
      await rowPrice(/3956,97/);
      await click('row-kit-toggle');
      assert.match(await el('row-kit-list').innerText(), /3 szt\. · nr 96187497/);
      await focus('row-kit-list', 'included');
      await click('row-kit-toggle');
      await click('row-edit-price-0');
      await el('row-unit-0').fill('981,14');
      await rowPrice(/3619,12/);
      await focus('row-unit-0', 'discount');
      await click('row-reset-price-0');
      await rowPrice(/3956,97/);
      await click('row-swap-0');
      await click('row-ship');
      await el('row-zip').fill('00002');
      await search('5903211473142');
      await focus('cabinet-delivery-5903211473142', 'mirjan');
      assert.match(await el('cabinet-delivery-5903211473142').innerText(), /1175,00/);
      await search('5905204930762');
      await focus('cabinet-delivery-5905204930762', 'other');
      assert.match(await el('cabinet-delivery-5905204930762').innerText(), /do potwierdzenia/);
      await search('5906365465759');
      const code = 'row-pick-szafka-kuchenna-d80-80-x-50-cm-pod-zlewozmywak-2d0s-dsm-bialy';
      await focus(code, 'brico');
      await click(code);
      await rowPrice(/brak cen/i);
      await el('row-unit-0').fill('23,999');
      await focus('row-unit-0', 'invalid');
      assert.ok(await el('row-save').isDisabled());
      assert.match(await el('row-problem').innerText(), /Wpisz cenę/);
      await el('row-unit-0').fill('249,95');
      await rowPrice(/2887,93/);
      await focus('row-unit-0', 'entered');
      await click('row-right-0');
      assert.equal(await el('row-unit-1').inputValue(), '249,95');
      await click('row-save');
      await wait(950);
      await page.reload();
      await open();
      await click('row-edit-0');
      await rowPrice(/2887,93/);
      assert.equal(await el('row-unit-1').inputValue(), '249,95');
      await focus('row-unit-1', 'returned');
      await click('row-reset-price-1');
      await rowPrice(/brak cen/i);
      await click('row-save');
      await wait(950);
      await page.reload();
      await open();
      await click('row-edit-0');
      await rowPrice(/brak cen/i);
      assert.equal(await el('row-unit-1').inputValue(), '');
      await focus('row-unit-1', 'removed');
      return;
    }
    if (process.env.QA_ROW_DELIVERY === '1') {
      const has = async (id, pattern) => {
        await page.waitForFunction(
          ([key, re]) =>
            new RegExp(re, 'i').test(
              document.querySelector('[data-testid="' + key + '"]')?.textContent ?? ''
            ),
          [id, pattern.source],
          { timeout: 8000 }
        );
      };
      await click('row-ship');
      await el('row-zip').fill('00002');
      await el('row-search').fill('156121');
      await has('row-delivery-0', /911,97/);
      await has('row-delivery-0', /54,03/);
      await focus('row-delivery-0', 'separate');
      await el('row-zip').fill('30001');
      await has('row-delivery-0', /0,03 zł taniej/);
      await el('row-zip').fill('00002');
      await el('row-search').fill('Valorous');
      await has('row-delivery-0', /906,00/);
      await focus('row-delivery-0', 'national');
      await click('row-suggest-0');
      await has('row-total-delivered', /906,00/);
      await focus('row-total-delivered', 'detail');
      await el('row-zip').fill('30001');
      await has('row-total-delivered', /852,00/);
      await focus('row-total-delivered', 'local');
      await click('row-swap-0');
      await el('row-search').fill('7327940');
      await has('cabinet-delivery-238042', /243,99/);
      await focus('row-pick-238042', 'code');
      await click('row-pick-238042');
      await has('row-total-delivered', /812,00/);
      await el('row-zip').fill('00002');
      await has('row-total-delivered', /866,00/);
      await focus('row-total-delivered', 'base');
      await click('row-save');
      await wait(1100);
      await page.reload();
      await open();
      await click('row-edit-0');
      await has('row-total-delivered', /866,00/);
      assert.equal(await el('row-zip').inputValue(), '00-002');
      await focus('row-total-delivered', 'restored');
      await click('row-no-ship');
      assert.equal(await el('row-total-delivered').count(), 0);
      return;
    }
    await check('suggestions');
    await el('row-search').fill('Brick');
    await focus('row-suggest-0', 'brick');
    await click('row-suggest-0');
    assert.match(await el('row-use').innerText(), /240 \/ 240 cm/);
    await check('plan');
    await click('row-location');
    await check('settings');
    await el('row-span').fill('230');
    await click('row-save');
    assert.ok(await el('row-save').isDisabled());
    await check('short');
    await click('row-swap-0');
    assert.ok((await page.locator('body').innerText()).includes('70 cm'));
    await el('row-search').fill('230362');
    await focus('row-pick-230362', 'swap');
    await click('row-pick-230362');
    assert.match(await el('row-use').innerText(), /220 \/ 230 cm/);
    await click('row-right-0');
    await check('sorted');
    await click('row-save');
    await wait(650);
    await tap('3D');
    await check('scene');
    await open();
    await check('saved');
    await click('row-new-upper');
    await click('row-location');
    await click('row-wall-seg-0');
    await el('row-left').fill('120');
    await el('row-span').fill('120');
    await el('row-bottom').fill('145');
    await click('row-save');
    await click('row-tab-add');
    await el('row-search').fill('Brick');
    const pick = page.locator('[data-testid^="row-pick-"]').first();
    await pick.click({ timeout: 8000 });
    assert.ok(await el('row-save').isDisabled());
    assert.match(await el('row-problem').innerText(), /okno/i);
    await check('window');
    await click('row-location');
    await el('row-left').fill('240');
    await click('row-save');
    assert.ok(await el('row-save').isEnabled());
    await check('upper');
    await click('row-save');
    await wait(850);
    await page.reload();
    await tap('3D');
    await check('restored');
    await open();
    await check('both');
    await click('row-edit-0');
    assert.match(await el('row-use').innerText(), /220 \/ 230/);
    await click('row-delete-0');
    await click('row-save');
    await check('changed');
    await tap('Zakupy');
    const popup = page.waitForEvent('popup', { timeout: 10000 });
    await tap('Eksportuj kosztorys');
    const print = await popup;
    const head = print.getByRole('heading', { name: /Zabudowa kuchenna/ }).first();
    await head.waitFor({ timeout: 8000 });
    const body = await print.locator('body').innerText();
    assert.match(body, /szafki dolne[^]*140 cm/);
    assert.match(body, /Dół szafek 145 cm/);
    assert.match(body, /Brick/);
    await head.evaluate((n) => n.scrollIntoView({ block: 'start' }));
    await print.screenshot({ path: path.join(process.argv[3], 'print.png') });
    await print.close();
    await open();
    await click('row-new-upper');
    await click('row-shop-bricomarche');
    await page
      .getByText(/Wybierz szafki pojedynczo/)
      .first()
      .waitFor({ timeout: 8000 });
    await check('unknowns');
    await click('row-tab-add');
    await el('row-search').fill('parma');
    const parma = 'row-pick-szafka-kuchenna-wiszaca-parma-a60-2d0s-dsm-biala';
    await focus(parma, 'parma');
    await click(parma);
    assert.match(await el('row-price').innerText(), /Brak ceny/i);
    await check('brico');
    await click('row-save');
    await wait(850);
    await page.reload();
    await tap('Zakupy');
    await click('cost-group-wyposazenie');
    await page
      .getByText(/PARMA A60/)
      .first()
      .click({ timeout: 8000 });
    const price = page.locator('[data-testid^="price-itm_"]').first();
    await price.fill('321,45', { timeout: 8000 });
    await price.blur();
    await wait(950);
    await price.evaluate((n) => n.scrollIntoView({ block: 'center' }));
    await check('more');
    await page.reload();
    await open();
    await click('row-edit-2');
    assert.match(await el('row-price').innerText(), /321,45/);
    await page.getByText('Twoja cena', { exact: true }).first().waitFor({ timeout: 8000 });
    await check('price');
    await click('row-save');
    await wait(650);
    await open();
    await click('row-edit-2');
    assert.match(await el('row-price').innerText(), /321,45/);
  } catch (e) {
    await shot('failed');
    console.log((await page.locator('body').innerText()).slice(-920));
    throw e;
  }
};
