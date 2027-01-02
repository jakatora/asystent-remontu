// QA_TRIMS=1. Use only a disposable local browser project.
const assert = require('node:assert/strict');
module.exports = async function checkTrims(page, shot) {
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
  try {
    if (!process.env.QA_TRIMS_ONLINE) await page.route('**/designer/products**', (r) => r.abort());
    await tap('Dalej');
    await page.waitForTimeout(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-lazienka');
    const tall = process.env.QA_TRIMS_TALL === '1';
    if (tall) {
      await page.locator('input[value="2.6"]').last().fill('2,70');
      await page.locator('input[value="2.2"]').first().fill('3,10');
    }
    await click('designer-create-submit');
    await tap('Materiały');
    await tap('Produkty');
    await input.fill('lewa listwa do lameli mocca');
    const left = 'store:merkurymarket:106062';
    await see('shop-card-' + left, 'search');
    await input.fill('5600284');
    assert.match(await see('shop-card-' + left, 'article'), /39,95.*265 cm.*28 × 12 mm/);
    await input.fill('5600275');
    await click(open);
    await click('measure-side-east');
    await click('measure-dry');
    await click('measure-apply');
    await see('trim-toggle', 'selected');
    await click('trim-toggle');
    if (tall) {
      assert.match(await see('trim-too-high', 'height'), /270 cm/);
      assert.equal(await el('trim-edge-left').count(), 0);
      assert.equal(await el('trim-edge-right').count(), 0);
      assert.match(await see('trim-measure', 'length'), /270 cm.*310 cm/);
      assert.match(await see('trim-line-rail', 'one-edge'), /2 szt.*34,95.*69,90/);
      await click('trim-edge-bottom');
      assert.match(await see('trim-line-rail', 'two-edges'), /4 szt.*34,95.*139,80/);
      return;
    }
    assert.match(await see('trim-measure', 'edges'), /260 cm.*220 cm.*63 mm/);
    assert.match(await see('trim-saving', 'shops'), /Castorama.*4,94/);
    assert.match(await see('trim-summary', 'initial'), /1709,05.*74,96.*1784,01/);
    await click('trim-edge-left');
    await see('trim-shop-bricomarche', 'missing');
    await click('trim-shop-bricomarche');
    assert.match(await see('trim-line-right', 'brico'), /5905952270523.*Brak ceny/);
    await click('trim-edge-right');
    await see('trim-empty', 'empty');
    await click('trim-edge-top');
    await click('trim-edge-bottom');
    assert.match(await see('trim-line-rail', 'rails'), /2 szt.*34,95.*69,90/);
    await click('trim-edge-left');
    await click('trim-edge-right');
    await click('trim-edge-top');
    await click('trim-edge-bottom');
    await click('trim-ship');
    await el('trim-zip').fill('00002');
    assert.match(await see('trim-summary', 'national'), /79,90.*249,00.*2037,95/);
    assert.match(await see('trim-incomplete', 'full'), /1 z 2/);
    await click('trim-shop-castorama');
    const split = await see('trim-summary', 'other');
    assert.doesNotMatch(split, /2037,95/);
    assert.match(split, /Dostawa listew · do potwierdzenia.*Dostawa paneli · 249,00.*Bez dostawy · 1784,01/);
    await click('trim-shop-merkurymarket');
    await el('trim-zip').fill('30001');
    assert.match(await see('trim-summary', 'local'), /45,00.*1833,95/);
    await click('trim-add-left');
    await see('trim-count-left', 'added');
    await click('trim-add-right');
    await see('trim-count-right', 'pair');
    assert.equal(await el('trim-add-right').count(), 0);
    await click('trim-shop-castorama');
    assert.equal(await el('trim-add-left').count(), 0);
    await page.waitForTimeout(850);
    await page.reload();
    await tap('Materiały');
    await tap('Ściany');
    await tap('Wschód');
    await click('trim-toggle');
    assert.match(await see('trim-count-left', 'restored'), /1 szt/);
    await tap('Produkty');
    await input.fill('5600284');
    await click('edit-quantity-' + left);
    assert.equal(await el('quantity-' + left).inputValue(), '1');
    await input.fill('5600275');
    await click(open);
    await click('measure-side-south');
    if (await el('measure-dry').count()) await click('measure-dry');
    await click('measure-apply');
    if (!(await el('trim-details').count())) await click('trim-toggle');
    await see('trim-run-1', 'runs');
    assert.match(await see('trim-line-left', 'multiple'), /2 szt.*Dodaj 1 szt/);
    await click('trim-run-1');
    await see('trim-run-0', 'one-run');
    assert.equal(await el('trim-add-left').count(), 0);
    await click('trim-run-0');
    await see('trim-empty', 'no-run');
  } catch (error) {
    await shot('failed');
    console.log((await page.locator('body').innerText()).slice(-800));
    throw error;
  }
};
