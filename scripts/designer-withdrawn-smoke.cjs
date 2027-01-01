// QA_WITHDRAWN=1. Set QA_REPLACEMENTS=black, hex, shared or alvaro for substitutions.
// Restore a legacy material in a new room in an isolated browser context.
const assert = require('node:assert/strict');
module.exports = async function withdrawn(page, shot) {
  const tap = (t) =>
    page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 8000 });
  const el = (id) => page.getByTestId(id).first();
  const click = (id) => el(id).click({ timeout: 8000 });
  const body = () => page.locator('body').innerText();
  const show = async (locator, name) => {
    await locator.evaluate((node) => node.scrollIntoView({ block: 'center' }), undefined, { timeout: 7500 });
    await shot(name);
    assert(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth + 1));
  };
  try {
    await tap('Dalej');
    await page.waitForTimeout(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-kuchnia');
    await click('designer-create-submit');
    await tap('2D');
    await page.waitForTimeout(900);
    // Let the app write its own pagehide checkpoint, then simulate opening a room
    // saved before the supplier discontinued this SKU. Only this test room is touched.
    const replace = process.env.QA_REPLACEMENTS;
    await page.evaluate((sample) => {
      const id = location.pathname.split('/').pop();
      if (!id?.startsWith('dsn_')) throw Error('Missing new room id ' + id);
      const key = 'room-designer.pending.v1.' + id;
      window.addEventListener(
        'pagehide',
        () => {
          const saved = JSON.parse(localStorage.getItem(key));
          if (saved?.id !== id) throw Error('Missing local room checkpoint');
          saved.floorMaterialId =
            sample === 'black'
              ? 'brico-toronto-60'
              : sample === 'hex'
                ? 'tile:store:castorama:5059340765150'
                : 'tile:store:castorama:5063022022509';
          saved.floorFinish = 'tiles';
          if (sample === 'shared') {
            saved.floorMaterialId = 'solace-black-60';
            saved.floorColor = '#222225';
            saved.wallColor = '#222225';
            saved.wallFinish = 'tiles';
            saved.wallMaterialId = 'brico-toronto-60';
            saved.wallOverrides = {};
            saved.wallMaterialOverrides = {};
            saved.wallTileZones = { north: { bottomM: 0, topM: 0.1 } };
            saved.openings = [];
          }
          saved.updatedAt = new Date(Date.parse(saved.updatedAt) + 1).toISOString();
          localStorage.setItem(key, JSON.stringify(saved));
        },
        { once: true }
      );
    }, replace);
    await page.reload();
    await tap('Materiały');
    if (replace === 'shared') {
      const already = await el('selected-surface-quantity').innerText();
      const prior = already.split(' · ').pop();
      assert.match(prior, /\d+,\d\d zł/);
      await tap('Ściany');
      await tap('Północ');
      await click('open-substitutes');
      await shot('shared');
      assert.match(await el('substitutes').innerText(), /pozostałych powierzchniach/);
      assert.match(await el('substitute-0').innerText(), /Wystarczą opakowania/);
      assert.equal(await el('substitute-cost-0').innerText(), '0,00 zł');
      await click('use-substitute-0');
      await show(el('selected-surface-quantity'), 'merged');
      const combined = await el('selected-surface-quantity').innerText();
      assert.match(combined, /Podłoga i ściana · Północ/);
      assert(combined.includes(prior));
      await tap('Wschód');
      await show(el('selected-surface-quantity'), 'untouched');
      assert.match(await el('selected-surface-quantity').innerText(), /Brak ceny/);
      return;
    }
    await show(el('selected-surface-quantity'), 'material');
    if (replace) {
      const original = await el('selected-surface-quantity').innerText();
      assert.match(original, /Brak ceny/);
      await click('open-substitutes');
      await shot('same');
      if (replace === 'hex') {
        assert.match(await el('no-substitutes').innerText(), /Brak wycenionych/);
      } else {
        assert.match(await el('substitute-cost-0').innerText(), /\d+,\d\d zł/);
        if (replace === 'black') {
          assert.match(await el('substitute-name-0').innerText(), /czarn|black|nero|noir/i);
          assert.match(await el('similar-name').innerText(), /EAN/);
        }
      }
      await click('other-size');
      await shot('other');
      assert.match(await el('substitutes').innerText(), /docinki/);
      await click('close-substitutes');
      assert.equal(await el('selected-surface-quantity').innerText(), original);
      await click('open-substitutes');
      if (replace === 'hex') await click('other-size');
      const cost = await el('substitute-cost-0').innerText();
      const chosen = await el('substitute-name-0').innerText();
      await click('photo-substitute-0');
      await el('photo-full').waitFor({ state: 'visible', timeout: 5000 });
      await page.getByLabel('Pobieranie zdjęcia').first().waitFor({ state: 'hidden', timeout: 15000 });
      assert((await el('photo-dialog').innerText()).includes(chosen));
      await shot('photo');
      await click('photo-close');
      await show(el('use-substitute-2'), 'end');
      await click('use-substitute-0');
      await show(el('selected-surface-quantity'), 'applied');
      assert((await el('selected-surface-quantity').innerText()).includes(cost));
      assert((await body()).includes(chosen));
      assert.doesNotMatch(await body(), /Produkt wycofany/);
      assert.equal(await el('open-substitutes').count(), 0);
      const history = async (redo) => {
        if (page.viewportSize().width <= 480)
          await page
            .getByLabel(redo ? 'Ponów' : 'Cofnij', { exact: true })
            .first()
            .click({ timeout: 5000 });
        else await page.keyboard.press(redo ? 'Control+Shift+z' : 'Control+z');
        await page.waitForTimeout(300);
      };
      await history(false);
      assert.equal(await el('selected-surface-quantity').innerText(), original);
      await history(true);
      await page.waitForTimeout(800);
      await page.reload();
      await tap('Materiały');
      await show(el('selected-surface-quantity'), 'saved');
      assert((await el('selected-surface-quantity').innerText()).includes(cost));
      assert((await body()).includes(chosen));
      await tap('Zakupy');
      await click('room-orders');
      await shot('replaced');
      assert.doesNotMatch(await body(), /Oferta wycofana|Produkt wycofany/);
      return;
    }
    assert.match(await body(), /Produkt wycofany/);
    await tap('Zakupy');
    await click('room-orders');
    const line = el('mark-5063022022509');
    await show(page.getByText(/Oferta wycofana/).first(), 'retired');
    assert.match(await body(), /wybierz zamiennik/i);
    await click('order-pickup');
    await show(el('order-pickup-notice'), 'pickup');
    assert.match(await el('order-pickup-notice').innerText(), /Zamień wycofane produkty/);
    assert.doesNotMatch(await body(), /Grupy bez wyceny dostawy|Potwierdź dostępność i koszt dostawy/);
    await line.click({ timeout: 8000 });
    await show(el('order-pickup-notice'), 'purchased');
    assert.doesNotMatch(await el('order-pickup-notice').innerText(), /wycofan/);
    assert.doesNotMatch(await body(), /Oferta wycofana/);
  } catch (e) {
    await shot('failed');
    console.log((await body()).slice(0, 600));
    throw e;
  }
};
