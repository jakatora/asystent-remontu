// QA_STARTER=pokoj-l. Verify the actual new-room flow and both previews.
const assert = require('node:assert/strict');
module.exports = async function starter(page, shot, example) {
  const [room, shape] = example.split('-');
  const tap = (t) =>
    page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 8000 });
  const click = (id) => page.getByTestId(id).first().click({ timeout: 8000 });
  const inspect = async (name) => {
    await shot(name);
    const body = await page.locator('body').innerText();
    assert.doesNotMatch(body, /Pokaż na planie|brakuje miejsca|zbyt małe przejście|NaN|undefined/i);
    assert.ok(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth + 1));
  };
  try {
    await tap('Dalej');
    await page.waitForTimeout(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-' + room);
    if (shape !== 'rect') await tap(shape === 'l' ? 'Litera L' : 'Wnęka');
    await click('designer-create-submit');
    await page.getByText('Zakupy', { exact: true }).first().waitFor({ timeout: 11000 });
    await page.waitForTimeout(900);
    await inspect('room');
    await tap('2D');
    await inspect('plan');
    const captions = await page.locator('svg text').allTextContents();
    assert.ok(!captions.some((label) => /^(Krze|Rośl|Umyw|Rega|Szaf|Biur).*…/.test(label)), captions.join(', '));
    await page.waitForTimeout(700);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.getByText('Zakupy', { exact: true }).first().waitFor({ timeout: 30000 });
    await inspect('reopened');
  } catch (e) {
    console.log((await page.locator('body').innerText()).slice(0, 800));
    await shot('failed');
    throw e;
  }
};
