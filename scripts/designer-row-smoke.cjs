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
