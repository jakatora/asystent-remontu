// QA_PACK_LABELS=1. Search, switch supplier, reload and verify the actual list.
const assert = require('node:assert/strict');
const path = require('node:path');
module.exports = async function packLabels(page, shot) {
  const dst = (name) => path.join(process.argv[3], name);
  const el = (id) => page.getByTestId(id).first();
  const tap = (t) =>
    page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 9500 });
  const click = (id) => el(id).click({ timeout: 9000 });

  const compact = (s) => s.replace(/\s+/g, ' ');

  try {
    await tap('Dalej');
    await page.waitForTimeout(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-kuchnia');
    await click('designer-create-submit');
    await tap('Materiały');

    const frame = async (id, name) => {
      await el(id).evaluate((n) => n.scrollIntoView({ block: 'center' }));
      await shot(name);
      assert(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth + 1), name);
    };
    const read = async (id) => compact(await el(id).innerText({ timeout: 8000 }));
    const choose = async (query, id) => {
      await el('find-product').fill(query);
      await click('finish-' + id);
      await page.waitForTimeout(300);
    };
    const openList = async () => {
      await tap('Zakupy');
      const opened = page.waitForEvent('popup', { timeout: 12000 });
      await click('room-list-print');
      const sheet = await opened;
      await sheet.getByRole('heading', { name: 'Lista do sklepu' }).waitFor({ timeout: 7000 });
      return sheet;
    };

    await choose(
      '5901503230848',
      'tile:store:bricomarche:gres-szkliwiony-rektyfikowany-sigurd-wood-brown-30-x-120-cm'
    );
    await frame('selected-surface-quantity', 'double');
    assert.equal(await el('same-ean-price').count(), 0);
    const double = await openList();
    const row = double.locator('article').filter({ hasText: '5901503230848' });
    assert.match(compact(await row.innerText({ timeout: 5000 })), /5901503218693 lub 5901503230848/);
    assert.equal(await row.locator('.barcode').count(), 0);
    await double.screenshot({ path: dst('double-list.png') });
    await double.close();
    await tap('Materiały');
    await choose('EAN: 4 003992 570830', 'finish:store:bricomarche:panel-podlogowy-dab-lugano-ac5-8mm');
    assert.match(await read('selected-surface-quantity'), /7 opak\. · 759,50 zł/);
    assert.match(await read('other-pack'), /Castorama.*98,61 zł.*690,27 zł/);
    await frame('other-pack', 'same');
    await click('other-pack');
    assert.match(await read('pack-difference'), /Szacunkowo · 69,23 zł mniej/);
    await frame('pack-details', 'details');
    await click('pack-ship');
    await el('pack-zip').fill('30001');
    await el('pack-shipment').waitFor({ timeout: 6000 });
    await frame('pack-zip', 'delivery');
    await click('pack-parcels');
    await frame('pack-sellers', 'sellers');
    await click('use-other-pack');
    assert.match(await read('selected-surface-quantity'), /7 opak\. · 690,27 zł/);
    assert.match(await read('other-pack'), /Bricomarché.*108,50 zł.*Szacunek/);
    await frame('pack-code', 'applied');

    await tap('Ściany');
    await choose(
      'GTIN-13 5 902829 026870',
      'finish:store:bricomarche:farba-lateksowa-beckers-designer-colour-light-grey-2-5-l'
    );
    assert.match(await read('selected-surface-quantity'), /2 pusz\. · 214,00 zł/);
    await click('other-pack');
    assert.match(await read('other-pack'), /Castorama.*124,00 zł/);
    assert.match(await read('pack-difference'), /34,00 zł więcej/);
    await frame('other-pack', 'paint');
    await frame('use-other-pack', 'paint-budget');
    await click('use-other-pack');
    assert.match(await read('selected-surface-quantity'), /2 pusz\. · 248,00 zł/);
    assert.match(await read('other-pack'), /107,00 zł/);
    await click('other-pack');
    assert.match(await read('pack-difference'), /34,00 zł mniej/);
    await frame('pack-difference', 'paint-reverse');
    await frame('pack-code', 'paint-chosen');
    await page.waitForTimeout(1200);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.getByText('Zakupy', { exact: true }).first().waitFor({ timeout: 45000 });
    const sheet = await openList();
    const result = compact(await sheet.locator('body').innerText());
    assert.match(result, /EAN 4003992570830/);
    assert.match(result, /EAN 5902829026870/);
    assert.match(result, /690,27 zł/);
    assert.match(result, /248,00 zł/);
    assert.doesNotMatch(result, /759,50 zł|5901503230848|30-001|NaN|undefined/);
    assert.equal(await sheet.locator('.barcode').count(), 3);
    for (const code of ['4003992570830', '5902829026870', '5411183157064']) {
      const row = sheet.locator('article').filter({ hasText: 'EAN ' + code });
      assert.equal(await row.locator('.barcode').count(), 1);
      const link = await row.getByRole('link').getAttribute('href');
      assert(link.endsWith('/' + code + '_CAPL.prd'));
    }
    await sheet.screenshot({ path: dst('list.png'), fullPage: true });
    await sheet.pdf({ path: dst('list.pdf'), format: 'A4', printBackground: true });
    await sheet.close();
    await click('plan-basket');
    await el('basket-zip').waitFor({ timeout: 8000 });
    assert.match(await read('basket-saving-0'), /34,00 zł mniej za produkty/);
    assert.match(await read('basket-limit'), /mniej niż 34,00 zł/);
    await frame('basket-limit', 'extra-shipping');
    await click('basket-apply-0');
    await click('plan-basket');
    assert.match(await read('basket-option-0'), /Mniej sklepów.*34,00 zł więcej za produkty/);
    await frame('basket-option-0', 'one-shop');
    await click('close-planner');
  } catch (e) {
    await shot('failure');
    throw e;
  }
};
