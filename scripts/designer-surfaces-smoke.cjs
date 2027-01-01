// Optional QA_SURFACES=1 flow run by designer-smoke.cjs, in a fresh local project.
const assert = require('node:assert/strict');
module.exports = async function surfaces(page, shot) {
  const tap = async (t) =>
    page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 9500 });
  const field = page.getByTestId('find-product');
  const apply = async (sku) => page.getByTestId('finish-finish:store:' + sku).click({ timeout: 6500 });
  const body = () => page.locator('body').innerText();
  try {
    await tap('Dalej');
    await page.waitForTimeout(300);
    await tap('Pomiń');
    await page.getByTestId('designer-banner').click({ timeout: 12000 });
    await page.getByTestId('start-salon').click();
    await page.getByTestId('designer-create-submit').click();
    await tap('Materiały');
    await tap('Produkty');
    await field.fill(
      'https://www.merkurymarket.pl/produkt/panele-winylowe-spc-4mm1mm-ixpe-68987-dab-verde,236094.html'
    );
    const extra = page.getByTestId('add-good-store:merkurymarket:236094');
    await extra.click({ timeout: 5000 });
    await field.fill('');
    await tap('Podłoga');
    await tap('Panele');
    await field.fill('panele winylowe Verde');
    await page.getByText('Zastąp ilość obmiarem', { exact: true }).waitFor({ timeout: 5000 });
    await shot('panels');
    await apply('merkurymarket:236094');
    await field.scrollIntoViewIfNeeded();
    await shot('applied');
    assert.match(await body(), /Podłoga · [0-9,]+ m² · [0-9]+ opak/);
    await field.fill('');
    await tap('Ściany');
    await tap('Farby');
    await field.fill('82648374');
    await shot('paint');
    await apply('leroymerlin:82648374');
    assert.match(await body(), /warstwy: 2/);
    await field.fill('');
    await tap('Północ');
    await tap('Tapety');
    await field.fill('234144');
    await apply('merkurymarket:234144');
    await field.scrollIntoViewIfNeeded();
    await shot('rolls');
    assert.match(await body(), /z rolki/);
    await tap('Wschód');
    await field.fill('https://www.bricomarche.pl/tapeta-dynamics-3d-bez-0-53-x-10-05-m-s506424');
    await tap('Ustaw wymiary');
    for (const [i, v] of ['53', '10,05', '53', '75'].entries()) await page.getByTestId('tile-value-' + i).fill(v);
    await page.getByTestId('measure-price').fill('69,99');
    await tap('Zastosuj na ścianie');
    await page
      .getByText(/Sprawdź szerokość 15/)
      .first()
      .waitFor({ timeout: 4000 });
    await shot('invalid');
    await page.getByTestId('tile-value-3').fill('26,5');
    await shot('manual');
    await tap('Zastosuj na ścianie');
    await field.scrollIntoViewIfNeeded();
    await shot('custom');
    await tap('Materiały');
    await shot('room');
    await page.waitForTimeout(1000);
    await page.reload();
    await tap('Zakupy');
    await page.getByTestId('cost-group-sciany').click({ timeout: 6000 });
    const result = await body();
    assert.match(result, /Tapeta UG B831/);
    assert.match(result, /Tapeta dynamics/i);
    assert.match(result, /Farba Luxens Lateksowa/i);
    assert.match(result, /rol\./);
    await page
      .getByText(/Tapeta dynamics/i)
      .first()
      .scrollIntoViewIfNeeded();
    await shot('saved');
    let resume;
    const delay = new Promise((resolve) => {
      resume = resolve;
    });
    await page.route('**/designer/products**', async (route) => {
      await delay;
      await route.abort();
    });
    await tap('Materiały');
    await tap('Produkty');
    await field.fill('5901878209944');
    const wedges = page.getByTestId('add-good-store:bricomarche:kliny-do-glazury-spec');
    await wedges.scrollIntoViewIfNeeded({ timeout: 5000 });
    assert.match(await body(), /24,99 zł \/ szt\./);
    assert.match(await body(), /Szukam kolejnych produktów/);
    await shot('barcode');
    await wedges.click();
    resume();
    await field.fill('Słupek Claso');
    await page
      .getByText(/Bricomarché · taniej o 23,00 zł/)
      .first()
      .waitFor({ timeout: 5000 });
    const cabinet = page.getByTestId('shop-card-store:bricomarche:slupek-claso-bialy-dsm');
    await cabinet.evaluate((el) => el.scrollIntoView({ block: 'center' }));
    assert.match(await body(), /498,00 zł/);
    assert.match(await body(), /475,00 zł/);
    await shot('same-product');
    await field.fill('https://www.castorama.pl/folia-w-plynie-primacol-15-kg/5906725205186_CAPL.prd');
    await page
      .getByText(/Sklep oznaczył ten produkt jako wycofany/)
      .first()
      .waitFor({ timeout: 5000 });
    assert.equal(await page.getByTestId('add-good-store:castorama:5906725205186').count(), 0);
    const alternative = page.getByTestId('add-good-store:bricomarche:folia-w-plynie-15-kg-primacol-professional');
    await alternative.scrollIntoViewIfNeeded({ timeout: 5000 });
    assert.match(await body(), /299,00 zł \/ szt\./);
    await shot('withdrawn');
    await alternative.click();
    await field.fill('');
    await tap('Narzędzia');
    await field.fill('pędzel płaski Brico');
    await page
      .getByText(/Katalog online niedostępny/)
      .first()
      .waitFor({ timeout: 8000 });
    const tool = page.getByTestId('add-good-store:bricomarche:pedzel-plaski-1-go-on');
    await tool.scrollIntoViewIfNeeded({ timeout: 5000 });
    await shot('offline-brico');
    await tool.click();
    await page.getByText('Materiały', { exact: true }).filter({ visible: true }).last().click();
    await field.fill('klej do płytek Glazurnik Brico');
    const glue = page.getByTestId('add-good-store:bricomarche:klej-do-plytek-glazurnik-25-kg');
    await glue.scrollIntoViewIfNeeded({ timeout: 5000 });
    assert.match(await body(), /22,99 zł \/ opak\./);
    await shot('glue');
    await glue.click();
    await tap('Zakupy');
    await page.waitForTimeout(1000);
    await page.reload();
    await tap('Zakupy');
    await page.getByTestId('cost-group-wykonczenie').click({ timeout: 8000 });
    const saved = page.getByText(/Pędzel płaski 1" GO\/ON!/).first();
    await saved.scrollIntoViewIfNeeded({ timeout: 5500 });
    assert.match(await body(), /Klej do płytek Glazurnik/);
    assert.match(await body(), /Kliny do glazury Spec/);
    assert.match(await body(), /Folia w płynie 15 kg Primacol Professional/);
    await shot('tool-restored');
  } catch (e) {
    await shot('failed');
    throw e;
  }
};
