// QA_SEARCH_PANELS=1. Use only a disposable local browser project.
const assert = require('node:assert/strict');
module.exports = async function searchPanels(page, shot) {
  const tap = (t) =>
    page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 10000 });
  const el = (id) => page.getByTestId(id).first();
  const click = (id) => el(id).click({ timeout: 10000 });
  const see = async (id, label) => {
    await el(id).waitFor({ state: 'visible', timeout: 8500 });
    await el(id).evaluate((node) => node.scrollIntoView({ block: 'center' }));
    await shot(label);
    assert.ok(await page.evaluate(() => document.body.scrollWidth <= innerWidth + 1), label);
    assert.ok(await el(id).evaluate((node) => node.scrollWidth <= node.clientWidth + 1), label);
    return (await el(id).innerText()).replace(/\s+/g, ' ');
  };
  const id = 'store:merkurymarket:106004';
  const open = 'panel-plan-' + id;
  const input = el('find-product');
  const disabled = async (value = true) =>
    assert.equal((await el('measure-apply').getAttribute('aria-disabled')) === 'true', value);
  try {
    await page.route('**/designer/products**', (r) => r.abort());
    await tap('Dalej');
    await page.waitForTimeout(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-lazienka');
    await click('designer-create-submit');
    await tap('Materiały');
    await tap('Produkty');
    if (process.env.QA_SEARCH_ATLAS === '1') {
      await input.fill('Leroy Merlin klej do płytek Atlas Plus');
      for (const [sku, size, price] of [
        ['45634631', '25 kg', '64,99'],
        ['45884272', '20 KG', '64,99'],
        ['45884286', '5 KG', '40,99'],
      ]) {
        const card = await see('shop-card-store:leroymerlin:' + sku, 'glue-' + sku);
        assert.ok(card.includes(size) && card.includes(price), card);
      }
      await input.fill('klej do gresu 25 kg Leroy Merlin');
      await see('shop-card-store:leroymerlin:45634631', 'gres');
      assert.equal(await el('shop-card-store:leroymerlin:45884286').count(), 0);
      return;
    }
    if (process.env.QA_SEARCH_BRICO === '1') {
      const brico = 'store:bricomarche:panel-lamelowy-linerio-s-line-2650-x-122-x-12-mm-black-vox';
      if (process.env.QA_SEARCH_DEPT === '1') {
        await click('browse-categories');
        await click('department-walls');
        await el('section-search').fill('czarne lamele do lazienki');
        await page.getByText('1–6 z 9', { exact: true }).first().waitFor();
        await click('local-next');
        await see('panel-plan-' + brico, 'category');
        await click('priced-only');
        await el('panel-plan-' + brico).waitFor({ state: 'detached' });
        await page.getByText('1–6 z 7', { exact: true }).first().waitFor({ timeout: 5000 });
        await click('priced-only');
        await el('section-search').fill('5905952304563');
      } else {
        await input.fill('Brico czarne lamele do łazienki');
      }
      await see('panel-plan-' + brico, 'store');
      assert.match(await see('shop-card-' + brico, 'unpriced'), /Brak ceny/);
      await click('panel-plan-' + brico);
      await click('measure-side-east');
      assert.match(await see('measure-result', 'no-price'), /19 szt.*Brak ceny/);
      const quoteBox = await el('panel-quote').boundingBox();
      const summary = await el('measure-result').boundingBox();
      assert.ok(quoteBox.y + quoteBox.height < summary.y, 'Pole ceny zasłonięte przez podsumowanie');
      await el('panel-quote').fill('0');
      await see('panel-quote', 'zero');
      await disabled();
      await el('panel-quote').fill('72,50');
      await click('measure-dry');
      await disabled(false);
      assert.match(await see('measure-result', 'own'), /19 szt.*1377,50/);
      await click('measure-apply');
      assert.match(await see('selected-surface-quantity', 'own-saved'), /19 szt.*1377,50/);
      await page.waitForTimeout(1000);
      await page.reload();
      await tap('Materiały');
      await tap('Ściany');
      await tap('Wschód');
      assert.match(await see('selected-surface-quantity', 'own-reloaded'), /19 szt.*1377,50/);
      if (process.env.QA_PANEL_PAIR === '1') {
        assert.match(await see('other-pack', 'alternative'), /Ten sam EAN.*Castorama.*19 szt.*1519,62/);
        await click('other-pack');
        assert.match(await see('pack-details', 'comparison'), /1 panel.*5905952304563/);
        assert.match(await see('pack-difference', 'difference'), /142,12.*więcej/);
        await click('use-other-pack');
        await see('panel-check', 'confirm-store');
        await click('panel-cancel');
        assert.match(await see('selected-surface-quantity', 'cancel-store'), /1377,50/);
        await click('use-other-pack');
        await click('panel-confirm');
        assert.match(await see('selected-surface-quantity', 'other-store'), /19 szt.*1519,62/);
        await page.keyboard.press('Control+z');
        assert.match(await see('selected-surface-quantity', 'first-store'), /19 szt.*1377,50/);
      }
      await tap('Produkty');
      await input.fill('5905952304563');
      assert.match(await see('room-price-' + brico, 'project-rate'), /W projekcie.*72,50/);
      assert.match(await see('shop-card-' + brico, 'both-rates'), /Brak ceny.*W projekcie.*72,50/);
      await click('panel-plan-' + brico);
      assert.match(await see('measure-original', 'known-rate'), /W projekcie.*72,50/);
      assert.equal(await el('panel-quote').count(), 0);
      await click('measure-side-south');
      assert.match(await see('measure-result', 'both-walls'), /41 szt.*2972,50/);
      await click('measure-close');
      await tap('Ściany');
      await tap('Wschód');
      await input.fill('5905952290347');
      await see(
        'finish-finish:store:bricomarche:panel-lamelowy-linerio-m-line-2650-x-122-x-12-mm-white-vox',
        'by-ean'
      );
      await click(
        'finish-finish:store:bricomarche:panel-lamelowy-linerio-m-line-2650-x-122-x-12-mm-white-vox'
      );
      await see('panel-quote', 'no-price-sheet');
      await click('measure-dry');
      await click('measure-apply');
      assert.match(await see('selected-surface-quantity', 'without-price'), /19 szt.*Brak ceny/);
      return;
    }
    // Start another search before the first local lookup and remote debounce finish.
    await input.fill('czarna płytka');
    await page.waitForTimeout(80);
    await input.fill('lamele do łazienki');
    await page.waitForTimeout(80);
    await input.fill('czarne lamele do lazienki');
    await page.locator('[data-testid^="panel-plan-"]').first().waitFor({ timeout: 10000 });
    assert.equal(await page.locator('[data-testid^="panel-plan-"]').count(), 9);
    await see(
      await page.locator('[data-testid^="panel-plan-"]').first().getAttribute('data-testid'),
      'black'
    );
    await input.fill('5600275');
    await see(open, 'code');
    await click(open);
    assert.equal(await el('measure-side-all').count(), 0);
    await disabled();
    await see('measure-result', 'choose');
    await click('measure-side-north');
    assert.match(await see('measure-result', 'blocked'), /wanna/);
    await disabled();
    assert.equal(await el('measure-dry').count(), 0);
    await click('measure-side-east');
    assert.match(await see('measure-glue', 'glue'), /5 opak. · 224,95/);
    assert.match(await see('measure-result', 'east'), /19 szt.*1709,05/);
    await disabled();
    await click('measure-dry');
    await disabled(false);
    await click('measure-side-south');
    await disabled();
    assert.match(await see('measure-result', 'south'), /22 szt.*1978,90/);
    await click('measure-close');
    assert.equal(await el('edit-quantity-' + id).count(), 0);
    const saved = process.env.QA_SEARCH_SAVED === '1';
    if (saved) {
      await click('add-good-' + id);
      await see('edit-quantity-' + id, 'loose');
    }
    await click(open);
    await click('measure-side-east');
    await click('measure-dry');
    await disabled(false);
    await see('measure-dry', 'confirm');
    await click('measure-apply');
    assert.match(await see('selected-surface-quantity', 'selected'), /Wschód.*19 szt.*1709,05/);
    await page.waitForTimeout(900);
    await page.reload();
    await tap('Materiały');
    await tap('Ściany');
    await tap('Wschód');
    assert.match(await see('selected-surface-quantity', 'saved'), /Wschód.*19 szt.*1709,05/);
    await tap('Produkty');
    await input.fill('5600275');
    await click(open);
    await click('measure-side-south');
    assert.match(await see('measure-result', 'combined'), /41 szt.*3687,95/);
    assert.match(await see('measure-glue', 'combined-glue'), /10 opak. · 449,90/);
    await click('measure-dry');
    await click('measure-apply');
    assert.match(await see('selected-surface-quantity', 'second'), /41 szt.*3687,95/);
  } catch (error) {
    await shot('failed');
    console.log((await page.locator('body').innerText()).slice(-800));
    throw error;
  }
};
