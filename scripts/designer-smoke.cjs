// Run against an isolated, empty browser context. Pass local preview URL, screenshot directory, width, height.
// Install Playwright in the QA workspace and use NODE_PATH if it isn't installed here.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

async function scenario(page, shot, destination) {
  const tap = async (t) =>
    page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 8000 });
  await tap('Dalej');
  await page.waitForTimeout(300);
  await tap('Pomiń');
  await page.getByTestId('designer-banner').click({ timeout: 12000 });
  await shot('list');
  await page.getByTestId('start-lazienka').click();
  await shot('new');
  await page.getByTestId('designer-create-submit').click();
  await page.waitForTimeout(1500);
  await shot('designer');
  if (page.viewportSize().width < 760) {
    await page.getByTestId('scene-options').click();
    await tap('Wieczór');
    await tap('Róg');
    await shot('lighting');
    await tap('Studio');
    await tap('Izo');
    await page.getByTestId('scene-options').click();
    await tap('Materiały');
    await tap('Oba');
    assert.equal(await page.getByTestId('find-product').count(), 0);
    await shot('split');
  }
  await tap('Pokój');
  const size = page.getByTestId('room-size-0');
  await size.fill('0');
  await shot('bad');
  await size.fill('3,20');
  await tap('Zastosuj zmiany');
  await shot('edit');
  await tap('Materiały');
  await shot('surface');
  await tap('Filtry');
  await shot('filters');
  await tap('Filtry');

  const input = page.getByTestId('find-product');
  await input.fill('czarna płytka');
  await page.waitForTimeout(1400);
  await shot('black');
  assert(await page.getByTestId('finish-brico-toronto-60').count());
  assert(await page.getByTestId('finish-leroy-toronto-60').count());
  await tap('Najniższy koszt');
  await page.locator('[data-testid^="finish-"]').first().scrollIntoViewIfNeeded();
  await shot('cheapest');
  await tap('Domyślnie');
  await page.getByTestId('finish-solace-black-60').click({ timeout: 5000 });
  await shot('floor');
  if (process.env.QA_CHECK_TOOL_PRICE === '1') {
    await page.getByTestId('update-tile').click();
    const currentPrice = page.getByText(/bez zmian|drożej o|taniej o/).first();
    await currentPrice.waitFor({ timeout: 19000 });
    await currentPrice.scrollIntoViewIfNeeded();
    await shot('checked-tile');
  }
  await tap('Ściany');
  await tap('Północ');
  await page.getByTestId('finish-solace-black-60').click();
  await shot('wall');
  assert.match(await page.locator('body').innerText(), /13,68 m² · 11 opak/);
  await tap('Produkty');
  await tap('Narzędzia');
  await input.fill('pędzelek');
  await page.waitForTimeout(650);
  await shot('tools');
  if (process.env.QA_CHECK_TOOL_PRICE === '1') {
    await tap('Sprawdź cenę');
    await page
      .getByText(/^Sewera ·/)
      .first()
      .waitFor({ timeout: 24000 });
    await shot('offer');
  }
  await tap('Do zakupów');
  await tap('Zakupy');
  await shot('cost');
  await page.waitForTimeout(1100);
  await page.reload();
  await page.waitForTimeout(3000);
  await shot('reload');
  await tap('Zakupy');
  await page
    .getByText(/Kraus A50/)
    .first()
    .waitFor({ timeout: 3200 });
  await page
    .getByText(/Kraus A50/)
    .first()
    .click();
  await shot('toolrestored');
  const p = page.locator('[data-testid^="price-tool:"]').first();
  await p.fill('13,50');
  await p.blur();
  await page.waitForTimeout(600);
  if (!(await page.locator('body').innerText()).includes('13,50 zł')) throw Error('tool price was not applied');
  await shot('toolprice');
  const pop = page.waitForEvent('popup', { timeout: 7500 });
  await tap('Eksportuj kosztorys');
  const pdf = await pop;
  await pdf.waitForTimeout(850);
  await pdf.screenshot({ path: path.join(destination, 'print.png') });
  await pdf.close();
  await tap('Materiały');
  await input.fill(
    'https://www.leroymerlin.pl/produkty/gres-szkliwiony-marie-show-black-mat-59-8x119-8-gat-i-cersanit-78158486.html'
  );
  await page.getByTestId('finish-tile:store:leroymerlin:78158486').scrollIntoViewIfNeeded({ timeout: 8000 });
  await page.getByText(/Na planie 59,8×119,8 cm z nazwy/).first().waitFor({ timeout: 5000 });
  await shot('carton');
  await tap('Użyj na podłodze');
  await page.getByTestId('selected-surface-quantity').filter({ hasText: /Podłoga · 7,04 m² · 6 opak.*1037,34\s+zł/ }).waitFor({ timeout: 5000 });
  await shot('cartonCost');
  await input.fill('https://www.leroymerlin.pl/produkty/gres-szkliwiony-hiszpanski-emigres-black-golden-lappato-59-6x119-5-gat-i-65964341.html');
  await page.getByText('Sklep podaje zastosowanie na ścianie.').first().waitFor({ timeout: 5000 });
  assert.equal(await page.getByText('Ustaw wymiary', { exact:true }).count(),0);
  await shot('wallOnly');
  await input.fill('https://www.leroymerlin.pl/produkty/gres-szkliwiony-hiszpanski-realonda-leeds-black-mat-33x33-gat-i-90050028.html');
  const setTile = page.getByText('Ustaw wymiary', { exact: true }).first();
  await setTile.click({ timeout: 6000 });
  await shot('extra');
  for (const [i, v] of ['33', '33', '1'].entries()) assert.equal(await page.getByTestId('tile-value-' + i).inputValue(), v);
  assert.equal(await page.getByTestId('measure-price').inputValue(), '139,9');
  await tap('Zastosuj na podłodze');
  await shot('used');
  await tap('Meble');
  await shot('furniture');
  await page.getByTestId('find-furniture').fill('prysznic');
  await page.getByTestId('catalog-shower').click();
  await shot('shower');
  await tap('Wybierz model');
  await page.getByTestId('find-model').waitFor({ timeout: 5000 });
  await shot('models');
  await page.getByTestId('find-model').fill('Madera');
  await page
    .getByTestId(
      'model-kabina-natryskowa-madera-str-80-polokragla-80-x-80-x-206-cm-z-brodzikiem-16-cm-profil-chrom-kerra'
    )
    .click();
  assert.equal(await page.getByTestId('model-field-2').inputValue(), '206');
  assert.equal(await page.getByTestId('model-field-3').inputValue(), '');
  await shot('without-price');
  await tap('Wróć do modeli');
  await page.getByTestId('find-model').fill('Ferra');
  await page.getByTestId('model-45971163').click();
  assert.equal(await page.getByTestId('model-field-3').inputValue(), '1899');
  await shot('ferra');
  await tap('Wróć do modeli');
  await page.getByTestId('find-model').fill('Beloya 80');
  await page.getByTestId('model-3663602317128').click();
  await shot('selection');
  for (const [i, v] of ['80', '80', '195', '798'].entries()) {
    assert.equal(await page.getByTestId('model-field-' + i).inputValue(), v);
  }
  await page.getByTestId('model-field-2').fill('350');
  await page.getByTestId('fixture-apply').click();
  await page.getByText('Model jest wyższy od pomieszczenia.').first().waitFor({ timeout: 3000 });
  await shot('too-tall');
  await page.getByTestId('model-field-2').fill('195');
  await page.getByTestId('fixture-apply').click();
  await page.getByText('Zmień model', { exact: true }).first().waitFor({ timeout: 3500 });
  await shot('bound');
  if (page.viewportSize().width < 760) {
    await tap('Gotowe');
    await tap('Oba');
  }
  await tap('Materiały');
  await page.route('**/designer/products**', (r) => r.abort());
  await input.fill('gres Kazan');
  await tap('Bricomarché');
  await page
    .getByText(/Katalog online niedostępny/)
    .first()
    .waitFor({ timeout: 8000 });
  await page
    .getByText(/Kazan Gold Black/i)
    .first()
    .scrollIntoViewIfNeeded({ timeout: 6000 });
  await shot('offline');
  const requests = [];
  page.on('request', (r) => {
    if (r.url().includes('/designer/products')) requests.push(r.url());
  });
  await input.fill('https://www.castorama.pl.other.pl/przyklad');
  await page.getByText(/Wklej bezpośredni link/).waitFor({ timeout: 5000 });
  await shot('invalidlink');
  await input.fill(
    'https://www.merkurymarket.pl/produkt/gres-solace-black-high-glossy-rekt-6060,151995.html?utm_source=qa'
  );
  await page.getByTestId('finish-solace-black-60').scrollIntoViewIfNeeded({ timeout: 4000 });
  await shot('exactlink');
  await input.fill('https://www.bricomarche.pl/gres-szkliwiony-calacata-gold-mat-60-x-60-cm');
  await tap('Użyj na podłodze');
  await page.getByText(/Podłoga · 7,04 m² · 6 opak/).waitFor({ timeout: 5000 });
  await shot('appliedlink');
  assert.deepEqual(requests, []);
  await page.waitForTimeout(1000);
  await page.reload();
  await page.getByText('Materiały', { exact: true }).first().waitFor({ timeout: 12000 });
  await tap('Materiały');
  await page
    .getByText(/Calacata Gold/)
    .first()
    .waitFor({ timeout: 5000 });
  await shot('linkrestored');
  await tap('Zakupy');
  await page.getByTestId('cost-group-wyposazenie').click();
  await page
    .getByText(/Kabina prysznicowa kwadratowa GoodHome Beloya/)
    .first()
    .scrollIntoViewIfNeeded({ timeout: 5000 });
  await page
    .getByText(/Kabina prysznicowa kwadratowa GoodHome Beloya/)
    .first()
    .click();
  await shot('modelrestored');
  assert.match(await page.locator('body').innerText(), /798,00 zł/);
  if (process.env.QA_CHECK_TOOL_PRICE === '1') {
    await page.unroute('**/designer/products**');
    await tap('Meble');
    await page.getByTestId('find-furniture').fill('prysznic');
    await page.getByTestId('catalog-shower').click();
    await tap('Wybierz model');
    await page
      .getByTestId('find-model')
      .fill('https://www.merkurymarket.pl/produkt/kabina-prysznicowa-vito-100x80x190-chrom,236759.html');
    await page.getByTestId('choose-linked-model').click();
    await page.getByTestId('model-field-3').fill('99999');
    await page.getByTestId('read-model').click();
    await page.getByTestId('accept-model').waitFor({ timeout: 18000 });
    await page.getByText(/Taniej o .+ względem wpisanej ceny/).waitFor({ timeout: 3000 });
    await page.getByTestId('model-field-3').fill('1');
    await page.getByText(/Drożej o .+ względem wpisanej ceny/).waitFor({ timeout: 3000 });
    await shot('check-model');
    await page.getByTestId('accept-model').click();
    assert.equal(await page.getByTestId('model-field-0').inputValue(), '100');
    assert.equal(await page.getByTestId('model-field-1').inputValue(), '80');
    assert.equal(await page.getByTestId('model-field-2').inputValue(), '190');
    assert(await page.getByTestId('model-field-3').inputValue());
    await shot('accepted-model');
    await page.getByTestId('fixture-apply').click();
  }
}

