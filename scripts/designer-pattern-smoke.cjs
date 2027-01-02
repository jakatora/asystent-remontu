// QA_FINISH_DELIVERY=1 and QA_PATTERN_SHOP. Disposable local project only.
const assert = require('node:assert/strict');

module.exports = async function testPatterns({ page, shot, tap, click, el, read, check }) {
  const mode = process.env.QA_PATTERN_SHOP;
  const undo = () => page.getByLabel('Cofnij', { exact: true }).first().click({ timeout: 8000 });
  const value = async (id) => (await read(id)).replace(/\s+/g, ' ');
  const summary = () => value('pattern-summary');
  const first = () => value('pattern-card-0');
  const chosen = () => value('pattern-chosen');
  const imageReady = async (skus) =>
    page.waitForFunction(
      (ids) =>
        ids.every((sku) =>
          [...document.images].some((img) => img.src.includes(sku) && img.complete && img.naturalWidth > 0)
        ),
      skus,
      { timeout: 16000 }
    );
  if (mode === 'expired') await page.clock.setFixedTime(new Date('2027-02-03T13:00:00Z'));
  await click('start-lazienka');
  await click('designer-create-submit');
  await tap('Materiały');
  await check('intro', 'pattern-open');
  await click('pattern-open');
  await check('stores', 'pattern-stores');
  assert.match(await value('pattern-store-castorama'), /1681,60/);
  assert.match(await value('pattern-store-merkurymarket'), /2480,94/);
  assert.match(await value('pattern-store-leroymerlin'), /2723,78/);
  assert.match(await value('pattern-store-bricomarche'), /Sprawdź cenę/);
  assert.match(await summary(), /56 z 61/);
  assert.match(await first(), /Atlet.+1681,60 zł bez dostawy/);
  await click('pattern-ship');
  const zip = el('pattern-zip');
  if (mode === 'expired') {
    for (const code of ['00002', '30001']) {
      await zip.fill(code);
      await check('expired-' + code, 'pattern-summary');
      assert.match(await summary(), /56 z 61.+Z wyceną dostawy · 0 z 61.+Brak wycen transportu/);
      assert.doesNotMatch(await summary(), /potwierdzoną dostawą|2599,94/);
      assert.equal(await el('pattern-rival').count(), 0);
    }
    await click('pattern-budget-open');
    await el('pattern-budget').fill('2600,00');
    await check('verify-only', 'pattern-budget-summary');
    assert.match(await value('pattern-budget-summary'), /W budżecie z dostawą · 0/);
    assert.equal(await el('pattern-confirmed').count(), 0);
    await click('pattern-store-merkurymarket');
    await check('expired-market', 'pattern-card-0');
    assert.match(await first(), /2480,94 zł bez dostawy.+Dostawa do potwierdzenia.+119,06/);
    return;
  }
  await zip.fill('30020');
  await check('zone', 'pattern-area-Kraków');
  assert.doesNotMatch(await summary(), /potwierdzoną dostawą/);
  await click('pattern-area-Kraków');
  await check('regional', 'pattern-summary');
  assert.match(await summary(), /24 z 61.+2480,94.+799,34/);
  await zip.fill('00002');
  await check('freight', 'pattern-summary');
  assert.match(await summary(), /24 z 61.+2599,94.+918,34/);
  const query = el('pattern-query');
  if (mode === 'budget') {
    await click('pattern-budget-open');
    const budget = el('pattern-budget');
    await budget.fill('0');
    await check('invalid', 'pattern-budget');
    assert.equal(await el('pattern-budget-summary').count(), 0);
    await budget.fill('2000');
    await check('limit', 'pattern-budget-summary');
    assert.match(await value('pattern-budget-summary'), /W budżecie z dostawą · 0/);
    await check('over', 'pattern-allowance-0');
    assert.match(await value('pattern-allowance-0'), /599,94/);
    await click('pattern-verify');
    await check('verify', 'pattern-range');
    assert.match(await value('pattern-range'), /Do sprawdzenia 1–5 z 7/);
    assert.match(await first(), /Atlet.+318,40/);
    await click('pattern-next');
    await check('last', 'pattern-range');
    assert.match(await value('pattern-range'), /6–7 z 7/);
    await click('pattern-rival');
    await check('freight-limit', 'pattern-allowance-0');
    assert.match(await value('pattern-allowance-0'), /318,40/);
    await click('pattern-store-bricomarche');
    await check('pack-limit', 'pattern-allowance-0');
    assert.match(await value('pattern-allowance-0'), /76,67/);
    await click('pattern-all');
    await budget.fill('2600,00');
    await check('remaining', 'pattern-allowance-0');
    assert.match(await value('pattern-budget-summary'), /W budżecie z dostawą · 1/);
    assert.match(await value('pattern-allowance-0'), /0,06 zł/);
    await click('pattern-confirmed');
    await check('confirmed', 'pattern-range');
    assert.match(await value('pattern-range'), /W budżecie z dostawą 1–1 z 1/);
    assert.equal(await el('pattern-next').count(), 0);
    await click('pattern-full');
    assert.match(await value('pattern-range'), /1–5 z 61/);
    await click('pattern-verify');
    await click('pattern-budget-close');
    assert.match(await value('pattern-range'), /1–5 z 61/);
    await check('closed', 'pattern-summary');
    assert.equal(await el('pattern-allowance-0').count(), 0);
    await click('pattern-close');
    await check('unchanged', 'pattern-open');
    assert.equal(await el('pattern-chosen').count(), 0);
    return;
  }
  if (mode === 'market') {
    await check('market', 'pattern-card-0');
    assert.match(await first(), /Terakota Carmen.+2599,94 zł z dostawą/);
    await click('pattern-review-0');
    await click('pattern-apply-0');
    await check('set', 'room-set-applied');
    assert.match(await value('room-tile-set-amount'), /2599,94/);
    return;
  }
  const leroy = mode === 'leroy';
  const brico = mode === 'brico' || mode === 'unknown';
  if (leroy) {
    await click('pattern-store-leroymerlin');
    await check('lm', 'pattern-card-0');
    assert.match(await first(), /Blush Black.+2723,78.+21 opak.+2 × 25 kg \+ 3 × 20 kg.+324,95/);
    await click('pattern-details-0');
    if (process.env.QA_TILE_PHOTOS === '1') await imageReady(['4073180', '2760174']);
    await check('sizes', 'pattern-tile-0');
    assert.match(await first(), /25 kg ATLAS.+64,99.+20 KG ATLAS.+64,99/);
  } else if (brico) {
    await click('pattern-store-bricomarche');
    await check('brico', 'pattern-card-0');
    assert.match(await first(), /Toronto.+Brak ceny płytek.+21 opak.+389,82/);
    const input = el('pattern-price-0');
    await input.fill('99,122');
    await check('invalid', 'pattern-price-0');
    assert.match(await first(), /Wpisz kwotę/);
    assert.equal(await el('pattern-review-0').count(), 0);
    await input.fill('');
    if (mode === 'brico') {
      await input.fill('55,50');
      await click('pattern-calc-0');
      await check('custom', 'pattern-card-0');
      assert.match(await first(), /1555,32 zł bez dostawy.+1165,50.+Własna cena/);
      await click('pattern-revert-0');
      await input.fill('55.50');
      await click('pattern-calc-0');
      await click('pattern-all');
      await check('include', 'pattern-summary');
      assert.match(await summary(), /57 z 61.+Bricomarché.+1044,62/);
      await click('pattern-rival');
      assert.match(await first(), /1555,32/);
    }
  } else {
    await click('pattern-rival');
    await check('competitor', 'pattern-card-0');
    assert.match(await first(), /Atlet.+1681,60.+Dostawa do potwierdzenia/);
    await click('pattern-next');
    await check('more', 'pattern-range');
    assert.match(await value('pattern-range'), /30–34 z 61/);
    await click('pattern-first');
    await click('pattern-clear');
    await check('all', 'pattern-summary');
    assert.match(await summary(), /644 z 733/);
    await query.fill('brak-wzoru-98765');
    await check('empty', 'pattern-empty');
    await query.fill('czarna płytka');
    await query.fill('5063022738295');
    await check('found', 'pattern-card-0');
    assert.match(await summary(), /1 z 1/);
    assert.match(await first(), /Atlet.+1681,60.+17 opak.+1361,70.+5 × 25 kg.+319,90/);
  }
  const price = leroy ? '2723,78' : mode === 'unknown' ? 'Brak ceny płytek' : brico ? '1555,32' : '1681,60';
  await click('pattern-review-0');
  await check('confirm', 'pattern-apply-0');
  await click('pattern-back-0');
  assert.equal(await el('pattern-apply-0').count(), 0);
  await click('pattern-review-0');
  await click('pattern-apply-0');
  await check('chosen', 'pattern-chosen');
  assert((await chosen()).includes(price));
  await undo();
  await check('undo', 'pattern-open');
  assert.equal(await el('pattern-chosen').count(), 0);
  await page.keyboard.press('Control+Shift+z');
  await check('restored', 'pattern-chosen');
  assert((await chosen()).includes(price));
  await page.waitForTimeout(1200);
  await page.reload();
  await tap('Materiały');
  await check('reload', 'pattern-chosen');
  assert((await chosen()).includes(price));
  await tap('Zakupy');
  await click('room-orders');
  await check('cart', 'orders-zip');
  assert.equal(await el('orders-zip').inputValue(), '00-002');
  const body = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
  assert(body.includes(leroy ? 'Blush Black' : brico ? 'Toronto' : 'Atlet'));
  if (leroy) {
    await check('glue', 'mark-45634631');
    assert.equal(await el('mark-45884272').count(), 1);
  }
};
