// QA_FINISH_PROPERTIES=1, with a disposable project on the local preview.
const assert = require('node:assert/strict');

module.exports = async function appearance(page, shot) {
  const el = (id) => page.getByTestId(id);
  const tap = (t) =>
    page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 9500 });
  const click = (id) => el(id).click({ timeout: 9500 });
  const field = el('find-product');
  const focus = async (id, name) => {
    const target = el(id);
    await target.waitFor({ timeout: 9500 });
    await target.evaluate((node) => node.scrollIntoView({ block: 'center' }));
    if (name === 'paint' || name === 'matt') {
      await page
        .getByLabel('Ładowanie zdjęcia')
        .first()
        .waitFor({ state: 'hidden', timeout: 5000 })
        .catch(() => {});
    }
    await shot(name);
    assert(
      await target.evaluate(
        (node) =>
          node.getBoundingClientRect().right <= window.innerWidth + 1 &&
          node.scrollWidth <= node.clientWidth + 1
      )
    );
  };
  const read = (id) => el(id).innerText({ timeout: 7500 });
  const tile = 'solace-black-60';
  const paint = 'finish:store:leroymerlin:82164716';
  try {
    await tap('Dalej');
    await page.waitForTimeout(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-salon');
    await click('designer-create-submit');
    await tap('Materiały');
    await field.fill('czarna płytka');
    await click('finish-filters');
    await click('finish-look-marmur');
    await click('finish-surface-polysk');
    const count = Number((await read('finish-surface-polysk')).split('·').pop().trim());
    assert(count > 0);
    assert.equal(await read('ready-product-count'), 'Gotowe do użycia · ' + count);
    await focus('finish-surface-polysk', 'filters');
    await click('finish-filters');
    await focus('clear-finish-surface', 'selected');
    assert.match(await read('appearance-' + tile), /efekt marmuru · połysk/);
    await focus('appearance-' + tile, 'tile');
    await click('compare-' + tile);
    assert.match(await read('sample-appearance-0'), /efekt marmuru · połysk/);
    await focus('sample-appearance-0', 'sample');
    await click('compare-apply');
    await el('compare-dialog').waitFor({ state: 'hidden', timeout: 8500 });
    assert.match(await read('selected-finish-description'), /efekt marmuru · połysk/);
    await focus('selected-finish-description', 'applied');
    await field.fill('panele z efektem kamienia');
    assert.match(await read('ready-product-count'), /Brak gotowych/);
    await click('clear-finish-look');
    await click('clear-finish-surface');
    assert.match(await read('ready-product-count'), /Gotowe do użycia · [1-9]/);
    await focus('appearance-finish:store:merkurymarket:187213', 'panels');
    await field.fill('matowe panele dębowe Artemida');
    const artemida = 'appearance-finish:store:merkurymarket:225754';
    assert.equal(await read(artemida), 'efekt drewna · mat');
    await focus(artemida, 'oak');
    await field.fill('');
    await tap('Ściany');
    const mosaic = 'tile:store:bricomarche:mozaika-scienna-floral-stone-gold-29-1-x-26-5-cm-gat-1-arte';
    await field.fill('Mozaika ścienna Floral Stone Gold 29,1 x 26,5 cm Gat.1 ARTE');
    assert.equal(await read('appearance-' + mosaic), 'mozaika · mat');
    await focus('appearance-' + mosaic, 'copied');
    await field.fill('');
    await tap('Farby');
    await field.fill('farba półmatowa');
    assert.match(await read('appearance-' + paint), /^półmat$/);
    await focus('appearance-' + paint, 'paint');
    await click('finish-' + paint);
    assert.equal(await read('selected-finish-description'), 'półmat');
    await field.fill('matowa farba 99381378');
    assert.equal(await read('appearance-finish:store:leroymerlin:99381378'), 'mat');
    assert.equal(await el('finish-' + paint).count(), 0);
    await focus('appearance-finish:store:leroymerlin:99381378', 'matt');
    await page.waitForTimeout(700);
    await page.reload();
    await tap('Materiały');
    await tap('Podłoga');
    assert.match(await read('selected-finish-description'), /efekt marmuru · połysk/);
    await tap('Ściany');
    assert.equal(await read('selected-finish-description'), 'półmat');
    await focus('selected-finish-description', 'saved');
  } catch (e) {
    await shot('failed');
    console.log((await page.locator('body').innerText()).slice(0, 1420));
    throw e;
  }
};
