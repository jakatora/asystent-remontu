// QA_EAN_DELIVERY=1. Use a disposable project and the recorded retail offers.
const assert = require('node:assert/strict');
module.exports = async function check(page, shot) {
  const tap = (text) =>
    page.getByText(text, { exact: true }).filter({ visible: true }).first().click({ timeout: 8500 });
  const el = (id) => page.getByTestId(id).first();
  const click = (id) => el(id).click({ timeout: 8500 });
  const read = async (id) => (await el(id).innerText({ timeout: 8000 })).replace(/\s+/g, ' ');
  const focus = async (id, file) => {
    await el(id).waitFor({ timeout: 8500 });
    await el(id).evaluate((node) => node.scrollIntoView({ block: 'center' }));
    await shot(file);
    assert.ok(await page.locator('body').evaluate((b) => b.scrollWidth <= window.innerWidth + 1), file);
    assert.ok(await el(id).evaluate((n) => n.scrollWidth <= n.clientWidth + 1), file);
  };

  const ready = async (id, t) => el(id).filter({ hasText: t }).waitFor({ state: 'visible', timeout: 14000 });
  try {
    await page
      .context()
      .grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(page.url()).origin });
    await tap('Dalej');
    await page.waitForTimeout(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-lazienka');
    await click('designer-create-submit');
    await page.getByLabel('Wróć do pomieszczeń').first().click({ timeout: 8000 });
    await tap('Duplikuj');
    if (process.env.QA_EAN_LIMIT === '1') {
      await page.getByLabel('Wróć do pomieszczeń').first().click({ timeout: 8000 });
      await tap('Duplikuj');
      await tap('Zakupy');
      await click('plan-basket');
      await click('basket-scope');
      await click('basket-all');
      await ready('basket-scope', '3 pokoje');
      await focus('basket-all', 'three');
      await click('basket-one');
      await ready('basket-baseline', 'w tym pomieszczeniu');
      await click('basket-all');
      await ready('basket-limited', 'Porównano część');
      await focus('basket-limited', 'limit');
      await click('basket-one');
      await ready('basket-baseline', 'w tym pomieszczeniu');
      assert.equal(await el('basket-limited').count(), 0);
      return;
    }
    await tap('Zakupy');
    await click('room-orders');
    await click('select-all-rooms');
    await page.waitForTimeout(800);
    const rest = page.locator('[data-testid^="mark-"]:not([data-testid="mark-5905400658866"])');
    const total = await rest.count();
    assert.ok(total > 5);
    for (let i = 0; i < total; i++) await rest.first().click({ timeout: 6000 });
    assert.equal(await rest.count(), 0);
    await focus('mark-5905400658866', 'adhesive');
    assert.equal(await page.locator('[data-testid^="mark-"]').count(), 1);
    await page.waitForTimeout(600);
    await click('back-orders');
    await page.getByText('Zakupy', { exact: true }).first().waitFor({ timeout: 10000 });
    if (!(await el('plan-basket').isVisible())) await tap('Zakupy');
    await click('plan-basket');
    await click('basket-scope');
    await page.locator('[data-testid^="basket-room-"]').first().click({ timeout: 8000 });
    await click('basket-scope-close');
    if (!(await el('basket-zip').isVisible())) await click('basket-ship');
    await el('basket-zip').fill('30001');
    await ready('basket-baseline', 'Już odhaczone');
    await focus('basket-baseline', 'current');
    await focus('basket-option-0', 'delivered');
    assert.match(await read('basket-option-0'), /Jedyny wariant z wycenioną dostawą.*207,97 zł/);
    assert.doesNotMatch(await read('basket-saving-0'), /mniej/);
    await click('basket-stores-0');
    await focus('basket-details-0', 'local');
    assert.match(await read('basket-details-0'), /Merkury Market.*162,97 zł.*Dostawa · 45,00 zł/);
    await click('basket-prices-0-0');
    await focus('basket-lines-0-0', 'bags');
    await el('basket-zip').fill('00002');
    await ready('basket-details-0', '119,00');
    await focus('basket-details-0', 'country');
    assert.match(await read('basket-option-0'), /281,97 zł/);
    await click('basket-copy-0');
    await ready('basket-option-0', 'Skopiowano');
    const copy = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(copy, /281,97\s*zł/);
    assert.match(copy, /Merkury Market/);
    assert.doesNotMatch(copy, /00-002|umywalka|wanna|silikon/i);
    await el('basket-zip').fill('30001');
    await ready('basket-details-0', '45,00');
    await click('basket-no-ship');
    await ready('basket-baseline', 'Już odhaczone');
    assert.doesNotMatch(await read('basket-baseline'), /wycena z dostawą/);
  } catch (error) {
    await shot('failed');
    console.log((await page.locator('body').innerText()).slice(-1290));
    throw error;
  }
};
