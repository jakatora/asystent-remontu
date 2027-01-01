// QA_ITEM_GESTURE=1. Verify actual plan coordinates, not screen pixels:
// the canvas resizes when controls and clearance notices open and close.
const assert = require('node:assert/strict');
module.exports = async function itemGesture(page, shot) {
  const tap = (name) =>
    page.getByText(name, { exact: true }).filter({ visible: true }).first().click({ timeout: 8000 });
  const click = (id) => page.getByTestId(id).first().click({ timeout: 8000 });
  const plan = page.getByTestId('floor-plan-canvas').first();
  const sofa = plan.locator('text').filter({ hasText: /^Sofa/i }).first();
  const center = async () => {
    await sofa.waitFor({ timeout: 8000 });
    const p = await sofa.boundingBox();
    return { x: p.x + p.width / 2, y: p.y + p.height / 2 };
  };
  const pose = async () => {
    const p = await center();
    const box = await plan.locator('svg > rect').first().boundingBox();
    return [((p.x - box.x) / box.width) * 5.2, ((p.y - box.y) / box.height) * 4].map(
      (n) => Math.round(n * 10) / 10
    );
  };
  const mobile = page.viewportSize().width <= 480;
  async function drag(from, dx, dy) {
    if (!mobile) {
      await page.mouse.move(from.x, from.y);
      await page.mouse.down();
      await page.mouse.move(from.x + dx, from.y + dy, { steps: 10 });
      await page.mouse.up();
      return;
    }
    // Only the isolated Chromium test page receives these touch events.
    const input = await page.context().newCDPSession(page);
    try {
      await input.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [from] });
      for (let i = 1; i <= 10; i++)
        await input.send('Input.dispatchTouchEvent', {
          type: 'touchMove',
          touchPoints: [{ x: from.x + (dx * i) / 10, y: from.y + (dy * i) / 10 }],
        });
      await input.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } finally {
      await input.detach();
    }
  }
  try {
    await tap('Dalej');
    await page.waitForTimeout(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-salon');
    await click('designer-create-submit');
    await tap('2D');
    await shot('initial');
    const p = await center();
    if (mobile) await page.touchscreen.tap(p.x, p.y);
    else await page.mouse.click(p.x, p.y);
    await shot('selected');
    const before = await pose();
    const box = await plan.locator('svg > rect').first().boundingBox();
    await drag(await center(), (box.width * 0.8) / 5.2, (box.height * 0.6) / 4);
    await shot('moved');
    const after = await pose();
    assert.equal(await page.evaluate(() => window.getSelection()?.toString()), '');
    assert(
      Math.abs(after[0] - before[0] - 0.8) < 0.11 && Math.abs(after[1] - before[1] - 0.6) < 0.11,
      JSON.stringify({ before, after })
    );
    if (mobile) await page.getByLabel('Cofnij', { exact: true }).first().tap({ timeout: 4000 });
    else await page.keyboard.press('Control+z');
    await shot('undo');
    assert.deepEqual(await pose(), before);
    if (mobile) await page.getByLabel('Ponów', { exact: true }).first().tap({ timeout: 4000 });
    else await page.keyboard.press('Control+Shift+z');
    await shot('redo');
    assert.deepEqual(await pose(), after);
    await page.waitForTimeout(500);
    await page.reload();
    await tap('2D');
    await shot('saved');
    assert.deepEqual(await pose(), after);
    assert(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth + 1));
  } catch (e) {
    await shot('failed');
    throw e;
  }
};
