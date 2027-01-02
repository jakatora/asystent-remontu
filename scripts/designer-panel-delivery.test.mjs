import test from 'node:test';
import assert from 'node:assert/strict';
import { checkedPanelBasket, reviewHandleBaskets } from './designer-handle-delivery.mjs';
import { checkedRetailBasket } from './designer-cabinet-offers.mjs';

const card = {
  store: 'merkurymarket',
  name: 'Panel lamelowy testowy',
  sku: '10001',
  widthMm: 122,
  lengthMm: 2650,
  value: 100,
  currency: 'PLN',
  maxOrder: 180,
  fetchedAt: '2027-01-02',
  unit: 'szt.',
  sourceUrl: 'https://www.merkurymarket.pl/produkt/testowy,10001.html',
};
const bySku = new Map([[card.sku, card]]);
const label = 'Kurier (listew przypodłogowych, wykończeniowych i paneli)';
function observation(n, fee, mode = label) {
  const chosen = mode + ' - ' + fee + ' zł';
  return {
    store: card.store,
    currency: 'PLN',
    fetchedAt: card.fetchedAt,
    sourceUrl: 'https://www.merkurymarket.pl/koszyk/',
    items: [[card.sku, n]],
    chosen,
    lines: [
      'PANEL LAMELOWY TESTOWY',
      '100,00zł',
      n * 100 + ',00zł',
      'Sposób płatności',
      'Sposób transportu',
      chosen,
      'Razem do zapłaty (z VAT): ' + (n * 100 + fee).toFixed(2).replace('.', ',') + 'zł',
    ],
  };
}
test('Only selected national couriers with the correct gross total, name, model, date and count qualify', () => {
  const sample = observation(33, 99.99);
  const review = (rows, prev = []) => reviewHandleBaskets(rows, bySku, prev, checkedPanelBasket);
  const result = review([sample]);
  assert.equal(result[0].mode, 'panel');
  assert.equal(result[0].totalPLN, 3399.99);
  assert.throws(() => checkedRetailBasket(sample, bySku));
  assert.throws(() => review([sample, sample]));
  assert.throws(() => review([observation(34, 99.99)], result));
  for (const change of [
    { items: [[card.sku, 32]] },
    { items: [['10002', 33]] },
    { fetchedAt: '2027-01-01' },
    { currency: 'EUR' },
    { lines: sample.lines.with(0, 'PANEL LAMELOWY INNY') },
    { lines: sample.lines.with(1, '99,99zł') },
    { lines: sample.lines.with(2, '3299,99zł') },
    { lines: sample.lines.with(6, 'Razem do zapłaty (z VAT): 3300,00zł') },
    { chosen: label + ' - 49.99 zł' },
    observation(33, 49, 'Odbiór osobisty'),
    observation(181, 99),
  ])
    assert.throws(() => review([{ ...sample, ...change }]));
});
test('Keep the lowest national courier and allow a new rate to replace a different carrier for the same quantity', () => {
  const courier = observation(33, 99.99);
  const bulky = observation(33, 99, 'Kurier wielkogabarytowy (dostawa na terenie Polski)');
  const previous = reviewHandleBaskets([courier], bySku, [], checkedPanelBasket);
  courier.lines.splice(5, 0, bulky.chosen);
  assert.throws(() => checkedPanelBasket(courier, bySku));
  bulky.lines.splice(5, 0, courier.chosen, 'Transport na terenie miast - już od 45 zł');
  const current = reviewHandleBaskets([bulky], bySku, previous, checkedPanelBasket);
  assert.equal(current[0].mode, 'bulky');
  assert.equal(current[0].value, 99);
  assert.throws(() => reviewHandleBaskets([observation(33, 99.99), bulky], bySku, [], checkedPanelBasket));
  const free = observation(66, 0);
  free.lines.splice(6, 0, 'Do darmowego transportu brakuje 10,00 zł');
  assert.throws(() => checkedPanelBasket(free, bySku));
});
test('Free requires a matching zero courier above 6500 PLN, never a pickup or a price threshold alone', () => {
  assert.equal(checkedPanelBasket(observation(66, 0), bySku).value, 0);
  assert.equal(
    checkedPanelBasket(observation(66, 99, 'Kurier wielkogabarytowy (dostawa na terenie Polski)'), bySku)
      .value,
    99
  );
  for (const sample of [observation(65, 0), observation(64, 0), observation(66, 0, 'Odbiór osobisty')])
    assert.throws(() => checkedPanelBasket(sample, bySku));
  assert.throws(() =>
    checkedRetailBasket(observation(66, 0, 'Kurier wielkogabarytowy (dostawa na terenie Polski)'), bySku)
  );
});
