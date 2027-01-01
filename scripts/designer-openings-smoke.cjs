const assert = require('node:assert/strict');
const path = require('node:path');
module.exports = async function testOpenings(page, shot) {
  const tap = (t) =>
    page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 7500 });
  const el = (id) => page.getByTestId(id);
  const click = (id) => el(id).first().click({ timeout: 8500 });
  const focus = async (id, key) => {
    await el(id)
      .first()
      .evaluate((n) => n.scrollIntoView({ block: 'center' }));
    await shot(key);
    const clipped = await page
      .locator('body,[data-testid="opening-scroll"],[data-testid="opening-dialog"]')
      .evaluateAll((nodes) =>
        nodes.filter((n) => n.scrollWidth > n.clientWidth + 2).map((n) => n.dataset.testid || 'body')
      );
    assert.deepEqual(clipped, []);
  };
  const door = 'store:bricomarche:skrzydlo-wewnetrzne-wanda-kasztan-cosico-pokoj-80-l';
  const other = 'store:leroymerlin:90042090';
  const win = 'store:merkurymarket:108512';
  try {
    await tap('Dalej');
    await page.waitForTimeout(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-lazienka');
    await click('designer-create-submit');
    // Both the creation screen and the editor have a "Pokój" action.
    await el('designer-create-submit').waitFor({ state: 'hidden', timeout: 8500 });
    await page.getByText('Zakupy', { exact: true }).filter({ visible: true }).first().waitFor({ timeout: 8500 });
    if (!(await el('opening-window-1').first().isVisible())) await tap('Pokój');
    await focus('opening-window-1', 'room');
    await click('opening-door-0');
    await shot('start');
    await click('open-joinery');
    await click('joinery-leroymerlin');
    await el('joinery-query').fill('białe drzwi 80 lewe');
    assert.doesNotMatch(await el('model-count').innerText(), /Modele · 0 /);
    await click('joinery-priced');
    await click('joinery-sort');
    await click('joinery-limit');
    assert.doesNotMatch(await el('model-count').innerText(), /Modele · 0 /);
    await focus('joinery-limit', 'white');
    await click('joinery-bricomarche');
    await el('joinery-query').fill('Wanda');
    await click('joinery-left');
    await focus('pick-' + door, 'brico');
    await click('pick-' + door);
    await el('opening-widthM').fill('70');
    await focus('opening-fit', 'too-small');
    assert.match(await el('opening-fit').innerText(), /14,4 cm/);
    assert.ok(await el('opening-save').isDisabled());
    await el('opening-widthM').fill('90');
    await el('opening-offsetM').fill('222');
    assert.ok(await el('opening-save').isDisabled());
    await focus('opening-error', 'invalid');
    await el('opening-offsetM').fill('10');
    await click('swing-in');
    await focus('swing-conflict', 'collision');
    await click('swing-out');
    assert.equal(await el('swing-conflict').count(), 0);
    assert.match(await el('passage-conflict').innerText(), /Pralka/);
    await focus('passage-conflict', 'passage');
    await click('opening-save');
    await tap('2D');
    assert.match(await el('locate-problem').innerText(), /Pralka/);
    await shot('out');
    await click('opening-door-0');
    await el('opening-offsetM').fill('85,5');
    await click('swing-in');
    assert.equal(await el('passage-conflict').count(), 0);
    assert.equal(await el('swing-conflict').count(), 0);
    await focus('swing-out', 'swing');
    await click('opening-save');
    await click('opening-window-1');
    await click('open-joinery');
    await click('joinery-castorama');
    await el('joinery-query').fill('5900280617828');
    await focus('pick-store:castorama:5900280617828', 'castorama');
    await click('joinery-merkurymarket');
    await el('joinery-query').fill('108512');
    await focus('too-large-' + win, 'limits');
    await click('joinery-limit');
    assert.equal(await el('pick-' + win).count(), 0);
    await click('joinery-limit');
    await click('pick-' + win);
    assert.ok(await el('opening-save').isDisabled());
    assert.match(await el('opening-fit').innerText(), /brakuje/);
    await focus('opening-minimum', 'minimum');
    await click('opening-minimum');
    assert.equal(await el('opening-widthM').inputValue(), '123');
    assert.equal(await el('opening-heightM').inputValue(), '103');
    await focus('opening-elevation', 'window');
    await click('opening-save');
    await tap('Oba');
    await shot('view');
    await tap('Zakupy');
    if (!(await page.locator('body').innerText()).includes('Wanda kasztan'))
      await click('cost-group-wykonczenie');
    const body = await page.locator('body').innerText();
    assert.match(body, /Wanda kasztan/);
    assert.match(body, /Okno 1200x1000/);
    await focus('cost-group-wykonczenie', 'purchases');
    const popup = page.waitForEvent('popup', { timeout: 8500 });
    await tap('Eksportuj kosztorys');
    const print = await popup;
    const heading = print.getByRole('heading', { name: 'Drzwi i okna' });
    await heading.waitFor({ timeout: 8100 });
    assert.match(await print.locator('body').innerText(), /Minimalny otwór 123 × 103 cm/);
    await heading.evaluate((n) => n.scrollIntoView({ block: 'start' }));
    await print.screenshot({ path: path.join(process.argv[3], 'print.png') });
    if (page.viewportSize().width === 1140)
      await print.pdf({
        path: path.join(process.argv[3], 'stolarka.pdf'),
        format: 'A4',
        printBackground: true,
      });
    await print.close();
    await page.reload();
    await tap('Pokój');
    assert.match(await el('opening-window-1').innerText(), /123 × 103/);
    await click('opening-door-0');
    assert.equal(await el('opening-offsetM').inputValue(), '85,5');
    await shot('restored');
    await click('opening-cancel');
    await tap('Materiały');
    await tap('Produkty');
    await el('find-product').fill('90042090');
    await focus('use-' + other, 'store');
    await click('use-' + other);
    await shot('replace');
    await click('opening-save');
    await tap('Pokój');
    assert.match(await el('opening-door-0').innerText(), /Vinci Nero/);
    await click('new-door');
    await click('opening-side-south');
    await el('opening-offsetM').fill('85');
    assert.match(await el('opening-error').innerText(), /nachodzą/);
    await focus('opening-error', 'overlap');
    await click('opening-cancel');
    await click('opening-window-1');
    await click('opening-remove');
    await click('opening-remove-yes');
    assert.equal(await el('opening-window-1').count(), 0);
    await focus('opening-door-0', 'done');
    await tap('Zakupy');
    if (!(await page.locator('body').innerText()).includes('Vinci Nero'))
      await click('cost-group-wykonczenie');
    const end = await page.locator('body').innerText();
    assert.match(end, /Vinci Nero/);
    assert.doesNotMatch(end, /Wanda kasztan|Okno 1200x1000/);
  } catch (e) {
    await shot('failed');
    console.log((await page.locator('body').innerText()).slice(-950));
    throw e;
  }
};
