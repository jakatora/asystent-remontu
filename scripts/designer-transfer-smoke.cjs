// QA_TRANSFER=1, isolated room. Wallpaper measurements exercise the form and never update the catalogue.
const assert = require('node:assert/strict');
module.exports = async function transfer(page, shot) {
  const tap = (t) =>
    page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 8000 });
  const el = (id) => page.getByTestId(id).first();
  const click = (id) => el(id).click({ timeout: 8000 });
  const check = async (name, id) => {
    if (id) await el(id).evaluate((node) => node.scrollIntoView({ block: 'center' }));
    await shot(name);
    assert(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth + 1), 'width overflow');
  };
  const input = el('find-product');
  const wait = (t) => page.waitForTimeout(t);
  const add = async (url, key) => {
    await input.fill(url);
    const card = el('shop-card-' + key);
    await card.getByText('Do zakupów', { exact: true }).click({ timeout: 8000 });
    await el('edit-quantity-' + key).waitFor({ timeout: 8000 });
  };
  const a = 'store:leroymerlin:78158486';
  const b = 'store:bricomarche:tapeta-winylowa-na-flizelinie-czarno-zloty-marmur';
  const u =
    'https://www.leroymerlin.pl/produkty/gres-szkliwiony-marie-show-black-mat-59-8x119-8-gat-i-cersanit-78158486.html';
  const w = 'https://www.bricomarche.pl/tapeta-winylowa-na-flizelinie-czarno-zloty-marmur';
  try {
    await tap('Dalej');
    await wait(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-lazienka');
    await click('designer-create-submit');
    await page
      .getByText('Pokój', { exact: true })
      .filter({ visible: true })
      .first()
      .waitFor({ timeout: 8500 });
    await wait(850);
    if (!(await el('room-size-0').isVisible())) await tap('Pokój');
    await el('room-size-0').fill('3,20');
    await tap('Zastosuj zmiany');
    await tap('Materiały');
    await tap('Produkty');
    await add(u, a);
    await el('shop-card-' + a)
      .getByText('+', { exact: true })
      .click();
    await add(w, b);
    await check('saved', 'measure-saved-' + b);
    await click('measure-saved-' + b);
    await check('first');
    assert.equal(await el('measure-target-floor').count(), 0);
    await click('measure-close');
    await wait(850);
    await page.reload();
    await tap('Zakupy');
    await check('cart', 'measure-saved-' + a);
    await click('measure-saved-' + a);
    assert.match(await el('measure-original').innerText(), /2 opak/);
    assert.match(await el('measure-result').innerText(), /6 opak.*1037,34/);
    await check('ready');
    await click('measure-apply');
    await page.getByTestId('selected-surface-quantity').filter({ hasText: /Podłoga · 7,04 m² · 6 opak.*1037,34\s+zł/ }).waitFor({ timeout: 8000 });
    await check('cost');
    await page.keyboard.press('Control+z');
    await tap('Zakupy');
    await click('measure-saved-' + a);
    assert.match(await el('measure-original').innerText(), /2 opak/);
    await click('measure-close');
    await click('measure-saved-' + b);
    await click('measure-side-east');
    await check('manual', 'tile-value-1');
    const fill = async (i, v) => el('tile-value-' + i).fill(v);
    for (const [i, v] of ['53', '10,05', '0', '0'].entries()) await fill(i, v);
    assert.equal(await el('measure-price').inputValue(), '');
    assert.ok(await el('measure-apply').isDisabled());
    await click('measure-no-price');
    assert.ok(await el('measure-apply').isEnabled());
    await click('measure-no-price');
    await el('measure-price').fill('79,99');
    await check('quote', 'measure-price');
    assert.match(await el('measure-result').innerText(), /2 rol.*159,98/);
    await fill(3, '35');
    assert.ok(await el('measure-apply').isDisabled());
    await fill(3, '0');
    await click('measure-apply');
    await wait(1100);
    await check('wall');
    await page.reload();
    await tap('Zakupy');
    await check('after', 'measure-saved-' + a);
    assert.equal(await el('measure-saved-' + b).count(), 0);
    const text = await page.locator('body').innerText();
    assert.match(text, /159,98 zł/);
    await tap('Materiały');
    await tap('Produkty');
    const c = 'store:leroymerlin:65964341';
    await add(
      'https://www.leroymerlin.pl/produkty/gres-szkliwiony-hiszpanski-emigres-black-golden-lappato-59-6x119-5-gat-i-65964341.html',
      c
    );
    await click('measure-saved-' + c);
    await el('measure-only-wall').waitFor({ timeout: 8000 });
    await click('measure-side-east');
    assert.equal(await el('tile-value-2').inputValue(), '1,42');
    assert.equal(await el('measure-price').inputValue(), '184,46');
    await check('checked', 'tile-value-1');
    await fill(2, '2');
    assert.ok(await el('measure-apply').isDisabled());
    await fill(2, '1,42');
    await fill(0, '59,6');
    await fill(1, '119,5');
    assert.match(await el('measure-result').innerText(), /5 opak.*922,30/);
    await click('measure-apply');
    await wait(800);
    await check('movedWall');
    await tap('Produkty');
    await input.fill(
      'https://www.leroymerlin.pl/produkty/gres-tarasowy-2-0-hiszpanski-ecoceramic-babilon-perla-mat-90x90-gat-i-65962062.html'
    );
    await el('carton-restriction').waitFor({ timeout: 8000 });
    await wait(800);
    await check('outdoor', 'carton-restriction');
    assert.match(await el('carton-restriction').innerText(), /zewnętrzne/);
    assert.equal(await el('measure-store:leroymerlin:65962062').count(), 0);
    const d = 'store:merkurymarket:151995';
    const e = 'store:castorama:3663602317128';
    await add('https://www.merkurymarket.pl/produkt/gres-solace-black-high-glossy-rekt-6060,151995.html', d);
    await add(
      'https://www.castorama.pl/kabina-prysznicowa-kwadratowa-goodhome-beloya-80-x-80-x-195-cm-chrom-transparentna/3663602317128_CAPL.prd',
      e
    );
    await tap('Zakupy');
    await check('cart', 'fit-saved-' + e);
    await click('measure-saved-' + d);
    await click('measure-target-wall');
    await click('measure-side-east');
    assert.match(await el('measure-result').innerText(), /5,72 m².*5 opak.*784,80/);
    await check('both');
    await click('measure-target-floor');
    assert.match(await el('measure-result').innerText(), /7,04 m².*6 opak.*941,76/);
    await click('measure-apply');
    await wait(800);
    await tap('Zakupy');
    await click('fit-saved-' + e);
    for (const [i, v] of ['80', '80', '195', '798'].entries()) {
      assert.equal(await el('model-field-' + i).inputValue({ timeout: 7000 }), v);
    }
    await check('model', 'model-field-1');
    await click('fixture-apply');
    await wait(1300);
    await page.reload();
    await tap('Zakupy');
    await wait(600);
    await click('cost-group-podloga');
    const floor = page.getByText(/Solace/i).first();
    await floor.waitFor({ timeout: 6000 });
    await floor.evaluate((n) => n.scrollIntoView({ block: 'center' }));
    assert.match(await page.locator('body').innerText(), /941,76/);
    await check('finalFloor');
    await click('cost-group-wyposazenie');
    await page
      .getByText(/GoodHome Beloya/i)
      .first()
      .waitFor({ timeout: 6000 });
    const cart = await page.locator('body').innerText();
    assert.match(cart, /Beloya/i);
    assert.equal(await el('fit-saved-' + e).count(), 0);
    assert.equal(await el('measure-saved-' + d).count(), 0);
    assert.match(cart, /798,00/);
    await page
      .getByText(/GoodHome Beloya/i)
      .first()
      .evaluate((n) => n.scrollIntoView({ block: 'center' }));
    await check('final');
    // Test rates only. No changes to the store listing.
    await tap('Materiały');
    await tap('Produkty');
    const k = 'store:bricomarche:gres-szkliwiony-kazan-gold-black-60-x-120-cm-grit-granula-egen';
    await add('https://www.bricomarche.pl/gres-szkliwiony-kazan-gold-black-60-x-120-cm-grit-granula-egen', k);
    await tap('Zakupy');
    await click('measure-saved-' + k);
    await click('measure-target-floor');
    const rate = el('carton-quote');
    await rate.fill('120,59', { timeout: 6500 });
    assert.match(await el('measure-result').innerText(), /723,54/);
    await click('quote-m2');
    assert.equal(await rate.inputValue(), '');
    assert.match(await el('measure-result').innerText(), /Brak ceny/);
    await rate.fill('81,891');
    assert.ok(await el('measure-apply').isDisabled());
    await rate.fill('81,89');
    assert.match(await el('measure-result').innerText(), /6 opak.*707,52/);
    await check('rate', 'carton-quote');
    await click('measure-apply');
    await wait(1200);
    await page.reload();
    await tap('Zakupy');
    await click('cost-group-podloga');
    const kazan = page.getByText(/Kazan Gold Black/i).first();
    await kazan.waitFor({ timeout: 8000 });
    assert.match(await page.locator('body').innerText(), /707,52/);
    await kazan.evaluate((n) => n.scrollIntoView({ block: 'center' }));
    await check('localPrice');
  } catch (e) {
    await shot('failed');
    console.log((await page.locator('body').innerText()).slice(-900));
    throw e;
  }
};
