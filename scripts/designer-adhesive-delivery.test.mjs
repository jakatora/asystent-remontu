import test from 'node:test';
import assert from 'node:assert/strict';
import { checkedAdhesiveBasket, reviewHandleBaskets } from './designer-handle-delivery.mjs';

const offer = {
  store: 'merkurymarket',
  currency: 'PLN',
  fetchedAt: '2027-01-01',
  group: 'supplies',
  sku: '59115',
  name: 'Klej testowy 5 kg',
  value: 25.99,
  unit: 'szt.',
  sourceUrl: 'https://www.merkurymarket.pl/produkt/klej-testowy,59115.html',
};
const products = new Map([[offer.sku, offer]]);
const fee = 'Transport kurierem (dostawa na terenie Polski) - 14.99 zł';
const sample = {
  store: offer.store,
  currency: 'PLN',
  fetchedAt: '2027-01-02',
  sourceUrl: 'https://www.merkurymarket.pl/koszyk/',
  items: [[offer.sku, 2]],
  chosen: fee,
  lines: [
    'KLEJ TESTOWY 5 KG',
    '25,99zł',
    '51,98zł',
    'Sposób płatności',
    'Sposób transportu',
    fee,
    'Razem do zapłaty (z VAT): 66,97zł',
  ],
};
test('Recheck the product price and selected fee on the checkout date without redating the catalogue', () => {
  const [delivery] = reviewHandleBaskets([sample], products, [], checkedAdhesiveBasket);
  assert.equal(offer.fetchedAt, '2027-01-01');
  assert.equal(delivery.fetchedAt, '2027-01-02');
  assert.equal(delivery.totalPLN, 66.97);
  assert.deepEqual(delivery.products, [{ sku: '59115', quantity: 2, unitPLN: 25.99 }]);
  for (const patch of [
    { items: [['59115', 1]] },
    { items: [['59114', 2]] },
    { fetchedAt: '2026-12-31' },
    { lines: sample.lines.with(0, 'KLEJ TESTOWY 20 KG') },
    { lines: sample.lines.with(1, '25,89zł') },
    { lines: sample.lines.with(2, '25,99zł') },
    { lines: sample.lines.with(6, 'Razem do zapłaty (z VAT): 51,98zł') },
    { sourceUrl: offer.sourceUrl },
    { chosen: 'Transport na terenie miast - już od 45 zł' },
  ])
    assert.throws(() => checkedAdhesiveBasket({ ...sample, ...patch }, products));
  for (const patch of [
    { value: 26 },
    { sku: '59114' },
    { sourceUrl: offer.sourceUrl.replace('59115', '59114') },
    { unit: 'kg' },
  ])
    assert.throws(() => checkedAdhesiveBasket(sample, new Map([[offer.sku, { ...offer, ...patch }]])));
});
