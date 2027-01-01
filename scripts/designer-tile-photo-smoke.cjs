// QA_TILE_PHOTO=1. Real store images, layout, cancel, save, reopen, wall and unavailable photo.
const assert = require('node:assert/strict');

module.exports = async function run(page, shot) {
  const tap = (t) =>
    page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 8000 });
  const el = (id) => page.getByTestId(id).first();
  const click = (id) => el(id).click({ timeout: 8000 });
  const wait = (ms) => page.waitForTimeout(ms);
  async function check(name, id) {
    if (id)
      await el(id).evaluate((node) => node.scrollIntoView({ block: 'center' }), undefined, { timeout: 8500 });
    await wait(550);
    assert(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth + 1), 'width overflow');
    await shot(name);
  }
  try {
    const cors = [];
    page.on('console', (m) => {
      if (/blocked by CORS/i.test(m.text()) && /bricomarche|castorama|merkurymarket|adeo/.test(m.text()))
        cors.push(m.text());
    });
    await tap('Dalej');
    await wait(300);
    await tap('Pomiń');
    await click('designer-banner');
    await click('start-lazienka');
    await click('designer-create-submit');
    const find = async (name) => {
      await el('find-product').fill(name);
      await wait(400);
    };
    const open = async (id) => {
      await click('try-photo-' + id);
      await el('pattern-photo').waitFor({ timeout: 20000 });
      await wait(400);
    };
    if (process.env.QA_TILE_GALLERY === '1') {
      await tap('Materiały');
      for (const id of ['91904459', '91664440', '92231872', '91038550', '95264265']) {
        await find(id);
        await open('tile:store:leroymerlin:' + id);
        await check('tile-' + id, 'pattern-drawing');
        if (id === '91904459') {
          await click('pattern-save');
          await wait(1500);
          await check('cement-3d');
          await tap('Materiały');
        } else await click('pattern-close');
      }
      await tap('Ściany');
      for (const id of [
        '3663602994237',
        '5902610514098',
        '75304648',
        '95072334',
        '75681937',
        '17376240',
        '95072302',
        '72318669',
        '94537459',
      ]) {
        await find(id);
        await open(
          id === '3663602994237'
            ? 'genovia-mosaic'
            : 'tile:store:' + (id.length === 13 ? 'castorama' : 'leroymerlin') + ':' + id
        );
        if (id === '3663602994237') assert.match(await el('pattern-summary').innerText(), /szt\./);
        await check('tile-' + id, 'pattern-drawing');
        await click('pattern-close');
      }
      assert.deepEqual(cors, []);
      return;
    }
    const brico = 'tile:store:bricomarche:gres-szkliwiony-kazan-gold-black-60-x-120-cm-grit-granula-egen';
    await tap('Materiały');
    await find('czarna płytka');
    await check('results', 'try-photo-solace-black-60');
    await open('solace-black-60');
    await check('merkury');
    await click('pattern-close');
    await find('Kazan Gold Black');
    await open(brico);
    await check('kazan');
    const amount = await el('pattern-summary').innerText();
    await click('pattern-more');
    await click('pattern-turn');
    await click('pattern-dir-wpoprzek');
    await click('pattern-shift-1/3');
    await click('pattern-center');
    await click('pattern-mm-5');
    await click('pattern-grout-light');
    await check('grout', 'pattern-mm-5');
    await check('changed', 'pattern-drawing');
    assert.equal(await el('pattern-summary').innerText(), amount);
    await Promise.all([
      page.waitForResponse(
        (r) =>
          r.request().resourceType() === 'fetch' &&
          r.url().includes('api.bricomarche.pl/api/images/') &&
          r.ok(),
        { timeout: 16000 }
      ),
      click('pattern-save'),
    ]);
    await wait(1700);
    await check('room');
    await page.reload();
    await tap('Materiały');
    await find('Kazan Gold Black');
    await open(brico);
    await check('saved');
    const active = await el('pattern-save').evaluate((n) => getComputedStyle(n).backgroundColor);
    for (const id of [
      'pattern-dir-wpoprzek',
      'pattern-shift-1/3',
      'pattern-mm-5',
      'pattern-photo',
      'pattern-center',
    ])
      assert.equal(await el(id).evaluate((node) => getComputedStyle(node).backgroundColor), active, id);
    assert.equal(await el('pattern-grout-light').evaluate((n) => getComputedStyle(n).borderTopColor), active);
    assert.match(await el('pattern-sheet').innerText(), /108%/);
    await click('pattern-close');
    await tap('Ściany');
    await find('5901750727344');
    await open('tile:store:castorama:5901750727344');
    await check('wall', 'pattern-drawing');
    await click('pattern-save');
    await wait(1500);
    await check('walls');
    await tap('Materiały');
    await tap('Podłoga');
    await find('82800797');
    await open('leroy-toronto-60');
    await click('pattern-drawing-mode');
    await check('plan', 'pattern-drawing');
    await click('pattern-close');
    await page.route('**/media2.castorama.pl/**', (r) => r.abort());
    await find('5907180101051');
    await click('try-photo-galactic-black-60');
    await check('unavailable', 'pattern-missing');
    await page.unroute('**/media2.castorama.pl/**');
    const beforeRetry = await el('pattern-summary').innerText();
    await click('pattern-retry');
    await el('pattern-photo').waitFor({ timeout: 15000 });
    assert.equal(await el('pattern-summary').innerText(), beforeRetry);
    await check('recovered', 'pattern-drawing');
    await click('pattern-close');
    assert.deepEqual(cors, []);
  } catch (e) {
    await shot('failed');
    console.log((await page.locator('body').innerText()).slice(-900));
    throw e;
  }
};
