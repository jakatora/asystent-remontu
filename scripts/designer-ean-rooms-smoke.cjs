// QA_EAN_ROOMS=1. Use a disposable project and the recorded retail offers.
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

  const foil = 'store:bricomarche:folia-w-plynie-szybkoschnaca-15-kg-atlas';
  const film = '5905400514506';
  const twin = 'store:castorama:' + film;
  const silicone = '5905400277180';
  const wanted = 'store:castorama:' + silicone;
  const waitText = async (id, t) =>
    el(id).filter({ hasText: t }).waitFor({ state: 'visible', timeout: 13000 });
  try {
    await page
      .context()
      .grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(page.url()).origin });
    await page.route('**/designer/products**', (r) => r.abort());
    await tap('Dalej');
    await page.waitForTimeout(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-pokoj');
    await click('designer-create-submit');
    await tap('Materiały');
    await tap('Produkty');
    const input = el('find-product');
    if (process.env.QA_EAN_SHARED === '1') {
      await input.fill('5035048546925');
      await click('add-good-store:bricomarche:mlotowiertarka-sds-plus-800w-dewalt');
      await page.waitForTimeout(500);
      await page.getByLabel('Wróć do pomieszczeń').first().click({ timeout: 8000 });
      await tap('Duplikuj');
      await tap('Zakupy');
      await click('plan-basket');
      await click('basket-scope');
      await page.locator('[data-testid^="basket-room-"]').first().click({ timeout: 8000 });
      await waitText('basket-saving-0', '178,00');
      await focus('basket-saving-0', 'separate');
      await click('basket-shared');
      await waitText('basket-saving-0', '89,00');
      await focus('basket-pooling', 'shared');
      await click('basket-stores-0');
      await click('basket-prices-0-0');
      await waitText('basket-lines-0-0', 'Wspólne narzędzie');
      await focus('basket-lines-0-0', 'drill');
      assert.equal((await read('basket-lines-0-0')).split('Wspólne narzędzie').length - 1, 1);
      await click('basket-copy-0');
      await waitText('basket-option-0', /Skopiowano/);
      const text = await page.evaluate(() => navigator.clipboard.readText());
      assert.match(text, /Wspólne narzędzie/);
      assert.match(text, /5035048546925/);
      await click('basket-shared');
      await waitText('basket-saving-0', '178,00');
      return;
    }
    await input.fill(film);
    await focus('same-offer-' + foil, 'offer');
    assert.match(await read('same-offer-' + foil), /taniej o 39,00.*278,00.*szt.*15 kg/);
    await click('add-good-' + foil);
    await click('add-good-' + foil);
    await focus('same-offer-' + foil, 'twice');
    assert.match(await read('same-offer-' + foil), /taniej o 78,00.*2 opak/);
    await click('cheaper-' + foil);
    await focus('edit-quantity-' + twin, 'changed');
    assert.equal(await el('edit-quantity-' + foil).count(), 0);
    await page.keyboard.press('Control+z');
    await focus('edit-quantity-' + foil, 'undo');
    await input.fill(silicone);
    await focus('same-offer-' + wanted, 'other');
    assert.match(await read('same-offer-' + wanted), /taniej o 3,99.*45,99.*opak.*280 ml/);
    await click('add-good-' + wanted);
    await click('add-good-' + wanted);
    await tap('Zakupy');
    await click('plan-basket');
    await focus('basket-option-0', 'single');
    assert.match(await read('basket-saving-0'), /85,98 zł mniej za produkty/);
    assert.match(await read('basket-option-0'), /2 opak. po 15 kg.*2 szt. po 15 kg/);
    assert.match(await read('basket-option-0'), /2 szt. po 280 ml.*2 opak. po 280 ml/);
    await click('close-planner');
    await page.waitForTimeout(500);
    await page.getByLabel('Wróć do pomieszczeń').first().click({ timeout: 8000 });
    await tap('Duplikuj');
    await tap('Zakupy');
    await click('plan-basket');
    await focus('basket-scope', 'picker');
    await click('basket-scope');
    const room = page.locator('[data-testid^="basket-room-"]').first();
    await room.click({ timeout: 6500 });
    await waitText('basket-baseline', 'wybranych pokoi');
    const id = await room.getAttribute('data-testid');
    await focus(id, 'together');
    await click('basket-scope-close');
    await focus('basket-baseline', 'together-cost');
    await focus('basket-option-0', 'two');
    assert.match(await read('basket-saving-0'), /171,96 zł mniej za produkty/);
    assert.match(await read('basket-baseline'), /Porównane warianty · 16/);
    assert.equal(await el('basket-apply-0').count(), 0);
    await click('basket-changes-0');
    await focus('basket-changes-0', 'rooms');
    assert.match(
      await read('basket-option-0'),
      /Pokój.*EAN 5905400514506.*Pokój \(kopia\).*EAN 5905400514506/
    );
    await click('basket-changes-0');
    await click('basket-ship');
    await el('basket-zip').fill('30001');
    await waitText('basket-partial', /dostaw/);
    await focus('basket-partial', 'incomplete');
    await click('basket-stores-0');
    await focus('basket-details-0', 'stores');
    await click('basket-prices-0-0');
    await focus('basket-lines-0-0', 'lines');
    await click('basket-copy-0');
    await waitText('basket-option-0', /Skopiowano/);
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(copied, /Folia w płynie Atlas szybkoschnąca 15 kg.*4 szt./);
    assert.match(copied, /Silikon sanitarny SILTON.*4 opak./);
    assert.match(copied, /https:\/\/www.castorama.pl\/.+5905400514506/);
    assert.match(copied, /https:\/\/www.bricomarche.pl\/silikon-sanitarny-silton-s-022-orzechowy/);
    assert.doesNotMatch(copied, /30-001/);
    await focus('basket-copy-0', 'copied');
    await click('basket-scope');
    await click(id);
    await waitText('basket-baseline', /w tym pomieszczeniu/);
    await focus('basket-apply-0', 'apply');
    await click('basket-apply-0');
    await page.waitForTimeout(950);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await tap('Materiały');
    await tap('Produkty');
    await el('find-product').fill(film);
    await focus('edit-quantity-' + twin, 'restored');
    await click('edit-quantity-' + twin);
    assert.equal(await el('quantity-' + twin).inputValue(), '2');
  } catch (error) {
    await shot('failed');
    console.log((await page.locator('body').innerText()).slice(-1290));
    throw error;
  }
};
