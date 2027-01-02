// QA_BATH_PANELS=1. Use a disposable local room on the web preview.
const assert = require('node:assert/strict');
module.exports = async function bathroomPanels(page, shot) {
  const tap = (t) =>
    page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 12000 });
  const el = (id) => page.getByTestId(id).first();
  const click = (id) => el(id).click({ timeout: 10000 });
  const read = async (id) => (await el(id).innerText({ timeout: 8500 })).replace(/\s+/g, ' ');
  const see = async (id, label) => {
    await el(id).waitFor({ state: 'visible', timeout: 8500 });
    await el(id).evaluate((node) => node.scrollIntoView({ block: 'center' }));
    await shot(label);
    assert.ok(await page.evaluate(() => document.body.scrollWidth <= innerWidth + 1), label);
    assert.ok(await el(id).evaluate((node) => node.scrollWidth <= node.clientWidth + 1), label);
  };
  const id = 'finish:store:leroymerlin:85233536';
  const input = el('find-product');
  const first = 'finish-' + id;
  try {
    await tap('Dalej');
    await page.waitForTimeout(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-lazienka');
    await click('designer-create-submit');
    await tap('Materiały');
    await tap('Ściany');
    await input.fill('lamele');
    await see('bathroom-panels', 'all');
    assert.match(await read('bathroom-panels'), /jedną ścianę.*Wschód, Południe/);
    assert.equal(await el(first).count(), 0);
    await click('panel-choose-wall');
    await tap('Północ');
    await input.fill('85233536');
    await see('bathroom-panels', 'bath');
    assert.match(await read('bathroom-panels'), /wanna/);
    assert.equal(await el(first).count(), 0);
    await input.fill(
      'https://www.leroymerlin.pl/produkty/panele-lamele-scienne-winylowe-pcv-wodoodporne-do-lazienki-linerio-m-line-bialy-vox-85233536.html'
    );
    await see('bathroom-panels', 'link');
    assert.equal(await el(first).count(), 0);
    await tap('Wschód');
    if (process.env.QA_BATH_SAMPLES === '1') {
      for (const [q, sample] of [
        ['85233536', id],
        ['5600275', 'finish:store:merkurymarket:106004'],
        ['5600276', 'finish:store:merkurymarket:106005'],
      ]) {
        await input.fill(q);
        await click('compare-' + sample);
        await click('compare-close');
      }
      await tap('Północ');
      await see('panel-samples-paused', 'all-paused');
      assert.match(await read('panel-samples-paused'), /· 3/);
      assert.equal(await el('open-samples').count(), 0);
      await input.fill('czarna płytka');
      await page.locator('[data-testid^="compare-"]:visible').first().click({ timeout: 8000 });
      await see('swap-sample-2', 'replace');
      await click('swap-sample-1');
      await see('compare-dialog', 'one-tile');
      assert.doesNotMatch(await read('compare-dialog'), /Linerio/i);
      assert.match(await read('compare-hidden'), /Pominięte próbki lameli · 2/);
      assert.equal(await el('compare-more').count(), 0);
      await click('compare-close');
      await see('panel-samples-paused', 'two-paused');
      assert.match(await read('panel-samples-paused'), /· 2/);
      await tap('Wschód');
      await click('open-samples');
      await see('compare-dialog', 'three');
      assert.match(await read('compare-dialog'), /3\/3/);
      assert.equal(await el('compare-hidden').count(), 0);
      return;
    }
    if (process.env.QA_BATH_FREIGHT === '1') {
      const mocha = 'finish:store:merkurymarket:106004';
      const fee = 'surface-fee-' + mocha;
      await input.fill('5600275');
      await click('surface-ship');
      const zip = el('surface-zip');
      await zip.fill('00002');
      await see(fee + '-panel', 'courier');
      assert.match(await read(fee), /1958,05.*249,00.*19 szt\./);
      await zip.fill('30001');
      await see(fee + '-panel', 'local');
      assert.match(await read(fee), /1754,05.*45,00.*Kraków/);
      await click('finish-' + mocha);
      await see('panel-check', 'direct');
      await click('panel-confirm');
      assert.match(await read('selected-surface-quantity'), /Wschód.*19 szt\./);
      await tap('Południe');
      await input.fill('5600275');
      await see(fee + '-panel', 'second');
      assert.match(await read(fee), /2023,90.*45,00/);
      await click('finish-' + mocha);
      await click('panel-confirm');
      await see('selected-surface-quantity', 'combined');
      assert.match(await read('selected-surface-quantity'), /41 szt\..*3687,95/);
      await tap('Zakupy');
      await click('plan-basket');
      await click('basket-ship');
      await el('basket-zip').fill('00002');
      await click('basket-stores-base');
      await see('basket-details-base', 'combined-courier');
      const details = await read('basket-details-base');
      assert.match(details, /Wschód, Południe .*Linerio.*3687,95.*Dostawa · 249,00/);
      await el('basket-zip').fill('30001');
      await see('basket-details-base', 'combined-local');
      assert.match(await read('basket-details-base'), /Wschód, Południe .*Linerio.*3687,95.*Dostawa · 0,00/);
      return;
    }
    await see(first, 'wall');
    assert.match(await read(first), /19 szt\. .*1365,72/);
    await click(first);
    await see('panel-check', 'confirm');
    assert.match(await read('panel-check'), /Wschód.*umywalka/);
    await click('panel-cancel');
    await input.fill('czarne lamele do łazienki');
    await see('ready-product-count', 'black');
    assert.match(await read('ready-product-count'), /Gotowe do użycia · 9/);
    await input.fill('lamele pod prysznic');
    await see('ready-product-count', 'wet-search');
    assert.equal(await page.locator('[data-testid^="slats-"]').count(), 0);
    assert.equal(await el('selected-panel-rule').count(), 0);
    assert.match(await read('ready-product-count'), /bezpośrednio polewaną/);
    await click('panel-wall-tiles');
    await see('ready-product-count', 'tiles');
    assert.match(await read('ready-product-count'), /Gotowe do użycia · [1-9]/);
    assert.equal(await el('selected-panel-rule').count(), 0);
    await tap('Wszystkie');
    await input.fill('85233536');
    await click('compare-' + id);
    await see('sample-glue', 'glue');
    assert.match(await read('sample-glue'), /5 opak\. · 224,95/);
    await click('compare-apply');
    await see('panel-check', 'compare-check');
    await click('panel-confirm');
    await see('selected-panel-rule', 'applied');
    assert.match(await read('selected-surface-quantity'), /Wschód.*19 szt\./);
    await tap('Północ');
    await see('panel-samples-paused', 'paused');
    assert.equal(await el('open-samples').count(), 0);
    await tap('Wschód');
    await see('open-samples', 'restored');
    await tap('Zakupy');
    await see('panel-review-wall-' + id, 'notice');
    assert.match(await read('panel-review-wall-' + id), /zachlapania/);
    await page.waitForTimeout(1050);
    await page.reload();
    await tap('Materiały');
    await tap('Ściany');
    await tap('Wschód');
    await see('selected-panel-rule', 'saved');
    assert.match(await read('selected-surface-quantity'), /Wschód.*19 szt\./);
    await click('open-samples');
    await see('sample-glue', 'saved-glue');
    await click('compare-close');
    await tap('Północ');
    await click('remove-panel-' + id);
    await tap('Wschód');
    assert.equal(await el('open-samples').count(), 0);
    assert.match(await read('selected-surface-quantity'), /Wschód.*19 szt\./);
    if (process.env.QA_PANEL_MOVE === '1') {
      await tap('2D');
      const plan = el('floor-plan-canvas');
      await plan.waitFor({ timeout: 8000 });
      const position = async () => {
        const box = await plan.locator('svg > rect').first().boundingBox();
        return {
          x: box.x + box.width / 2.6,
          y: box.y + (box.height * 0.5) / 2.2,
          dx: (box.width * 0.6) / 2.6,
        };
      };
      const start = await position();
      await page.mouse.click(start.x, start.y);
      await page.waitForTimeout(360);
      const { x, y, dx } = await position();
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + dx, y, { steps: 10 });
      await page.mouse.up();
      await see('panel-conflict', 'moved');
      await tap('Zakupy');
      await see('panel-review-wall-' + id, 'moved-cost');
      assert.match(await read('panel-review-wall-' + id), /Wschód.*wanna/);
      await page.getByLabel('Cofnij', { exact: true }).first().click({ timeout: 8000 });
      await page.waitForTimeout(420);
      assert.equal(await el('panel-conflict').count(), 0);
      assert.match(await read('panel-review-wall-' + id), /zachlapania/);
      await shot('undo');
    }
  } catch (e) {
    await shot('failed');
    console.log((await page.locator('body').innerText()).slice(-950));
    throw e;
  }
};
