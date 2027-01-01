// An isolated 2.60 × 2.20 m bathroom with a 1.20 × 1.40 m window at 90 cm.
const assert = require('node:assert/strict');
module.exports = async function zones(page, shot) {
  const tap = (t) => page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 8000 });
  const el = (id) => page.getByTestId(id);
  const click = (id) => el(id).click({ timeout: 8000 });
  const body = () => page.locator('body').innerText();
  const focus = async (id, name) => {
    await el(id).evaluate((node) => node.scrollIntoView({ block: 'center' }));
    await shot(name);
    assert.ok(
      await page.locator('body').evaluate((b) => b.scrollWidth <= window.innerWidth + 1),
      'Document overflow'
    );
  };
  try {
    await tap('Dalej');
    await page.waitForTimeout(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-lazienka');
    await click('designer-create-submit');
    await tap('Materiały');
    await tap('Ściany');
    await tap('Północ');
    await el('find-product').fill('czarna płytka');
    await click('finish-solace-black-60');
    await focus('zone-toggle', 'entry');
    await click('zone-toggle');
    await click('zone-counter');
    await focus('zone-summary', 'counter');
    assert.match(await el('zone-summary').innerText(), /Płytki · 0,84 m²/);
    await click('zone-custom');
    await click('zone-span');
    await el('zone-bottom').fill('175');
    await focus('zone-error', 'invalid');
    assert.equal(await el('zone-apply').count(), 0);
    await el('zone-bottom').fill('70');
    await el('zone-left').fill('20');
    await el('zone-right').fill('290');
    assert.equal(await el('zone-apply').count(), 0);
    await el('zone-right').fill('220');
    await focus('zone-apply', 'draft');
    await click('zone-apply');
    await focus('zone-summary', 'fragment');
    assert.match(await el('zone-summary').innerText(), /Płytki · 0,88 m²/);
    assert.match(await el('zone-summary').innerText(), /Farba · 4,20 m²/);
    await click('zone-choose');
    await el('zone-paint-query').fill('Magnat C29');
    await focus('zone-paint-magnat-grey-2-5l', 'choose-paint');
    await click('zone-paint-magnat-grey-2-5l');
    await focus('zone-paint-total', 'done');
    assert.match(await el('zone-paint-total').innerText(), /1 pusz\. · 148,00/);
    await click('zone-toggle');
    await focus('zone-toggle', 'closed');
    await tap('Zakupy');
    await click('cost-group-sciany');
    assert.match(await body(), /Magnat Ceramic C29/);
    assert.match(await body(), /Gres Solace Black/);
    await focus('cost-group-sciany', 'cost');
    const popup = page.waitForEvent('popup', { timeout: 8500 });
    await tap('Eksportuj kosztorys');
    const print = await popup;
    await print
      .getByText(/Zakres płytek na ścianach/)
      .first()
      .waitFor({ timeout: 8000 });
    const note = print.locator('.wall-zone').filter({ hasText: '70–150 cm od podłogi' }).first();
    assert.equal(await note.locator('svg rect').count(), 3);
    assert.match(await note.innerText(), /0,88 m²/);
    assert.match(await note.innerText(), /4,20 m²/);
    await note.evaluate((node) => node.scrollIntoView({ block: 'center' }));
    await print.screenshot({ path: require('node:path').join(process.argv[3], 'print.png') });
    if (page.viewportSize().width === 1140) {
      await print.pdf({
        path: require('node:path').join(process.argv[3], 'kosztorys.pdf'),
        format: 'A4',
        printBackground: true,
      });
    }
    await print.close();
    await page.reload();
    await tap('Materiały');
    await tap('Ściany');
    await tap('Północ');
    await click('zone-toggle');
    await focus('zone-summary', 'restored');
    assert.match(await el('zone-summary').innerText(), /Płytki · 0,88 m²/);
    assert.match(await el('zone-paint-total').innerText(), /1 pusz\. · 148,00/);
    await click('zone-full');
    assert.match(await el('zone-summary').innerText(), /Płytki · 5,08 m²/);
    assert.equal(await el('zone-choose').count(), 0);
    await focus('zone-summary', 'ceiling');
  } catch (error) {
    await shot('failed');
    console.log((await body()).slice(0, 975));
    throw error;
  }
};
