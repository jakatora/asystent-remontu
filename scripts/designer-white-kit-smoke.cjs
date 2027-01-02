// QA_WHITE_KIT=1. The published product snapshots are already in the app.
const assert = require('node:assert/strict');
module.exports = async function run(page, shot) {
  const tap = (t) =>
    page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 9500 });
  const el = (id) => page.getByTestId(id).first();
  const click = (id) => el(id).click({ timeout: 9500 });
  const read = async (id) => (await el(id).innerText({ timeout: 8500 })).replace(/\s+/g, ' ');
  const frame = async (id, label) => {
    await el(id).evaluate((n) => n.scrollIntoView({ block: 'center' }), undefined, { timeout: 8500 });
    await page.waitForTimeout(330);
    await shot(label);
    assert(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth + 1), 'width overflow');
  };
  const market = 'paint-merkurymarket',
    can = market + '-can';
  const bath = process.env.QA_WHITE_BATH === '1';
  try {
    await tap('Dalej');
    await page.waitForTimeout(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click(bath ? 'start-lazienka' : 'start-salon');
    await click('designer-create-submit');
    await tap('2D');
    await tap('Zakupy');
    await click('plan-tools');
    await click('painting-open');
    await click('painting-white');
    await frame('painting-scope', 'scope');
    assert.match(
      await read('painting-white-area'),
      bath ? /Sufit 5,72 m²/ : /Ściany 46,16 m².*Sufit 20,8 m²/
    );
    await click('painting-ship');
    await el('painting-zip').fill('00002');
    assert.equal(await el(market + '-fee').count(), 0);
    assert.match(await read(market), bath ? /134,97 zł \+ dostawa/ : /125,45 zł \+ dostawa/);
    await el('painting-zip').fill('30001');
    assert.match(await read(market), bath ? /179,97 zł z dostawą/ : /170,45 zł z dostawą/);
    await frame(market, 'shops');
    if (bath) {
      assert.equal(await el('paint-leroymerlin').count(), 0);
      await click(market);
      await frame(can, 'bath');
      assert.match(await read(can), /Dekoral Łazienka.*5L/i);
      await click(can + '-switch');
      await frame(can + '-choices', 'options');
      await click(can + '-pick-75014');
      assert.match(await read(can), /168,99 zł/);
      await click('painting-top');
      await click(market);
      await frame(can, 'ceiling');
      assert.match(await read(can), /Potrzeba 1,1 l/);
      await click(market + '-apply');
      await click('close-planner');
      await click('plan-tools');
      await click('painting-open');
      assert.match(await read('painting-white'), /na ściany/);
      await frame('painting-white', 'unchanged');
      return;
    }
    await click('paint-leroymerlin');
    await frame('paint-leroymerlin-can', 'swatch');
    assert.match(await read('paint-leroymerlin-can'), /Biel poglądowa/);
    assert.equal(await el('paint-leroymerlin-can-photo-swatch').count(), 1);
    await click('painting-top');
    assert.match(await read(market), /125,46 zł z dostawą/);
    await click(market);
    await frame(can, 'ceiling');
    assert.match(await read(can), /Potrzeba 4,6 l/);
    await click('painting-room');
    await click(market);
    await frame(can, 'can');
    assert.match(await read(can), /Potrzeba 10,6 l/);
    await click(can + '-switch');
    await frame(can + '-choices', 'alternatives');
    await el(can + '-query').fill('ultra biel');
    await frame(can + '-query', 'search');
    assert.equal(await el(can + '-pick-68950').count(), 1);
    await el(can + '-query').fill('65217');
    await click(can + '-pick-65217');
    assert.match(await read(can + '-history'), /Taniej o 5,00 zł.*10,00 zł mniej/);
    await frame(can, 'history');
    await click(can + '-switch');
    await el(can + '-query').fill('108326');
    await click(can + '-pick-108326');
    assert.match(await read(market + '-fee'), /45,00 zł.*Kraków/);
    await frame(market + '-fee', 'city');
    await click(market + '-apply');
    assert.match(await read('painting-added'), /125,45 zł/);
    await frame('painting-added', 'added');
    await click('close-planner');
    await page.keyboard.press('Control+z');
    await click('plan-tools');
    await click('painting-open');
    assert.match(await read('painting-white'), /66,96 m²/);
    await click('painting-white');
    await click(market);
    await click(market + '-apply');
    await click('close-planner');
    await page.waitForTimeout(1200);
    await page.reload();
    await tap('Zakupy');
    await click('plan-tools');
    await click('painting-open');
    assert.equal(await el('painting-white').count(), 0);
    await frame('painting-covered', 'saved');
    await click('close-planner');
    await click('room-orders');
    await el('mark-108326').waitFor({ timeout: 13000 });
    await page.waitForTimeout(1250);
    await frame('mark-108326', 'order');
    const body = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
    assert.match(body, /Kraków · transport miejski/);
    assert.match(body, /125,45 zł/);
    assert.match(body, /45,00 zł/);
  } catch (e) {
    await shot('error');
    console.log((await page.locator('body').innerText()).slice(-920));
    throw e;
  }
};
