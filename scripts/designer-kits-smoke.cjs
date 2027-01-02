// Local, disposable rooms only. QA_FINISH_DELIVERY=1 with QA_KIT_RANK.
const assert = require('node:assert/strict');

module.exports = async function rank({ page, shot, tap, click, el, read, check, input }) {
  const mode = process.env.QA_KIT_RANK;
  const patch = 'tile:store:merkurymarket:69448',
    floor = 'solace-black-60',
    wall = 'tile:store:merkurymarket:108329';
  const body = async () => (await page.locator('body').innerText()).replace(/\s+/g, ' ');
  const value = async (id) => (await read(id)).replace(/\s+/g, ' ');
  const totals = () => value('room-tile-set-amount');
  const undo = () => page.getByLabel('Cofnij', { exact: true }).first().click({ timeout: 8000 });
  await click('start-lazienka');
  await click('designer-create-submit');
  await tap('Materiały');
  if (mode === 'direct') {
    await check('intro', 'pair-start');
    await click('pair-start');
    await check('list', 'pair-summary');
    assert.match(await value('pair-summary'), /bez dostawy · 816/);
    await click('pairs-ship');
    await el('pairs-zip').fill('00002');
    await check('direct', 'pair-summary');
    assert.match(await value('pair-summary'), /z 816.+2558,15/);
    await click('pairs-no-ship');
    await check('off', 'pair-summary');
    assert.match(await value('pair-summary'), /bez dostawy · 816/);
    await click('pairs-ship');
    await check('on', 'pair-summary');
    await click('pair-review-0');
    await click('pair-apply-0');
    await check('chosen', 'room-set-applied');
    assert.match(await totals(), /2558,15/);
    await click('pair-open');
    await click('pairs-wall');
    await check('wall', 'pair-summary');
    assert.match(await value('pair-summary'), /z 24.+2558,15/);
    await click('pair-close');
    await undo();
    await check('cancel', 'pair-start');
    return;
  }
  await input.fill('czarna płytka');
  await check('start', 'surface-kits');
  await click('surface-kits');
  const zip = el('surface-zip');
  await check('blank', 'surface-kits-count');
  assert.match(await value('surface-kits-count'), /Zestawy bez dostawy · 24/);
  assert.match(await value('kit-price-' + patch), /Zestaw bez dostawy · 577,12 zł/);
  await zip.fill('30020');
  await check('choose', 'surface-area-Kraków');
  assert.doesNotMatch(await value('kit-price-' + patch), /Najtaniej|Zestaw z dostawą/);
  await click('surface-area-Kraków');
  await check('local', 'kit-price-' + patch);
  assert.match(await value('kit-price-' + patch), /622,12 zł.+Dostawa · 45,00 zł · transport lokalny/);
  await zip.fill('00002');
  await check('rank', 'surface-kits-count');
  assert.match(await value('surface-kits-count'), /24 z 24/);
  await check('first', 'kit-price-' + patch);
  assert.match(
    await value('kit-price-' + patch),
    /696,12 zł.+Najtaniej.+478,14 zł.+98,98 zł.+Dostawa · 119,00 zł/
  );
  assert.match(await value('kit-price-tile:store:merkurymarket:69449'), /Najtaniej/);
  await check('third', 'kit-price-tile:store:merkurymarket:12590');
  assert.match(await value('kit-price-tile:store:merkurymarket:12590'), /742,23 zł.+46,11 zł więcej/);
  const single = mode === 'floor';
  if (single) {
    await click('surface-ship');
    await check('only', 'surface-delivery-count');
    assert.match(await value('surface-delivery-count'), /24 z 156/);
    assert.equal(await el('kit-price-' + patch).count(), 0);
    await click('surface-kits');
    await click('kit-pick-' + patch);
  } else {
    await input.fill('151995');
    await check('one', 'kit-price-' + floor);
    assert.match(await value('kit-price-' + floor), /1031,78 zł/);
    await click('finish-' + floor);
  }
  await page.waitForTimeout(600);
  await shot('scroll');
  await check('active', 'room-tile-set');
  assert.ok((await totals()).includes(single ? '696,12 zł' : '1031,78 zł'));
  assert.match(await value('room-set-current'), /Castorama/);
  if (mode === 'pair' || mode === 'same' || mode === 'keep') {
    const same = mode === 'same';
    const keep = mode === 'keep';
    const summary = async () => value('pair-summary');
    await click('pair-open');
    await check('pair-start', 'pair-summary');
    assert.match(await summary(), /z 816.+2558,15 zł/);
    await check('first-kit', 'pair-choice-0');
    assert.match(
      await value('pair-choice-0'),
      /2558,15 zł.+Najtaniej.+20 opak.+6 × 20 kg.+Vertigo.+5 opak.+Carmen.+15 opak/
    );
    if (mode === 'pair') {
      await click('more-pairs');
      await check('next', 'pair-range');
      assert.match(await value('pair-range'), /7–12 z 816/);
      await click('pair-first');
      const query = el('pair-query');
      await query.fill('69448 12586');
      await check('exact', 'pair-summary');
      assert.match(await summary(), /1 z 1.+2558,15/);
      await query.fill('Vertigo Carmen');
      await check('combo', 'pair-summary');
      assert.match(await summary(), /3 z 3/);
      await query.fill('czarna płytka 60x60');
      await check('size', 'pair-summary');
      assert.match(await summary(), /z 357/);
      assert.match(await summary(), /2655,29.+Pozostałe zestawy/);
      await query.fill('Solace');
      await check('single-unknown', 'pair-summary');
      assert.match(await summary(), /z 112.+2864,81.+Pozostałe zestawy/);
      await query.fill('płytka 160 × 80');
      await check('large', 'pair-summary');
      assert.match(await summary(), /z 57.+3692,04.+Pozostałe zestawy/);
      await query.fill('13631');
      await check('some-unknown', 'pair-unknown');
      await click('pair-unknown');
      await check('check-freight', 'pair-choice-0');
      assert.match(await value('pair-price-0'), /bez dostawy.+do potwierdzenia/);
      await query.fill('NieznanyWzór');
      await check('none', 'pair-summary');
      assert.match(await summary(), /Brak wyników/);
      await click('pair-clear');
      assert.match(await summary(), /z 816/);
    }
    await click('pairs-same');
    await check('same', 'pair-summary');
    assert.match(await summary(), /24 z 24.+2599,94/);
    assert.match(await value('pair-choice-0'), /Podłoga i ściany.+Carmen/);
    assert.equal(await el('pair-0-wall').count(), 0);
    const code = el('pairs-zip');
    await code.fill('30020');
    await check('zone', 'pairs-area-Kraków');
    assert.match(await summary(), /bez dostawy/);
    assert.doesNotMatch(await value('pair-price-0'), /Najtaniej/);
    await click('pairs-area-Kraków');
    await check('regional', 'pair-summary');
    assert.match(await summary(), /24 z 24.+2480,94/);
    await click('pairs-all');
    await check('cracow', 'pair-summary');
    assert.match(await summary(), /816 z 816.+2439,15/);
    await code.fill('00002');
    await click('pairs-floor');
    await check('keep', 'pair-summary');
    assert.match(await summary(), /z 34.+2864,81/);
    if (!keep) await click(same ? 'pairs-same' : 'pairs-all');
    const price = keep ? '2864,81' : same ? '2599,94' : '2558,15';
    await check('before', 'pair-choice-0');
    assert.ok((await summary()).includes(price + ' zł'));
    await click('pair-review-0');
    await check('confirm', 'pair-apply-0');
    await click('pair-back-0');
    assert.equal(await el('pair-apply-0').count(), 0);
    await click('pair-review-0');
    await click('pair-apply-0');
    await check('pair-applied', 'room-set-applied');
    assert.ok((await totals()).includes(price + ' zł'));
    await undo();
    await check('pair-undo', 'room-set-apply');
    assert.match(await totals(), /1031,78 zł/);
    await page.keyboard.press('Control+Shift+z');
    await check('pair-redo', 'room-set-applied');
    assert.ok((await totals()).includes(price + ' zł'));
    await page.waitForTimeout(1100);
    await page.reload();
    await tap('Materiały');
    await check('pair-reopened', 'room-tile-set');
    assert.ok((await totals()).includes(price + ' zł'));
    await tap('Zakupy');
    await click('room-orders');
    await check('pair-cart', 'mark-59114');
    assert.ok((await body()).includes('Płytki i klej z dostawą · ' + price + ' zł'));
    return;
  }
  await click('room-set-apply');
  await check('applied', 'room-set-applied');
  await undo();
  await check('undo', 'room-set-apply');
  assert.ok((await totals()).includes(single ? '696,12 zł' : '1031,78 zł'));
  await click('room-set-apply');
  let price = '696,12';
  if (!single) {
    await tap('Ściany');
    const accent = mode === 'accent';
    if (accent) await tap('Północ');
    await input.fill('czarna płytka');
    await check('mixed', 'surface-kits-count');
    if (!accent) assert.match(await value('surface-kits-count'), /6 z 34/);
    await input.fill(mode === 'shared' ? '151995' : '108329');
    const id = mode === 'shared' ? floor : wall;
    price = mode === 'shared' ? '3799,10' : accent ? '1613,59' : '3488,49';
    await check('both', 'kit-price-' + id);
    assert.ok((await value('kit-price-' + id)).includes(price + ' zł'));
    await click('kit-pick-' + id);
    await check('picked', 'room-tile-set');
    assert.ok((await totals()).includes(price + ' zł'));
    assert.ok(await el('room-set-applied').count());
  }
  await page.waitForTimeout(1100);
  await page.reload();
  await tap('Materiały');
  await check('reopened', 'room-tile-set');
  assert.ok((await totals()).includes(price + ' zł'));
  assert.ok(await el('room-set-applied').count());
  await tap('Zakupy');
  await click('room-orders');
  await check('cart', single ? 'mark-69448' : 'mark-151995');
  assert.equal(await el('orders-zip').inputValue(), '00-002');
  assert.ok((await body()).includes('Płytki i klej z dostawą · ' + price + ' zł'));
};
