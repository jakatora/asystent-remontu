// QA_FINISH_DELIVERY=1 and QA_PATTERN_WALL in a disposable, local room.
const assert = require('node:assert/strict');

module.exports = async function patternWalls({ page, tap, click, el, read, check }) {
  const mode = process.env.QA_PATTERN_WALL;
  const cases = {
    castorama: [
      '5063022738295',
      '5902627437120',
      'Atlet',
      'Tallia',
      '428',
      '1032,00',
      /649,60 zł mniej bez dostawy/,
    ],
    leroy: [
      '86273195',
      '96989539',
      'Blush Black',
      'Glazura Biała',
      '511',
      '1653,34',
      /1070,44 zł mniej bez dostawy/,
    ],
    market: ['69448', '12586', 'Vertigo', 'Carmen', '485', '2558,15', /144,21 zł mniej z dostawą/],
    wood: [
      '155950',
      '18208',
      'Sigurd Wood Brown',
      'Homme white',
      '485',
      '1779,66',
      /112,59 zł więcej z dostawą/,
    ],
    brico: [
      '5901750709920',
      'Marton Gris',
      'Toronto',
      'Marton Gris',
      '90',
      '1695,82',
      /140,50 zł więcej bez dostawy/,
    ],
  };
  const [sku, wall, name, other, count, price, delta] = cases[mode] ?? [];
  const text = async (id) => (await read(id)).replace(/\s+/g, ' ');
  const card = () => text('pattern-card-0');
  await click('start-lazienka');
  await click('designer-create-submit');
  await tap('Materiały');
  if (mode === 'existing') {
    await el('find-product').fill('82800797');
    await click('finish-leroy-toronto-60');
    await check('selected', 'pattern-existing');
    await click('pattern-existing');
    await check('anchor', 'pattern-floor');
    assert.match(await text('pattern-floor'), /Leroy Merlin.+Toronto.+tylko na podłogę/i);
    await check('all', 'pattern-summary');
    assert.match(await text('pattern-summary'), /ściany · 512/);
    await el('pattern-query').fill('96989539');
    await check('wall', 'pattern-card-0');
    assert.match(await card(), /Glazura Biała.+Podłoga.+Ściany/);
    assert.equal(await el('pattern-delta-0').count(), 0);
    await click('pattern-review-0');
    await click('pattern-apply-0');
    await check('chosen', 'pattern-chosen');
    assert.match(await text('pattern-chosen'), /Podłoga.+Toronto.+Ściany.+Glazura Biała/i);
    await page.waitForTimeout(1150);
    await page.reload();
    await tap('Materiały');
    await check('reopened', 'pattern-chosen');
    assert.match(await text('pattern-chosen'), /Podłoga.+Toronto.+Ściany.+Glazura Biała/i);
    await click('pattern-existing');
    await check('again', 'pattern-floor');
    assert.match(await text('pattern-floor'), /Toronto/i);
    await click('pattern-close');
    return;
  }
  await click('pattern-open');
  const q = el('pattern-query');
  await q.fill(sku);
  await click('pattern-ship');
  await el('pattern-zip').fill('00002');
  await check('floor', 'pattern-card-0');
  assert.ok((await card()).includes(name), await card());
  const custom = mode === 'brico';
  if (custom) {
    await click('pattern-walls-0');
    await q.fill(wall);
    await click('pattern-budget-open');
    await el('pattern-budget').fill('2000');
    await check('unknowns', 'pattern-allowance-0');
    assert.match(await card(), /Brak cen obu wzorów.+łącznie 1610,18/);
    await el('pattern-price-0').fill('60,50');
    await click('pattern-calc-0');
    await check('unknown-floor', 'pattern-allowance-0');
    assert.match(await card(), /Brak ceny płytek na podłogę.+116,33/);
    const floorPrice = el('pattern-price-floor');
    await floorPrice.fill('0');
    await check('wrong-floor', 'pattern-floor');
    assert.match(await text('pattern-floor'), /większą od zera/);
    assert.equal(await el('pattern-review-0').count(), 0);
    await floorPrice.fill('55,50');
    await click('pattern-calc-floor');
    await check('direct', 'pattern-card-0');
    assert.ok((await card()).includes(price), await card());
    assert.equal(await q.inputValue(), wall);
    await click('pattern-revert-floor');
    await check('back-to-price', 'pattern-allowance-0');
    assert.match(await card(), /Brak ceny płytek na podłogę.+116,33/);
    await click('pattern-revert-0');
    await click('pattern-budget-close');
    await click('pattern-unpin');
    await check('unpriced-again', 'pattern-price-0');
    await el('pattern-price-0').fill('55,50');
    await click('pattern-calc-0');
    await check('floor-priced', 'pattern-walls-0');
  }
  if (mode === 'wood')
    assert.match(await card(), /1667,07 zł z dostawą.+19 opak.+1228,12 zł.+5 × 20 kg.+119,00 zł/);
  await click('pattern-walls-0');
  await check('anchor', 'pattern-floor');
  assert.ok((await text('pattern-floor')).includes(name));
  assert.equal(await q.inputValue(), '');
  await check('choices', 'pattern-summary');
  assert.ok((await text('pattern-summary')).includes('ściany · ' + count), await text('pattern-summary'));
  assert.equal(await el('pattern-stores').count(), 0);
  assert.equal(await el('pattern-walls-0').count(), 0);
  if (mode === 'castorama') {
    await q.fill('Blush');
    await check('empty', 'pattern-empty');
    await click('pattern-unpin');
    await check('returned', 'pattern-card-0');
    assert.equal(await q.inputValue(), sku);
    assert.ok((await card()).includes(name));
    await click('pattern-walls-0');
  }
  await q.fill(wall);
  await check('other', 'pattern-card-0');
  assert.ok((await card()).toLowerCase().includes(other.toLowerCase()), await card());
  await click('pattern-budget-open');
  await el('pattern-budget').fill('2000');
  if (custom) {
    await check('max', 'pattern-allowance-0');
    assert.match(await text('pattern-allowance-0'), /podłogi i kleju.+78,39/);
    await el('pattern-price-0').fill('60,50');
    await click('pattern-calc-0');
    await check('both-prices', 'pattern-card-0');
    assert.match(await card(), /Podłoga · 5 opak.+277,50.+Ściany · 17 opak.+1028,50/);
  }
  await check('difference', 'pattern-delta-0');
  await click('pattern-details-0');
  await check('dimensions', 'pattern-breakdown-floor-0');
  await check('glue', 'pattern-breakdown-0');
  if (mode === 'wood') {
    assert.match(await text('pattern-breakdown-floor-0'), /6,48 m².+4 opak.+39,90 zł\/m²/);
    assert.match(await text('pattern-breakdown-0'), /24,3 m².+18 opak.+41,90 zł\/m²/);
  }
  assert.equal(await el('pattern-floor-tile-0').count(), 1);
  await click('pattern-details-0');
  assert.match(await text('pattern-delta-0'), delta);
  assert.ok((await card()).includes(price), await card());
  if (mode === 'castorama') {
    assert.match(await card(), /Podłoga · 4 opak.+320,40.+Ściany · 16 opak.+479,68.+968,00/);
  }
  if (mode === 'market') {
    await el('pattern-zip').fill('30001');
    await check('local', 'pattern-card-0');
    assert.match(await card(), /2439,15 zł z dostawą/);
    await el('pattern-zip').fill('00002');
    await check('national', 'pattern-card-0');
    assert.match(await card(), /2558,15 zł z dostawą/);
  }
  await click('pattern-review-0');
  await check('confirm', 'pattern-apply-0');
  assert.ok((await card()).includes(name));
  await click('pattern-apply-0');
  const applied = mode === 'market' || mode === 'wood' ? 'room-tile-set' : 'pattern-chosen';
  await check('applied', applied);
  assert.ok((await text(applied)).includes(price), await text(applied));
  await page.getByLabel('Cofnij', { exact: true }).first().click({ timeout: 8000 });
  await check('undo', 'pattern-open');
  assert.equal(await el(applied).count(), 0);
  await page.keyboard.press('Control+Shift+z');
  await check('redo', applied);
  await page.waitForTimeout(1060);
  await page.reload();
  await tap('Materiały');
  await check('restored', applied);
  assert.ok((await text(applied)).includes(price));
  await tap('Zakupy');
  await click('room-orders');
  await check('shop', 'orders-zip');
  assert.equal(await el('orders-zip').inputValue(), '00-002');
  const b = (await page.locator('body').innerText()).replace(/\s+/g, ' ').toLowerCase();
  for (const key of [name, other, 'atlas plus']) assert.ok(b.includes(key.toLowerCase()), key);
};
