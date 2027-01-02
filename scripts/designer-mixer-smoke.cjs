// QA_MIXER=1. Verify measured bathroom mixer flow from the shopping list.
const assert = require('node:assert/strict');
const path = require('node:path');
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
  const c = '3663602320203',
    k = 'store:castorama:' + c;
  const grouped = process.env.QA_MIXER_BASKET === '1';
  try {
    await tap('Dalej');
    await wait(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-lazienka');
    await click('designer-create-submit');
    await el('designer-create-submit').waitFor({ state: 'hidden' });
    await tap('Materiały');
    await tap('Produkty');
    if (process.env.QA_MIXER_SHIP) {
      await el('find-product').fill('Neptun Black');
      await check('price-list', 'price-delta-155673');
      assert.match(await el('price-delta-155673').innerText(), /Podrożało o 38,90 zł/);
    }
    const add = 'add-good-' + (grouped ? 'store:merkurymarket:3791' : k);
    await el('find-product').fill(grouped ? 'Bateria wannowa ścienna Hapi' : c);
    await check('product', add);
    await click(add);
    await tap('Meble');
    await click('show-products');
    await el('find-furniture').fill('5901771099758');
    await click('plan-model-castorama-5901771099758');
    await click('replace-washbasin-0');
    await click('fixture-apply');
    await wait(550);
    await tap('Dobierz baterię');
    await check('catalog', 'find-mixer');
    if (grouped) {
      await click('mixer-ship');
      await el('mixer-zip').fill('00002');
      await el('find-mixer').fill('1202001');
      await check('one', 'mixer-delivery-3790');
      assert.match(await el('mixer-delivery-3790').innerText(), /63,98 zł/);
      await click('choose-mixer-3790');
      const readOrder = async () => (await el('mixer-order').innerText()).replace(/\s+/g, ' ');
      await check('pair', 'mixer-order');
      assert.match(await el('mixer-courier-saving').innerText(), /O 14,99\szł mniej/);
      assert.match(await readOrder(), /1 paczka .*133,98 zł.*14,99 zł.*148,97 zł.*0,99 kg/);
      await click('tap-order-expand');
      await check('store-items', 'tap-order-lines');
      assert.match(await el('tap-order-lines').innerText(), /48,99/);
      assert.match(await el('tap-order-lines').innerText(), /84,99/);
      await click('tap-order-expand');
      await click('mixer-inputs');
      await el('mixer-own-price').fill('49');
      await check('edited', 'mixer-order');
      assert.match(await readOrder(), /148,98 zł/);
      await click('mixer-apply');
      await wait(750);
      await page.reload();
      await tap('Zakupy');
      await click('room-orders');
      await el('orders-zip').waitFor({ timeout: 8500 });
      await check('order', 'mark-3790');
      await page
        .getByText('Merkury Market · 1 paczka (szacunek)', { exact: true })
        .first()
        .evaluate((node) => node.scrollIntoView({ block: 'center' }));
      await check('shipping');
      const body = async () => (await page.locator('body').innerText()).replace(/\s+/g, ' ');
      assert.match(
        await body(),
        /Merkury Market · 1 paczka \(szacunek\).*133,99 zł.*Dostawa wg cennika · 14,99 zł/
      );
      await click('mark-3790');
      await check('remaining', 'mark-3791');
      assert.doesNotMatch(await body(), /1 paczka \(szacunek\)/);
      assert.match(await body(), /Dostawa wg cennika · 14,99 zł/);
      await click('mark-3791');
      await wait(400);
      assert.doesNotMatch(await body(), /Dostawa wg cennika · 14,99 zł/);
      return;
    }
    if (process.env.QA_MIXER_SHIP) {
      const code = '67963';
      const total = 'mixer-delivery-' + code;
      const search = async (term) => {
        await el('find-mixer').fill(term);
        await wait(240);
      };
      await click('mixer-ship');
      await el('mixer-zip').fill('30020');
      await check('area', 'mixer-area-Kraków');
      await search('1204606');
      assert.equal(await el(total).count(), 0);
      await click('mixer-area-Kraków');
      await check('local', total);
      assert.match(await el(total).innerText(), /143,99 zł/);
      await el('mixer-zip').fill('00002');
      await search('');
      await check('rank', 'mixer-delivery-3790');
      const first = page.locator('[data-testid^="choose-mixer-"]').first();
      assert.equal(await first.getAttribute('data-testid'), 'choose-mixer-3790');
      assert.match(await el('mixer-delivery-3790').innerText(), /63,98 zł/);
      assert.match(await el('mixer-condition-3790').innerText(), /Realizacja · do 5 dni/);
      await search('1203851');
      await check('price-mixer', 'price-delta-155673');
      assert.match(
        await el('price-delta-155673').innerText(),
        /Podrożało o 38,90 zł\s+Wcześniej 89,00 zł \(31.12.2026\)/
      );
      assert.match(await el('mixer-delivery-155673').innerText(), /142,89 zł/);
      await search('172636');
      await check('bulky', 'mixer-delivery-172636');
      assert.match(await el('mixer-delivery-172636').innerText(), /Kurier wielkogabarytowy · 99,00 zł/);
      await el('mixer-zip').fill('30001');
      await wait(300);
      assert.match(await el('mixer-delivery-172636').innerText(), /Dostawa · 45,00 zł/);
      await el('mixer-zip').fill('00002');
      await search('1204606');
      assert.match(await el(total).innerText(), /Kurier · 14,99 zł/);
      assert.match(await el(total).innerText(), /143,99 zł/);
      assert.match(await el('mixer-condition-' + code).innerText(), /Na zamówienie · do 10 dni/);
      await search('82767549');
      await el('photo-mixer-photo-82767549')
        .getByLabel('Ładowanie zdjęcia')
        .waitFor({ state: 'hidden', timeout: 9500 });
      await check('leroy', 'mixer-condition-82767549');
      assert.match(await el('mixer-condition-82767549').innerText(), /Wysyłka od 8,99 zł/);
      assert.doesNotMatch(await el('mixer-delivery-82767549').innerText(), /Z dostawą/);
      await search('87897457');
      await el('photo-mixer-photo-87897457')
        .getByLabel('Ładowanie zdjęcia')
        .waitFor({ state: 'hidden', timeout: 9500 });
      await check('partner', 'mixer-condition-87897457');
      assert.match(await el('mixer-condition-87897457').innerText(), /Hydrotermo.*17,99 zł/s);
      assert.match(await el('mixer-reference-87897457').innerText(), /bez podanej jednostki · 491,66 zł/);
      assert.equal(await el('mixer-delivery-87897457').count(), 0);
      await search('207230');
      await check('unavailable', 'mixer-condition-207230');
      assert.match(await el('mixer-condition-207230').innerText(), /niedostępna/);
      await search('1204606');
      await click('mixer-no-ship');
      assert.equal(await el(total).count(), 0);
      await click('mixer-ship');
      await click('choose-mixer-' + code);
      await check('selected', total);
      await click('mixer-inputs');
      await el('mixer-own-price').fill('110,01');
      await check('custom', total);
      assert.match(await el(total).innerText(), /125,00 zł/);
      await check('applied-price', 'mixer-summary-delivered');
      assert.match(await el('mixer-summary-delivered').innerText(), /00-002 · 125,00\szł/);
      await click('mixer-apply');
      await wait(700);
      await tap('Edytuj baterię');
      await check('persisted', total);
      assert.match(await el(total).innerText(), /125,00 zł/);
      await click('mixer-remove');
      await wait(600);
      await tap('Dobierz baterię');
      await search('1204606');
      await check('detached', total);
      assert.match(await el(total).innerText(), /125,00 zł/);
      await click('choose-mixer-' + code);
      await click('mixer-apply');
      await wait(650);
      await tap('Edytuj baterię');
      await click('mixer-more');
      await search('1204606');
      assert.equal(await el('mixer-zip').inputValue(), '00-002');
      assert.match(await el(total).innerText(), /125,00 zł/);
      await click('mixer-close');
      await wait(450);
      await page.reload();
      await tap('Zakupy');
      await click('room-orders');
      await el('orders-zip').waitFor({ timeout: 8500 });
      await check('order', 'mark-' + code);
      assert.equal(await el('orders-zip').inputValue(), '00-002');
      assert.match(await page.locator('body').innerText(), /Dostawa wg cennika · 14,99 zł/);
      assert.match(await page.locator('body').innerText(), /110,01 zł/);
      await click('mark-' + code);
      await wait(420);
      assert.doesNotMatch(await page.locator('body').innerText(), /Dostawa wg cennika · 14,99 zł/);
      return;
    }
    await el('find-mixer').fill('3663602663652');
    await check('stock', 'mixer-condition-3663602663652');
    assert.match(await el('mixer-condition-3663602663652').innerText(), /Potwierdź dostępność/);
    assert.match(await page.locator('body').innerText(), /218,00 zł/);
    await el('find-mixer').fill('5904933593057');
    await wait(450);
    assert.equal(await el('choose-mixer-5904933593057').count(), 0);
    await el('find-mixer').fill('3663602665724');
    await check('new-price', 'choose-mixer-3663602665724');
    assert.match(await page.locator('body').innerText(), /138,00 zł/);
    await el('find-mixer').fill('czarna bateria Cavally');
    await click('mixer-store-castorama');
    await check('matches', 'choose-mixer-' + c);
    await click('choose-mixer-' + c);
    await check('measured', 'mixer-summary');
    const summary = await el('mixer-summary').innerText();
    assert.match(summary, /258,00 zł/);
    assert.match(summary, /z zakupów/);
    await click('mixer-side-1');
    await click('mixer-apply');
    await wait(570);
    await check('selected');
    await tap('Zbliż w 3D');
    await el('back-from-detail').waitFor();
    await wait(1250);
    await check('detail');
    await click('back-from-detail');
    await el('back-from-detail').waitFor({ state: 'hidden' });
    await tap('Edytuj baterię');
    await check('saved', 'mixer-summary');
    const shade = (id) => el(id).evaluate((node) => getComputedStyle(node).backgroundColor);
    assert.notEqual(await shade('mixer-side-1'), await shade('mixer-side-0'));
    await click('mixer-more');
    await el('find-mixer').fill('3663602665724');
    await click('choose-mixer-3663602665724');
    await el('mixer-axis').fill('20');
    await check('blocked', 'mixer-problem');
    assert.equal(await el('mixer-apply').count(), 0);
    await el('mixer-axis').fill('108,5');
    await check('wall', 'mixer-summary');
    await click('mixer-inputs');
    await el('mixer-own-price').fill('0');
    await check('bad-price', 'mixer-price-error');
    assert.equal(await el('mixer-apply').count(), 0);
    await el('mixer-own-price').fill('234,75');
    await el('mixer-reachMm').fill('80');
    await check('bad-reach', 'mixer-problem');
    await el('mixer-reachMm').fill('16,5');
    await check('custom', 'mixer-summary');
    assert.match(await el('mixer-summary').innerText(), /234,75 zł/);
    await click('mixer-apply');
    await wait(600);
    await tap('Edytuj baterię');
    await click('mixer-inputs');
    assert.equal(await el('mixer-reachMm').inputValue(), '16,5');
    await click('mixer-more');
    await click('mixer-store-merkurymarket');
    await el('find-mixer').fill('1200676');
    await check('by-code', 'choose-mixer-124463');
    await click('choose-mixer-124463');
    await check('mk', 'mixer-summary');
    await click('mixer-more');
    await el('find-mixer').fill(c);
    await click('choose-mixer-' + c);
    await click('mixer-side-1');
    await click('mixer-apply');
    await wait(650);
    await tap('Gotowe');
    await tap('Oba');
    await check('both');
    await page.reload();
    await tap('Zakupy');
    await click('cost-group-wyposazenie');
    await click('cost-line-' + k);
    await check('cost', 'cost-line-' + k);
    assert.match(await page.locator('body').innerText(), /Na planie 1 szt/);
    const popup = page.waitForEvent('popup', { timeout: 10000 });
    await tap('Eksportuj kosztorys');
    const print = await popup;
    const head = print.getByRole('heading', { name: 'Bateria łazienkowa', exact: true }).first();
    await head.waitFor({ timeout: 8000 });
    assert.match(await print.locator('body').innerText(), /Po prawej/);
    await head.evaluate((node) => node.scrollIntoView({ block: 'center' }));
    await wait(450);
    await print.screenshot({ path: path.join(process.argv[3], 'print.png') });
    await print.close();
  } catch (e) {
    await shot('failed');
    console.log((await page.locator('body').innerText()).slice(-800));
    throw e;
  }
};
