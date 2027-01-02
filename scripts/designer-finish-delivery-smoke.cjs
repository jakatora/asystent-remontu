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
    await click('start-lazienka');
    await click('designer-create-submit');
    await tap('Materiały');
    const wall = process.env.QA_FINISH_WALL === '1';
    if (wall) await tap('Ściany');
    await input.fill('czarna płytka');
    await click('surface-ship');
    const zip = el('surface-zip');
    await zip.fill('30020');
    await check('ambiguous', 'surface-area-Kraków');
    assert.equal(await el('surface-delivery-count').count(), 0);
    await click('surface-area-Kraków');
    await check('rank', 'surface-delivery-count');
    if (wall) {
      assert.match(await read('surface-delivery-count'), /34 z 130/);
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
      await check('sample-north','sample-fee-0');
      assert.match(await read('sample-fee-0'), /W tym dostawa 45,00/);
      await click('sample-parcels');
      await check('sample-north-parcels','sample-sellers');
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
    assert.match(await read('sample-fee-0'), /potwierdzenia/);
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
