// QA_LAMPS=1. Verify measured ceiling lights, evening scene, persistence and purchases.
const assert = require('node:assert/strict');
module.exports = async function lamps(page, shot) {
  const tap = (t) =>
    page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 8000 });
  const el = (id) => page.getByTestId(id);
  const click = (id) => el(id).first().click({ timeout: 9000 });
  const wait = (ms) => page.waitForTimeout(ms);
  const waitForPhoto = async () => {
    await page.waitForFunction(
      () => Array.from(document.images).some((img) =>
        img.src.includes('/237490/') && img.complete && img.naturalWidth > 0
      ),
      null,
      { timeout: 14000 }
    );
    await wait(150);
  };
  const focus = async (id, name) => {
    await el(id).first().waitFor({ timeout: 8000 });
    await el(id)
      .first()
      .evaluate((n) => n.scrollIntoView({ block: 'center' }));
    await waitForPhoto();
    await shot(name);
  };
  const scene = async () => {
    await tap('3D');
    await wait(600);
    if (await el('scene-options').isVisible()) await click('scene-options');
  };
  const body = () => page.locator('body').innerText();
  try {
    await tap('Dalej');
    await wait(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-lazienka');
    await click('designer-create-submit');
    await tap('Materiały');
    await tap('Produkty');
    await el('find-product').first().fill('237490');
    await focus('place-store:merkurymarket:237490', 'product');
    await click('place-store:merkurymarket:237490');
    await focus('light-specifications', 'specs');
    assert.match(await el('light-specifications').innerText(), /2700 lm · 4000 K · IP20/);
    assert.equal(await el('model-field-2').inputValue(), '5');
    await focus('lamp-clearance', 'height');
    assert.match(await el('lamp-clearance').innerText(), /Dolna krawędź \d+ cm nad podłogą/);
    await click('fixture-apply');
    await el('fixture-apply').waitFor({ state: 'hidden', timeout: 6500 });
    await wait(500);
    await scene();
    await tap('Wieczór');
    await wait(1400);
    await shot('on');
    const lamp = page.getByRole('switch', { name: /AMAKO/ }).first();
    assert.equal(await lamp.getAttribute('aria-checked', { timeout: 4500 }), 'true');
    await lamp.click();
    await wait(1400);
    await shot('off');
    assert.equal(await lamp.getAttribute('aria-checked'), 'false');
    await page.reload();
    await scene();
    await wait(1000);
    await shot('reopened');
    assert.equal(await lamp.getAttribute('aria-checked', { timeout: 4500 }), 'false');
    await lamp.click();
    await wait(500);
    assert.equal(await lamp.getAttribute('aria-checked'), 'true');
    if (await el('scene-options').isVisible()) await click('scene-options');
    await wait(800);
    await shot('evening');
    await tap('Materiały');
    await tap('Zakupy');
    await click('cost-group-wyposazenie');
    await page
      .getByText(/Plafon LED AMAKO/)
      .last()
      .evaluate((n) => n.scrollIntoView({ block: 'center' }), undefined, { timeout: 6000 });
    await waitForPhoto();
    await shot('order');
    assert.match(await body(), /139,99 zł/);
  } catch (error) {
    await shot('failed');
    console.log((await body()).slice(0, 1250));
    throw error;
  }
};
