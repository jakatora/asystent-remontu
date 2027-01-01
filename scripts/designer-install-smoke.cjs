// QA_INSTALL=1. From a new bathroom to a saved shopping list and printed quote.
const assert = require('node:assert/strict');
const path = require('node:path');
module.exports = async function install(page, shot) {
  const tap = (t) =>
    page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 8000 });
  const el = (id) => page.getByTestId(id).first();
  const click = (id) => el(id).click({ timeout: 7500 });
  const wait = (ms) => page.waitForTimeout(ms);
  async function focus(id, name) {
    await el(id).waitFor({ timeout: 8000 });
    await el(id).evaluate((node) => node.scrollIntoView({ block: 'center' }));
    await wait(450);
    await shot(name);
  }
  try {
    await tap('Dalej');
    await wait(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-lazienka');
    await click('designer-create-submit');
    await tap('Zakupy');
    await focus('plan-packs', 'start');
    await click('plan-packs');
    await click('packs-adhesive');
    await wait(350);
    await shot('glue');
    await click('pack-details');
    await el('pack-rate').fill('-1');
    assert.ok(await el('pack-apply').isDisabled());
    await el('pack-rate').fill('4,3');
    await focus('pack-rate', 'custom');
    await click('pack-shop-merkurymarket');
    await focus('pack-shop-merkurymarket', 'bags');
    await click('pack-apply');
    await click('plan-packs');
    await click('packs-waterproofing');
    await wait(400);
    await shot('water');
    await click('pack-shop-bricomarche');
    await focus('pack-shop-bricomarche', 'buckets');
    const chosen = await el('pack-summary').innerText();
    assert.match(chosen, /Brico/i);
    await click('pack-apply');
    await click('plan-tools');
    await focus('kit-measure-0-add', 'tools');
    await click('kit-measure-0-add');
    assert.match(await el('kit-total').innerText(), /Wybrano 1/);
    await click('kit-measure-0-owned');
    assert.match(await el('kit-total').innerText(), /Wybrano 0/);
    await click('kit-measure-0-owned');
    await focus('kit-measure-0-add', 'tool-saved');
    await click('kit-trowel');
    await focus('kit-trowel-0-add', 'trowel');
    await click('close-planner');
    await wait(900);
    await page.reload();
    await tap('Zakupy');
    await click('plan-packs');
    await click('packs-waterproofing');
    assert.equal(await el('pack-summary').innerText(), chosen);
    await click('packs-adhesive');
    assert.equal(await el('pack-rate').inputValue(), '4,3');
    assert.match(await el('pack-summary').innerText(), /Merkury/i);
    await click('close-planner');
    await click('plan-tools');
    assert.match(await el('kit-total').innerText(), /Wybrano 1/);
    await click('close-planner');
    const popup = page.waitForEvent('popup', { timeout: 10000 });
    await tap('Eksportuj kosztorys');
    const print = await popup;
    const row = print.getByText(/Klej Atlas Plus/i).first();
    await row.waitFor({ timeout: 8000 });
    const body = await print.locator('body').innerText();
    assert.match(body, /4,3 kg\/m²/);
    assert.match(body, /Miara zwijana/i);
    assert.match(body, /Ceresit CL 51/i);
    await row.evaluate((n) => n.scrollIntoView({ block: 'center' }));
    await print.screenshot({ path: path.join(process.argv[3], 'print.png') });
    const note = print.locator('.usage').first();
    await note.evaluate((n) => n.scrollIntoView({ block: 'start' }));
    await print.screenshot({ path: path.join(process.argv[3], 'usage.png') });
    await print.close();
    await page.getByLabel('Wróć do pomieszczeń').first().click({ timeout: 8000 });
    await tap('Duplikuj');
    await tap('Zakupy');
    await click('room-orders');
    await click('select-all-rooms');
    const pooled = page
      .getByText('Opakowania dobrane łącznie dla 2 pomieszczeń', { exact: true })
      .filter({ visible: true });
    await pooled.first().waitFor({ timeout: 8000 });
    const bucketId = 'mark-folia-w-plynie-ceresit-cl-51-15-kg';
    await focus(bucketId, 'pooled');
    const current = await page.locator('body').innerText();
    assert.match(current, /Folia w płynie Ceresit CL 51 15 kg/);
    assert.match(current, /Folia w płynie Ceresit CL 51 5 kg/);
    await click(bucketId);
    await wait(500);
    await page.reload();
    await page
      .getByText(/Odhaczone · 1/)
      .first()
      .waitFor({ timeout: 7500 });
    await click('orders-all');
    await focus(bucketId, 'checked');
    await click(bucketId);
  } catch (e) {
    await shot('failed');
    console.log((await page.locator('body').innerText()).slice(-800));
    throw e;
  }
};
