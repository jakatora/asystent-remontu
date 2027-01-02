// QA_SAMPLES=1 uses a disposable browser context.
const assert = require('node:assert/strict');
module.exports = async function samples(page, shot) {
  const el = (id) => page.getByTestId(id);
  const tap = (t) =>
    page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 8000 });
  const click = (id) => el(id).click({ timeout: 7500 });
  const wait = async (id) => {
    await el(id).waitFor({ state: 'visible', timeout: 8500 });
    await page.waitForTimeout(360);
  };
  const input = el('find-product');
  const modal = el('compare-dialog');
  const choose = async (id) => {
    await click('compare-' + id);
    await wait('compare-dialog');
  };
  const first = 'solace-black-60';
  const second = 'tile:store:castorama:5063022581426';
  try {
    await tap('Dalej');
    await page.waitForTimeout(300);
    await tap('Pomiń');
    await click('designer-banner');
    if (process.env.QA_GYPSUM === '1') {
      await click('start-pokoj');
      await click('designer-create-submit');
      await tap('Materiały');
      await tap('Ściany');
      await tap('Północ');
      const key = 'tile:store:leroymerlin:63167394';
      async function capture(id, name) {
        const node = el(id).first();
        await node.waitFor({ timeout: 8000 });
        await node.evaluate((n) => n.scrollIntoView({ block: 'center' }));
        await page.waitForTimeout(380);
        await shot(name);
        assert.ok(await node.evaluate((n) => n.scrollWidth <= n.clientWidth + 1), name);
      }
      await input.fill('63167394');
      await capture('try-photo-' + key, 'parma');
      await click('try-photo-' + key);
      await page.waitForTimeout(1000);
      await capture('pattern-fixed-joint', 'pattern');
      assert.equal(await el('pattern-mm-2').count(), 0);
      assert.match(await el('pattern-fixed-joint').innerText(), /Gotowa fuga/);
      await click('pattern-close');
      await choose(key);
      await capture('sample-gypsum', 'sample-gypsum');
      assert.match(await el('sample-gypsum').first().innerText(), /484,54\s+zł/);
      await click('sample-gypsum-toggle');
      await capture('sample-gypsum-details', 'details');
      await click('sample-gypsum-toggle');
      await click('compare-apply');
      await capture('selected-surface-quantity', 'selected');
      assert.match(await el('selected-surface-quantity').innerText(), /19 opak/);
      assert.match(await el('open-cut-plan').innerText(), /Gotowa fuga/);
      await click('open-cut-plan');
      await capture('cut-fixed-joint', 'cut');
      assert.equal(await el('cut-joint').count(), 0);
      assert.equal(await el('cut-grout-product').count(), 0);
      await click('cut-close');
      await tap('Zakupy');
      await click('cost-group-sciany');
      await capture('cost-line-wall-' + key, 'north');
      return;
    }
    if (process.env.QA_SLATS === '1') {
      await click('start-pokoj');
      await click('designer-create-submit');
      await tap('Materiały');
      await tap('Ściany');
      await tap('Północ');
      const vox = process.env.QA_VOX === '1';
      const code = vox ? '91044206' : '98733932';
      const key = 'finish:store:leroymerlin:' + code;
      const other = 'finish:store:castorama:5906295190073';
      const capture = async (id, name) => {
        const node = el(id).first();
        await node.waitFor({ timeout: 8000 });
        await node.evaluate((n) => n.scrollIntoView({ block: 'center' }));
        if (vox && name === 'slat-card') await page.waitForTimeout(1000);
        await shot(name);
        assert.ok(await node.evaluate((n) => n.scrollWidth <= n.clientWidth + 1), name);
      };
      await input.fill(code);
      await capture('slats-' + key, 'slat-card');
      assert.match(await el('slats-' + key).innerText(), vox ? /Pasy pionowe · 32/ : /Pasy pionowe · 13/);
      await choose(key);
      await capture('compare-budget', 'one-sample');
      if (vox) {
        await capture('sample-glue', 'sample-glue');
        assert.match(await el('sample-glue').first().innerText(), /8 opak\. · 359,92\s+zł/);
      } else {
        await capture('sample-mount', 'sample-mount');
        assert.match(await el('sample-mount').first().innerText(), /do wyceny w zł\/m²/);
      }
      await click('compare-more');
      await input.fill('5906295190073');
      await capture('slats-' + other, 'cut-card');
      await choose(other);
      await capture('compare-budget', 'joint-sample');
      assert.match(await modal.innerText(), /łączenie na wysokości/);
      await click('sample-0');
      await click('compare-apply');
      await capture('selected-surface-quantity', 'selected');
      assert.match(await el('selected-surface-quantity').innerText(), vox ? /33 szt/ : /13 szt/);
      await tap('Zakupy');
      await click('cost-group-sciany');
      await capture('cost-line-wall-' + key, 'north');
      return;
    }
    await click('start-lazienka');
    await click('designer-create-submit');
    await tap('Materiały');
    await input.fill('czarna płytka');
    await el('compare-' + first).scrollIntoViewIfNeeded({ timeout: 8000 });
    await shot('search');
    await choose(first);
    await shot('sample');
    await click('compare-before');
    assert.equal(await el('compare-apply').isDisabled(), true);
    await shot('before');
    await click('compare-before');
    await click('compare-more');
    await input.fill('5063022581426');
    await choose(second);
    assert.match(await modal.innerText(), /Najniższy koszt/);
    await shot('compared');
    await click('compare-angle');
    await page.waitForTimeout(500);
    await shot('top');
    await click('compare-angle');
    await el('compare-budget').scrollIntoViewIfNeeded();
    await shot('budget');
    await click('compare-more');
    await input.fill('5901750709920');
    await choose('brico-toronto-60');
    await wait('compare-incomplete');
    assert.doesNotMatch(await modal.innerText(), /Najniższy koszt/);
    await shot('unpriced');
    await click('compare-close');
    await input.fill('82800797');
    await click('compare-leroy-toronto-60');
    await wait('swap-sample-2');
    await shot('replace');
    await click('swap-sample-2');
    await wait('sample-2');
    assert.match(await el('sample-2').innerText(), /Leroy Merlin/);
    await shot('swapped');
    await click('compare-close');
    await tap('Ściany');
    assert.equal(await el('open-samples').count(), 0);
    await input.fill('151995');
    await choose(first);
    await click('compare-angle');
    await wait('compare-elevation');
    await click('compare-wall-south');
    await shot('south');
    await click('compare-wall-north');
    await shot('north');
    await click('compare-close');
    await tap('Podłoga');
    await page.reload();
    await tap('Materiały');
    await click('open-samples');
    await wait('sample-2');
    await shot('reopened');
    assert.match(await el('sample-2').innerText(), /Leroy Merlin/);
    await click('sample-2');
    await click('sample-remove');
    await click('sample-1');
    await wait('compare-budget');
    assert.match(await modal.innerText(), /Rava/i);
    await shot('restored');
    await click('compare-apply');
    await modal.waitFor({ state: 'hidden', timeout: 5000 });
    await tap('Zakupy');
    await click('cost-group-podloga');
    await page.getByText(/Rava/i).first().waitFor({ timeout: 5000 });
    await shot('chosen');
    const basket = await page.locator('body').innerText();
    assert.doesNotMatch(basket, /Toronto|Solace Black/i);
  } catch (e) {
    await shot('failed');
    console.log((await page.locator('body').innerText()).slice(-920));
    throw e;
  }
};
