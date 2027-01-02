// QA_WITHDRAWN=1. Set QA_REPLACEMENTS=black, hex, shared, alvaro, mosaic, ean or cart for substitutions.
// Restore a legacy material in a new room in an isolated browser context.
const assert = require('node:assert/strict');
module.exports = async function withdrawn(page, shot) {
  const tap = (t) =>
    page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 8000 });
  const el = (id) => page.getByTestId(id).first();
  const click = (id) => el(id).click({ timeout: 8000 });
  const body = () => page.locator('body').innerText();
  const normalized = (s) => s.replace(/\s+/g, ' ');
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
    const replace = process.env.QA_REPLACEMENTS;
    if (replace === 'mosaic') {
      await tap('Materiały');
      await tap('Produkty');
      await el('find-product').fill('5901750723216');
      const card = el('shop-card-store:castorama:5901750723216');
      await show(card, 'store');
      assert.match(normalized(await card.innerText()), /141,09 zł \/ opak.[\s\S]*Drożej o 11,52 zł/);
      await tap('Ściany');
      await el('find-product').fill('5900199067233');
      await click(
        'finish-tile:store:bricomarche:mozaika-scienna-floral-stone-gold-29-1-x-26-5-cm-gat-1-arte'
      );
      await click('open-substitutes');
      await shot('no-exact');
      assert.match(await el('no-substitutes').innerText(), /Brak wycenionych/);
      await click('other-size');
      await click('substitute-ship');
      await el('substitute-zip').fill('30001');
      await show(el('substitute-ranking'), 'sheets');
      assert.match(await el('substitute-ranking').innerText(), /Mozaiki · Różne kolory/);
      for (const i of [0, 1, 2]) {
        assert.match(await el('substitute-name-' + i).innerText(), /mozaika/i);
        assert.equal(await el('substitute-delta-' + i).count(), 0);
      }
      await show(el('substitute-1'), 'sheet');
      const selected = await el('substitute-name-1').innerText();
      await click('use-substitute-1');
      await el('substitutes').waitFor({ state: 'hidden', timeout: 8500 });
      await show(el('selected-surface-quantity'), 'applied');
      assert(normalized(await body()).includes(normalized(selected)));
      return;
    }
    if (replace === 'ean') {
      // Select a real product in the catalog instead of injecting a saved SKU.
      await tap('Materiały');
      await el('find-product').fill('5901750727344');
      const sku =
        'tile:store:bricomarche:gres-szkliwiony-london-gold-black-60-x-60-cm-8-5-mm-rektyfikowany-egen';
      const code = '5901750727344';
      const other = 'tile:store:castorama:' + code;
      const priceChange = 'tile-price-change-' + code;
      const changed = async (locator) => {
        const text = normalized(await locator.getByTestId(priceChange).innerText({ timeout: 8000 }));
        assert.match(
          text,
          /Drożej o 12,99 zł \/ opak. Było 142,53 zł · 01.01.2027 9 opak. · 116,91 zł więcej/
        );
      };
      await show(el('finish-' + other), 'history');
      await changed(el('finish-' + other));
      await click('compare-' + other);
      await changed(el('compare-dialog'));
      await show(el('compare-dialog').getByTestId(priceChange), 'sample-history');
      await click('compare-close');
      await click('finish-' + sku);
      await show(el('same-ean-price'), 'verified');
      assert.match(await el('selected-surface-quantity').innerText(), /Brak ceny/);
      assert.match(normalized(await el('same-ean-price').innerText()), /Castorama 155,52 zł/);
      await click('same-ean-price');
      await shot('direct');
      await changed(el('substitute-0'));
      await show(el('use-substitute-0'), 'direct-bottom');
      assert.equal(await el('substitute-1').count(), 0);
      assert.match(await el('substitute-name-0').innerText(), /London Egen/);
      await click('same-size');
      await show(el('same-ean-offer'), 'carton');
      assert.match(await el('same-ean-offer').innerText(), /5901750727344[\s\S]*4 szt. · 1,44/);
      await click('substitute-ship');
      const zip = el('substitute-zip');
      await zip.fill('30020');
      await show(el('substitute-area-Kraków'), 'ambiguous');
      assert.equal(await el('substitute-fee-0').count(), 0);
      await click('substitute-area-Kraków');
      await show(el('substitute-fee-0'), 'partial');
      assert.match(await el('substitute-fee-0').innerText(), /W tym dostawa 45,00/);
      assert.match(await el('substitute-0-budget').innerText(), /suma częściowa/);
      assert.equal(await el('substitute-delta-0').count(), 0);
      await click('substitute-0-parcels');
      await show(el('substitute-0-sellers'), 'parcels');
      assert.match(await el('substitute-0-sellers').innerText(), /Merkury Market/);
      await click('substitute-0-parcels');
      await zip.fill('00002');
      await show(el('substitute-ranking'), 'country');
      assert.match(await el('substitute-ranking').innerText(), /Brakuje wyceny/);
      await zip.fill('30001');
      const option = page
        .locator('[data-testid^="substitute-"]')
        .filter({ has: el('same-ean-offer') })
        .last();
      await show(option, 'same-with-shipping');
      assert.match(await option.innerText(), /Castorama[\s\S]*Dostawa do potwierdzenia/);
      await click('other-size');
      assert.equal(await el('same-ean-offer').count(), 0);
      await click('same-size');
      await click('matching-size');
      await show(el('substitute-0-budget'), 'direct-ship');
      assert.equal(await el('substitute-delta-0').count(), 0);
      await click('close-substitutes');
      assert.match(await el('selected-surface-quantity').innerText(), /Brak ceny/);
      await click('open-substitutes');
      assert.equal(await zip.inputValue(), '30-001');
      await click('substitute-no-ship');
      await el('substitute-zip').waitFor({ state: 'hidden', timeout: 8500 });
      const chosen = option.getByText('Zastosuj', { exact: true });
      const cost = await option.locator('[data-testid^="substitute-cost-"]').innerText();
      await chosen.click({ timeout: 8000 });
      await el('substitutes').waitFor({ state: 'hidden', timeout: 8500 });
      await el('same-ean-price').waitFor({ state: 'hidden', timeout: 8500 });
      await show(el('selected-surface-quantity'), 'chosen');
      const applied = await el('selected-surface-quantity').innerText();
      assert.match(cost, /1399,68\s+zł/);
      assert(normalized(applied).includes(normalized(cost)), JSON.stringify({ applied, cost }));
      assert.equal(await el('same-ean-price').count(), 0);
      await page.waitForTimeout(1000);
      await page.reload();
      await tap('Zakupy');
      await click('cost-group-podloga');
      const line = el('cost-line-floor-' + other);
      await changed(line);
      await show(line, 'cost');
      await line.click({ timeout: 8000 });
      const manual = el('price-' + other);
      await manual.fill('149,00');
      await manual.blur();
      await line.getByTestId(priceChange).waitFor({ state: 'hidden', timeout: 8000 });
      await show(line, 'manual');
      assert.match(normalized(await line.innerText()), /1341,00 zł/);
      await page.waitForTimeout(950);
      await page.reload();
      await tap('Materiały');
      assert.match(normalized(await el('selected-surface-quantity').innerText()), /1341,00 zł/);
      assert.equal(await el(priceChange).count(), 0);
      await tap('Zakupy');
      await click('room-orders');
      await show(el('mark-5901750727344'), 'cart');
      assert.match(await body(), /Castorama/);
      return;
    }
    await tap('2D');
    await page.waitForTimeout(900);
    // Let the app write its own pagehide checkpoint, then simulate opening a room
    // saved before the supplier discontinued this SKU. Only this test room is touched.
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
          if (sample === 'cart') {
            saved.floorMaterialId = 'brico-toronto-60';
            saved.wallFinish = 'tiles';
            saved.wallMaterialId = 'solace-black-60';
            saved.items = [];
            saved.openings = [];
            saved.ownedItemIds = ['supply-adhesive', 'supply-grout', 'supply-primer', 'supply-silicone'];
          }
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
    if (replace === 'cart') {
      await click('open-substitutes');
      await click('substitute-ship');
      await el('substitute-zip').fill('30001');
      await show(el('substitute-ranking'), 'ranking');
      const budget = await el('substitute-0-budget').innerText();
      assert.match(budget, /Zakupy do pokoju z dostawą/);
      const total = budget.match(/([0-9]+,\d\d)\s+zł/)[1];
      assert.match(await el('substitute-delta-0').innerText(), /Najniższy koszt/);
      await click('substitute-0-parcels');
      await show(el('substitute-0'), 'best');
      assert.match(await el('substitute-0-sellers').innerText(), /Merkury Market[\s\S]*Dostawa · 0,00/);
      await show(el('substitute-1'), 'second');
      assert.match(await el('substitute-delta-1').innerText(), /Więcej o/);
      await click('use-substitute-0');
      await page.waitForTimeout(950);
      await page.reload();
      await tap('Zakupy');
      await click('room-orders');
      await show(el('orders-total'), 'cart');
      assert.equal(await el('orders-zip').inputValue(), '30-001');
      assert.ok((await el('orders-total').innerText()).includes(total));
      return;
    }
    if (replace === 'shared') {
      const already = await el('selected-surface-quantity').innerText();
      const prior = already.split(' · ').pop();
      assert.match(normalized(prior), /\d+,\d\d zł/);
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
      assert(normalized(await el('selected-surface-quantity').innerText()).includes(normalized(cost)));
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
      assert(normalized(await el('selected-surface-quantity').innerText()).includes(normalized(cost)));
      assert((await body()).includes(chosen));
      await tap('Zakupy');
      await click('room-orders');
      await shot('replaced');
      assert.doesNotMatch(await body(), /Oferta wycofana|Produkt wycofany/);
      return;
    }
    assert.match(await body(), /Produkt wycofany/);
    await tap('Zakupy');
    await click('cost-group-podloga');
    await click('cost-line-floor-tile:store:castorama:5063022022509');
    await show(page.getByText(/Oferta wycofana/).first(), 'retired-cost');
    assert.equal(await page.getByText('Karta produktu ↗', { exact: true }).filter({visible:true}).count(), 0);
    const opened=page.waitForEvent('popup', { timeout:9000 });
    await click('room-list-print');
    const sheet=await opened;
    const warning=sheet.getByText(/Oferta wycofana/).first();
    await warning.evaluate(el=>el.scrollIntoView({block:'center'}),undefined,{timeout:8000});
    assert.equal(await sheet.locator('article').filter({hasText:'Oferta wycofana'}).getByRole('link').count(),0);
    await sheet.screenshot({path:require('node:path').join(process.argv[3],'retired-sheet.png')});
    await sheet.close();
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
