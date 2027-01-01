// QA_DINING=l-kitchen or QA_DINING=functional-bath. Use an isolated browser context.
const assert = require('node:assert/strict');
module.exports = async function arrangement(page, shot, id) {
  const tap = (t) =>
    page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 8000 });
  const title = id === 'l-kitchen' ? 'Kuchnia w kształcie L' : 'Funkcjonalna łazienka';
  const check = async (label) => {
    await shot(label);
    assert.equal(await page.getByTestId('locate-problem').count(), 0);
    assert((await page.locator('body').innerText()).includes(title));
    assert(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth + 1));
  };
  try {
    await tap('Dalej');
    await page.waitForTimeout(300);
    await tap('Pomiń');
    await page.getByTestId('designer-banner').click({ timeout: 8000 });
    await page.getByTestId('template-' + id).click({ timeout: 8000 });
    await tap('2D');
    await check('plan');
    await tap('3D');
    await page.waitForTimeout(900);
    await check('model');
    await page.reload();
    await tap('2D');
    await check('saved');
  } catch (e) {
    await shot('failed');
    console.log((await page.locator('body').innerText()).slice(0, 480));
    throw e;
  }
};
