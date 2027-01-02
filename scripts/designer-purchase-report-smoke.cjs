// QA_PURCHASE_REPORT=1. Exercise both outputs from the real room editor.
const assert = require('node:assert/strict');
const path = require('node:path');
module.exports = async function purchaseReport(page, shot) {
  const dst = (name) => path.join(process.argv[3], name);
  const el = (id) => page.getByTestId(id).first();
  const tap = (t) =>
    page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 9500 });
  const click = (id) => el(id).click({ timeout: 9000 });
  const sku = '5901750727344';
  const compact = (s) => s.replace(/\s+/g, ' ');
  const errors = [];
  try {
    await tap('Dalej');
    await page.waitForTimeout(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-kuchnia');
    await click('designer-create-submit');
    await tap('Materiały');
    await el('find-product').fill(sku);
    await click('finish-tile:store:castorama:' + sku);
    await tap('Zakupy');
    const popup = page.waitForEvent('popup', { timeout: 14000 });
    await tap('Eksportuj kosztorys');
    const report = await popup;
    report.on('pageerror', (e) => errors.push(e.message));
    await report.getByRole('heading', { name: 'Kosztorys pomieszczenia' }).waitFor({ timeout: 9000 });
    const body = async () => compact(await report.locator('body').innerText());
    const render = async (name) => {
      await report.evaluate(() => document.fonts.ready);
      assert(
        await report.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
        name
      );
      await report.screenshot({ path: dst(name + '.png'), fullPage: true });
      await report.pdf({ path: dst(name + '.pdf'), format: 'A4', printBackground: true });
    };
    assert.match(await body(), /Suma częściowa.*Bez dostawy/);
    assert.match(await body(), /EAN 5901750727344.*12,96 m².*116,91 zł więcej za 9 opak\./);
    assert.doesNotMatch(await body(), /Lista do sklepu/);
    await render('estimate');
    await report.locator('label[for=shopping]').click();
    const list = report.locator('.list-view');
    await list.waitFor({ state: 'visible', timeout: 4500 });
    assert.match(await body(), /Lista do sklepu.*Castorama.*9 opak\. × 155,52 zł 1399,68 zł/);
    assert.match(await body(), /Bez wybranego sklepu · wyceniono .*Brak ceny/);
    assert.doesNotMatch(await body(), /Kosztorys pomieszczenia/);
    assert.equal(await list.locator('.barcode').count(), 2);
    assert.equal(
      await list.locator('article').filter({ hasText: 'EAN 5411183157064' }).locator('.barcode').count(),
      1
    );
    const tile = list.locator('article').filter({ hasText: 'EAN ' + sku });
    assert.equal(await tile.count(), 1);
    assert.equal(await tile.locator('.barcode').count(), 1);
    const link = await tile.getByRole('link').getAttribute('href');
    assert(link.endsWith('/' + sku + '_CAPL.prd'));
    await render('list');
    const check = tile.getByRole('checkbox');
    await check.check();
    await tile.evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await report.screenshot({ path: dst('checked.png') });
    await report.locator('label[for=estimate]').click();
    await list.waitFor({ state: 'hidden', timeout: 4500 });
    await report.locator('label[for=shopping]').click();
    assert(await check.isChecked());
    await report.close();
    assert.deepEqual(errors, []);
    await page
      .context()
      .grantPermissions(['clipboard-write', 'clipboard-read'], { origin: new URL(page.url()).origin });
    const frame = async (locator, name) => {
      await locator.evaluate((el) => el.scrollIntoView({ block: 'center' }));
      await shot(name);
      assert(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth + 1));
    };
    await frame(el('room-list-print'), 'print-action');
    const opened = page.waitForEvent('popup', { timeout: 12000 });
    await click('room-list-print');
    const sheet = await opened;
    await sheet.getByRole('heading', { name: 'Lista do sklepu' }).waitFor({ timeout: 7000 });
    assert.equal(await sheet.locator('img,.cost-view').count(), 0);
    assert.equal(await sheet.locator('.barcode').count(), 2);
    assert.equal(
      await sheet
        .locator('article')
        .filter({ hasText: 'EAN ' + sku })
        .locator('.barcode')
        .count(),
      1
    );
    await sheet.screenshot({ path: dst('direct.png') });
    await sheet.close();
    // Simulate a blocked window only in this isolated test page.
    await page.evaluate(() => {
      window.originalPrintOpen = window.open;
      window.open = () => null;
    });
    await click('room-list-print');
    await el('room-list-text').waitFor({ timeout: 6000 });
    await page.evaluate(() => {
      window.open = window.originalPrintOpen;
      delete window.originalPrintOpen;
    });
    await frame(el('room-list-text'), 'blocked');
    await click('room-list-text');
    await page.getByText('Skopiowano listę tego pokoju.', { exact: true }).waitFor({ timeout: 6000 });
    const fallback = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(
      fallback,
      /Lista do sklepu · Kuchnia[\s\S]*EAN 5901750727344[\s\S]*116,91 zł więcej za 9 opak\./
    );
    await click('cost-group-podloga');
    await click('cost-line-floor-tile:store:castorama:' + sku);
    await frame(page.getByText('EAN ' + sku, { exact: true }).first(), 'details');
    await click('room-orders');
    await el('orders-zip').fill('30001');
    await el('mark-' + sku).waitFor({ timeout: 9000 });
    const copy = async () => {
      await click('orders-share');
      await page
        .getByText('Skopiowano pozostałe zakupy z linkami do produktów.', { exact: true })
        .first()
        .waitFor({ timeout: 7000 });
      await page.waitForTimeout(150);
      return page.evaluate(() => navigator.clipboard.readText());
    };
    const message = await copy();
    assert.match(message, /EAN 5901750727344[\s\S]*116,91 zł więcej za 9 opak\./);
    assert.match(message, /Dostawa do potwierdzenia[\s\S]*Suma częściowa/);
    assert.doesNotMatch(message, /30-001|Szacunek z dostawą|NaN|undefined/);
    await shot('shared');
    await click('mark-' + sku);
    assert.doesNotMatch(await copy(), /5901750727344|116,91 zł więcej/);
  } catch (e) {
    await shot('failure');
    throw e;
  }
};
