// QA_FINISH_DELIVERY=1 + QA_CAST_DPD=kit|walls|prices|expired|surface
const assert = require('node:assert/strict');
module.exports = async function run({ page, shot, tap, click, el, read, check }) {
  const mode = process.env.QA_CAST_DPD;
  const text = async (id) => (await read(id)).replace(/\s+/g, ' ');
  const bod = async () => (await page.locator('body').innerText()).replace(/\s+/g, ' ');
  const query = el('pattern-query');
  if (mode === 'expired') await page.clock.setFixedTime(new Date('2027-02-03T13:00:00Z'));
  await click('start-lazienka');
  await click('designer-create-submit');
  await tap('Materiały');
  if (mode === 'surface') {
    const search = el('find-product'),
      tile = 'tile:store:castorama:5063022738295',
      line = 'surface-fee-' + tile + '-cast';
    await search.fill('5063022738295');
    await click('surface-ship');
    await el('surface-zip').fill('00002');
    await check('tile', line);
    assert.match(await text(line), /419,40 zł.+114 kg.+99,00 zł/);
    await click(line + '-why');
    await check('detail', line + '-detail');
    assert.doesNotMatch(await text('finish-' + tile), /Wybrano/);
    await click(line + '-why');
    await click('compare-' + tile);
    await check('preview', 'sample-fee-0-cast');
    assert.match(await text('sample-fee-0-cast'), /Osobno z DPD ok. 419,40 zł/);
    return;
  }
  await click('pattern-open');
  await check('base', 'pattern-card-0');
  assert.equal(await el('pattern-cast-0').count(), 0);
  await click('pattern-ship');
  const code = el('pattern-zip');
  await code.fill('30020');
  await check('ambiguous', 'pattern-area-Kraków');
  assert.equal(await el('pattern-projected').count(), 0);
  await code.fill('00002');
  await check('shops', 'pattern-summary');
  if (mode === 'expired') {
    assert.equal(await el('pattern-projected').count(), 0);
    await query.fill('5063022738295');
    await check('expired', 'pattern-card-0');
    assert.doesNotMatch(await text('pattern-card-0'), /DPD|1860,60/);
    return;
  }
  assert.match(await text('pattern-summary'), /24 z 61.+2599,94.+Castorama z DPD.+1860,60/);
  await click('pattern-budget-open');
  await el('pattern-budget').fill('2000');
  await check('budget', 'pattern-budget-summary');
  assert.match(await text('pattern-budget-summary'), /W budżecie z dostawą · 0/);
  await click('pattern-projected');
  await check('range', 'pattern-range');
  assert.match(await text('pattern-range'), /Szacunki DPD 1–5 z 11/);
  await check('estimate', 'pattern-cast-0');
  assert.match(await text('pattern-cast-0'), /1860,60 zł.+609,5 kg.+179,00 zł.+139,40 zł.+do potwierdzenia/);
  await click('pattern-cast-0-why');
  await check('expansion', 'pattern-cast-0-detail');
  assert.match(await text('pattern-cast-0-detail'), /jedną przesyłkę.+Cennik Castoramy/);
  await click('pattern-cast-0-why');
  if (mode === 'prices') {
    await query.fill('5904754163538');
    await check('heavy', 'pattern-card-0');
    assert.match(await text('pattern-card-0'), /702,5 kg.+700 kg/);
    assert.equal(await el('pattern-projected').count(), 0);
    await query.fill('5063022581655');
    await check('higher', 'tile-price-change-5063022581655');
    assert.match(await text('pattern-card-0'), /Drożej o 2,70.+23 opak.+62,10 zł więcej/);
    await query.fill('5036581063153');
    await check('withdrawn', 'pattern-empty');
    await query.fill('5900199231351');
    await check('local', 'pattern-empty');
    await query.fill('5063022738295');
    await check('back', 'pattern-card-0');
    await click('pattern-walls-0');
    await query.fill('5063022639226');
    await check('lower', 'tile-price-change-5063022639226');
    assert.match(await text('pattern-card-0'), /Taniej o 15,00 zł.+16 opak.+240,00 zł mniej.+1900,84/);
    return;
  }
  if (mode === 'walls') {
    await click('pattern-walls-0');
    await check('wall-prices', 'pattern-summary');
    assert.match(await text('pattern-summary'), /ściany · 428.+1181,00/);
    await click('pattern-projected');
    await check('wall-estimate', 'pattern-card-0');
    assert.match(await text('pattern-card-0'), /Tallia.+1032,00.+1181,00.+490 kg.+149,00/);
  }
  const walls = mode === 'walls',
    amount = walls ? '1181,00' : '1860,60';
  await click('pattern-review-0');
  await click('pattern-apply-0');
  await check('chosen', 'pattern-cast-chosen');
  assert.ok((await text('pattern-chosen')).includes(amount));
  await page.waitForTimeout(1150);
  await page.reload();
  await tap('Materiały');
  await check('restored', 'pattern-cast-chosen');
  assert.ok((await text('pattern-chosen')).includes(amount));
  await tap('Zakupy');
  await click('room-orders');
  await check('order', 'orders-zip');
  let b = await bod();
  assert.match(b, /Szacunek DPD.+179,00 zł.+Z dostawą ok\..+Dostawa do potwierdzenia/);
  assert.ok(b.includes(walls ? '1706,86' : '2356,46'), b.slice(0, 830));
  assert.match(b, /Castorama · DRAGON.+Darmowa wysyłka/);
  const scroll = async (label, rx) => {
    await page
      .getByText(rx)
      .first()
      .evaluate((n) => n.scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(370);
    await shot(label);
  };
  await scroll('dpd', /Szacunek DPD/);
  await scroll('online', /Darmowa wysyłka wg oferty/);
  if (walls) {
    await click('mark-5900089151042');
    await check('reprice', 'orders-undo');
    assert.match(await bod(), /Szacunek DPD.+179,00/);
    await click('mark-5905400572674');
    await check('reduced', 'orders-undo');
    assert.match(await bod(), /Szacunek DPD.+149,00/);
    await click('orders-undo');
    await scroll('undo', /Szacunek DPD/);
    assert.match(await bod(), /Szacunek DPD.+179,00/);
  }
};