(async () => {
  const [url, destination, width = '390', height = '844'] = process.argv.slice(2);
  if (!destination || !['localhost', '127.0.0.1'].includes(new URL(url).hostname))
    throw Error('Provide a local URL and output directory');
  fs.mkdirSync(destination, { recursive: true });
  const browser = await chromium.launch({
    executablePath: process.env.QA_BROWSER || undefined,
    headless: true,
    args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: Number(width), height: Number(height) },
      hasTouch: process.env.QA_ITEM_GESTURE === '1' && Number(width) <= 480,
      locale: 'pl-PL',
    });
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    const shot = async (label) => {
      await page.waitForTimeout(600);
      await page.screenshot({ path: path.join(destination, label + '.png') });
    };
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 100000 });
    await page.getByText('Dalej', { exact: true }).first().waitFor({ timeout: 80000 });
    if (process.env.QA_ESTIMATE) await require('./designer-estimate-smoke.cjs')(page, shot, process.env.QA_ESTIMATE);
    else if (process.env.QA_STARTER) await require('./designer-starter-smoke.cjs')(page, shot, process.env.QA_STARTER);
    else if (process.env.QA_EAN_DELIVERY === '1') await require('./designer-ean-delivery-smoke.cjs')(page, shot);
    else if (process.env.QA_EAN_ROOMS === '1') await require('./designer-ean-rooms-smoke.cjs')(page, shot);
    else if (process.env.QA_BASKET_GOODS === '1') await require('./designer-basket-goods-smoke.cjs')(page, shot);
    else if (process.env.QA_BASKET_LIMIT === '1') await require('./designer-basket-limit-smoke.cjs')(page, shot);
    else if (process.env.QA_WHITE_KIT === '1') await require('./designer-white-kit-smoke.cjs')(page, shot);
    else if (process.env.QA_PAINT_KIT === '1') await require('./designer-paint-kit-smoke.cjs')(page, shot);
    else if (process.env.QA_FREIGHT_CHANGE === '1') await require('./designer-freight-change-smoke.cjs')(page, shot);
    else if (process.env.QA_BASKET === '1') await require('./designer-basket-smoke.cjs')(page, shot);
    else if (process.env.QA_PACK_LABELS === '1') await require('./designer-pack-labels-smoke.cjs')(page, shot);
    else if (process.env.QA_PURCHASE_REPORT === '1') await require('./designer-purchase-report-smoke.cjs')(page, shot);
    else if(process.env.QA_WITHDRAWN==='1') await require('./designer-withdrawn-smoke.cjs')(page,shot);
    else if(process.env.QA_DINING) await require('./designer-arrangement-smoke.cjs')(page,shot,process.env.QA_DINING);
    else if(process.env.QA_ITEM_GESTURE==='1') await require('./designer-item-gesture-smoke.cjs')(page,shot);
    else if(process.env.QA_TILE_OFFERS==='1') await require('./designer-tile-offers-smoke.cjs')(page,shot);
    else if(process.env.QA_HEAT==='1') await require('./designer-radiator-smoke.cjs')(page,shot);
    else if(process.env.QA_BEDROOM==='1') await require('./designer-bedroom-smoke.cjs')(page, shot);
    else if(process.env.QA_FRIDGE==='1') await require('./designer-fridge-smoke.cjs')(page,shot);
    else if(process.env.QA_STOVE==='1') await require('./designer-stove-smoke.cjs')(page,shot);
    else if(process.env.QA_APPLIANCE==='1') await require('./designer-appliance-smoke.cjs')(page,shot);
    else if(process.env.QA_WASHER==='1') await require('./designer-washer-smoke.cjs')(page,shot);
    else if(process.env.QA_MODEL_DELIVERY==='1') await require('./designer-fixture-delivery-smoke.cjs')(page,shot);
    else if(process.env.QA_CEILING==='1') await require('./designer-ceiling-smoke.cjs')(page, shot);
    else if(process.env.QA_TILE_PHOTO==='1') await require('./designer-tile-photo-smoke.cjs')(page, shot);
    else if(process.env.QA_MURAL==='1') await require('./designer-mural-smoke.cjs')(page, shot);
    else if (process.env.QA_RUG === '1') await require('./designer-rug-smoke.cjs')(page, shot);
    else if (process.env.QA_MIXER === '1') await require('./designer-mixer-smoke.cjs')(page, shot);
    else if (process.env.QA_MK_BATH === '1') await require('./designer-mk-bath-smoke.cjs')(page, shot);
    else if (process.env.QA_TRAY === '1') await require('./designer-tray-smoke.cjs')(page, shot);
    else if (process.env.QA_TILE_SAVINGS === '1') await require('./designer-savings-smoke.cjs')(page, shot);
    else if (process.env.QA_MK_TILES === '1') await require('./designer-merkury-tiles-smoke.cjs')(page, shot);
    else if (process.env.QA_MOSAIC === '1') await require('./designer-mosaic-smoke.cjs')(page, shot);
    else if (process.env.QA_TILE_SIZE === '1') await require('./designer-tile-size-smoke.cjs')(page, shot);
    else if (process.env.QA_ELECTRIC === '1') await require('./designer-electric-smoke.cjs')(page, shot);
    else if (process.env.QA_BASIN === '1') await require('./designer-basin-smoke.cjs')(page, shot);
    else if (process.env.QA_BR_TILES === '1') await require('./designer-br-tiles-smoke.cjs')(page, shot);
    else if (process.env.QA_TAPS === '1') await require('./designer-taps-smoke.cjs')(page, shot);
    else if (process.env.QA_TRANSFER === '1') await require('./designer-transfer-smoke.cjs')(page, shot);
    else if (process.env.QA_SINK === '1') await require('./designer-sink-smoke.cjs')(page, shot);
    else if (process.env.QA_ROW === '1') await require('./designer-row-smoke.cjs')(page, shot);
    else if (process.env.QA_INSTALL === '1') await require('./designer-install-smoke.cjs')(page, shot);
    else if (process.env.QA_MOUNT === '1') await require('./designer-mount-smoke.cjs')(page, shot);
    else if (process.env.QA_LAMPS === '1') await require('./designer-lights-smoke.cjs')(page, shot);
    else if (process.env.QA_ONLINE === '1') await require('./designer-online-smoke.cjs')(page, shot);
    else if (process.env.QA_OPENINGS === '1') await require('./designer-openings-smoke.cjs')(page, shot);
    else if (process.env.QA_CUTS === '1') await require('./designer-cuts-smoke.cjs')(page, shot);
    else if (process.env.QA_TILE_PRICE) await require('./designer-tile-price-smoke.cjs')(page, shot);
    else if (process.env.QA_FINISH_DELIVERY === '1') await require('./designer-finish-delivery-smoke.cjs')(page, shot);
    else if (process.env.QA_TRIMS === '1') await require('./designer-trims-smoke.cjs')(page, shot);
    else if (process.env.QA_SEARCH_PANELS === '1') await require('./designer-search-panels-smoke.cjs')(page, shot);
    else if (process.env.QA_BATH_PANELS === '1') await require('./designer-bathroom-panels-smoke.cjs')(page, shot);
    else if (process.env.QA_SAMPLES === '1') await require('./designer-samples-smoke.cjs')(page, shot);
    else if (process.env.QA_SECTIONS === '1') await require('./designer-sections-smoke.cjs')(page, shot);
    else if (process.env.QA_FIT === '1') await require('./designer-fit-smoke.cjs')(page, shot);
    else if (process.env.QA_BROWSE === '1') await require('./designer-browse-smoke.cjs')(page, shot);
    else if (process.env.QA_ZONES === '1') await require('./designer-zones-smoke.cjs')(page, shot);
    else if (process.env.QA_ORDERS === '1') await require('./designer-orders-smoke.cjs')(page, shot);
    else if (process.env.QA_FURNITURE === '1') await require('./designer-furniture-smoke.cjs')(page, shot);
    else if (process.env.QA_FINISH_PROPERTIES === '1') await require('./designer-finish-properties-smoke.cjs')(page, shot);
    else if (process.env.QA_SURFACES === '1') await require('./designer-surfaces-smoke.cjs')(page, shot);
    else await scenario(page, shot, destination);
    assert.deepEqual(errors, []);
    console.log('Designer shopping smoke passed', width, height);
  } finally {
    await browser.close();
  }
})();
