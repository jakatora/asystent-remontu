// Run from designer-smoke.cjs with QA_CUTS=1 against an empty browser context.
const assert = require('node:assert/strict');
const path = require('node:path');
module.exports = async function cuts(page, shot) {
  const tap = (t) =>
    page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 8000 });
  const el = (id) => page.getByTestId(id);
  const click = (id) => el(id).click({ timeout: 9000 });
  const focus = async (id, key) => {
    await el(id).evaluate((node) => node.scrollIntoView({ block: 'center' }));
    await shot(key);
    const overflow = await page
      .locator('body,[data-testid="cut-scroll"],[data-testid="cut-editor"]')
      .evaluateAll((nodes) =>
        nodes.filter((n) => n.scrollWidth > n.clientWidth + 2).map((n) => n.dataset.testid || 'body')
      );
    assert.deepEqual(overflow, []);
  };
  try {
    await tap('Dalej');
    await page.waitForTimeout(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-lazienka');
    await click('designer-create-submit');
    await tap('Materiały');
    await el('find-product').fill('79347809');
    const product = 'finish-tile:store:leroymerlin:79347809';
    await el(product).waitFor({ timeout: 6500 });
    await focus(product, 'retailer');
    await click(product);
    await focus('open-cut-plan', 'entry');
    await click('open-cut-plan');
    await shot('initial');
    assert.match(await el('cut-editor').innerText(), /BARNABY WHITE/);
    await click('cut-center');
    await click('cut-more');
    await click('cut-close');
    await click('open-cut-plan');
    assert.equal(await el('cut-joint').innerText(), '0 mm');
    await click('cut-center');
    await click('cut-rotate');
    await click('cut-offset-2');
    for (let i = 0; i < 3; i++) await click('cut-more');
    await click('cut-grout-graphite');
    await click('depth-more');
    assert.equal(await el('cut-depth').innerText(), '8 mm');
    assert.match(await el('cut-grout-product').innerText(), /037 grafitowy/);
    await focus('cut-grout-grey', 'settings');
    await click('cut-size-0');
    await page.waitForTimeout(600);
    await shot('highlight');
    await click('cut-clear');
    await focus('cut-drawing', 'centered');
    await click('cut-save');
    await focus('open-cut-plan', 'saved');
    assert.match(await el('open-cut-plan').innerText(), /Od środka.*1\/3.*3 mm.*grafitowa/);
    await tap('Ściany');
    await tap('Północ');
    await el('find-product').fill('czarna płytka');
    await click('finish-solace-black-60');
    await click('open-cut-plan');
    await click('cut-more');
    await click('cut-more');
    await focus('cut-drawing', 'window');
    await click('cut-save');
    await click('zone-toggle');
    await click('zone-counter');
    await click('open-cut-plan');
    await focus('cut-drawing', 'band');
    await click('cut-close');
    await tap('Zakupy');
    const popup = page.waitForEvent('popup', { timeout: 8800 });
    await tap('Eksportuj kosztorys');
    const print = await popup;
    const sheet = print.locator('.tile-sheet');
    await sheet.first().waitFor({ timeout: 8000 });
    assert.equal(await sheet.count(), 2);
    const printed = await print.locator('body').innerText();
    assert.match(printed, /Atlas 037 grafitowy/);
    assert.match(printed, /Atlas 035 szary/);
    assert.doesNotMatch(printed, /202 popielaty/);
    assert.match(await sheet.first().innerText(), /BARNABY WHITE/);
    assert.match(await sheet.last().innerText(), /Północ/);
    assert.ok((await sheet.locator('svg path').count()) >= 2);
    await sheet.first().evaluate((n) => n.scrollIntoView({ block: 'start' }));
    await print.screenshot({ path: path.join(process.argv[3], 'print.png') });
    if (page.viewportSize().width === 1140)
      await print.pdf({
        path: path.join(process.argv[3], 'docinki.pdf'),
        format: 'A4',
        printBackground: true,
      });
    await print.close();
    await page.reload();
    await tap('Materiały');
    await click('open-cut-plan');
    assert.equal(await el('cut-joint').innerText(), '3 mm');
    assert.equal(await el('cut-depth').innerText(), '8 mm');
    await shot('restored');
    await click('cut-close');
    await tap('Ściany');
    await tap('Północ');
    await click('open-cut-plan');
    assert.equal(await el('cut-joint').innerText(), '2 mm');
    await click('cut-close');
    await tap('Oba');
    await page.waitForTimeout(900);
    await shot('scene');
    await tap('3D');
    await tap('Pokój');
    await el('room-size-0').fill('2,42');
    await tap('Zastosuj zmiany');
    await tap('Materiały');
    await tap('Podłoga');
    await click('open-cut-plan');
    await click('cut-offset-0');
    await click('cut-edge');
    for (let i = 0; i < 3; i++) await click('cut-less');
    await focus('cut-suggestion', 'warning');
    assert.match(await el('cut-min').innerText(), /2\s+cm/);
    await click('cut-center');
    await focus('cut-drawing', 'resolved');
    assert.equal(await el('cut-suggestion').count(), 0);
    assert.match(await el('cut-min').innerText(), /50\s+cm/);
    await click('cut-close');
  } catch (error) {
    await shot('failed');
    console.log((await page.locator('body').innerText()).slice(0, 1250));
    throw error;
  }
};
