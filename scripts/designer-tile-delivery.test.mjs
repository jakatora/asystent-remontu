import test from 'node:test';
import assert from 'node:assert/strict';
import { kitCards, reviewTileDeliveries } from './designer-tile-delivery.mjs';

const store = 'merkurymarket',
  currency = 'PLN',
  fetchedAt = '2027-01-02';
const card = {
  store,
  currency,
  fetchedAt,
  sku: '69448',
  article: '3592008',
  sourceUrl: 'https://www.merkurymarket.pl/produkt/gres-patchwork-vertigo-black-29-829-8,69448.html',
  name: 'Gres Patchwork Vertigo Black 29,8/29,8',
  pack: 1.33,
  count: 15,
  priceM2: 71.9,
  value: 95.63,
};
test('Kit-only cartons require the same terms when a separate quote exists', () => {
  const extra = { ...card, sku: '155950' };
  assert.deepEqual(kitCards([card, extra], [{ ...card }]), [extra]);
  assert.throws(() => kitCards([card], [{ ...card, value: card.value + 0.01 }]));
  assert.throws(() => kitCards([card], [{ ...card, fetchedAt: '2026-12-30' }]));
  assert.throws(() => kitCards([card], [{ ...card, pack: 2 }]));
});

const item = {
  sku: card.sku,
  card: card.sourceUrl,
  code: 'Kod produktu: 3592008',
  price: '71,90 ZŁ / m2',
  pack: 'Cena jednostkowa: 95,63 zł / op.',
  stock: 'Dostępność: Produkt na zamówienie',
  per: 'Ilość m2 w opakowaniu: 1,33',
  qty: 'Ilość sztuk w opakowaniu: 15',
  lead: 'Czas realizacji: do 7 dni roboczych',
  max: 180,
  quantity: 5,
  shown: '5 op. = 6.65 M2',
  row: 'GRES PATCHWORK VERTIGO BLACK 29,8/29,8 71,90zł',
  line: '478,14zł',
};
const chosen = 'Kurier (dostawa na terenie Polski) - 119 zł';
const example = {
  store,
  currency,
  fetchedAt,
  sourceUrl: 'https://www.merkurymarket.pl/koszyk/',
  items: [item],
  chosen,
  options: [chosen],
  total: 'Razem do zapłaty (z VAT): 597,14zł',
};
const cm = new Map([[card.sku, card]]);
const check = (patch = {}, change = {}, edit = {}) =>
  reviewTileDeliveries(
    [{ ...example, items: [{ ...item, ...change }], ...patch }],
    new Map([[card.sku, { ...card, ...edit }]])
  );
test('A carton count is distinct from the area charged at checkout', () => {
  const { cards, baskets } = check();
  assert.equal(cards[0].leadDays, 7);
  assert.equal(cards[0].onRequest, true);
  assert.equal(baskets[0].products[0].subtotalPLN, 478.14);
  assert.equal(baskets[0].totalPLN, 597.14);
  assert.throws(() => check({ total: 'Razem do zapłaty (z VAT): 597,15zł' }, { line: '478,15zł' }));
  assert.equal(check({}, { per: '1 op. = 1.33 m2', qty: undefined }, { count: null }).cards[0].count, null);
  for (const patch of [
    { pack: undefined },
    { per: '1 op. = 1.34 m2' },
    { line: '478,15zł' },
    { code: 'Kod produktu: 69448' },
    { max: 4 },
    { quantity: 5.5 },
    { qty: 'Ilość sztuk w opakowaniu: 16' },
    { shown: '5 op. = 6.64 M2' },
    { shown: '4 op. = 6.65 M2' },
    { pack: 'Cena jednostkowa: 95,62 zł / op.' },
    { stock: 'Dostępność: Niedostępny' },
    { row: item.row.replace('BLACK', 'WHITE') },
    { card: item.card.replace('69448', '69449') },
  ])
    assert.throws(() => check({}, patch));
  for (const patch of [
    { count: 16 },
    { soldByPiece: true },
    { pack: 1.4 },
    { priceM2: 71.8 },
    { value: 96 },
    { fetchedAt: '2027-01-03' },
  ])
    assert.throws(() => check({}, {}, patch));
});
test('Requires an exact square metre when only the m² price appears on the card', () => {
  const receipt = { total: 'Razem do zapłaty (z VAT): 478,50zł' };
  const full = { pack: undefined, per: 'Ilość m2 w opakowaniu: 1', shown: '5 op. = 5 M2', line: '359,50zł' };
  assert.equal(check(receipt, full, { pack: 1, value: 71.9 }).cards[0].value, 71.9);
  assert.throws(() => check(receipt, full, { pack: 1, value: 71.91 }));
  assert.throws(() => check(receipt, { ...full, shown: '5 op. = 4 M2' }, { pack: 1, value: 71.9 }));
});
test('Rejects partial, free, non-selected, stale or double-counted checkouts', () => {
  for (const patch of [
    { currency: 'EUR' },
    { sourceUrl: item.card },
    { fetchedAt: '2027-02-31' },
    { chosen: 'Odbiór osobisty' },
    { options: [] },
    {
      chosen: chosen.replace('119', '0'),
      options: [chosen.replace('119', '0')],
      total: example.total.replace('597', '478'),
    },
    { options: [chosen, chosen.replace('119', '99')] },
    { items: [item, item] },
    { items: [] },
    { total: 'Razem do zapłaty (z VAT): 596,14zł' },
  ])
    assert.throws(() => check(patch));
  assert.throws(() => reviewTileDeliveries([example, example], cm));
});
test('Checks both adhesive sizes against independent cards in a tile cart', () => {
  const [big, small] = [
    {
      sku: '59114',
      card: 'https://www.merkurymarket.pl/produkt/klej-do-plytek-atlas-plus-s1-20kg,59114.html',
      code: 'Kod produktu: 1615002',
      price: '63,99 ZŁ / szt',
      stock: 'Dostępność: Produkt dostępny',
      lead: 'Czas realizacji: do 5 dni roboczych',
      max: 180,
      shown: '1 SZT',
      line: '63,99zł',
      quantity: 1,
      row: 'KLEJ DO PŁYTEK ATLAS PLUS S1 20KG 63,99zł',
    },
    {
      sku: '59115',
      card: 'https://www.merkurymarket.pl/produkt/atlas-plus-klej-odksztalcalny-c2te-s1-5kg,59115.html',
      code: 'Kod produktu: 1646000',
      price: '34,99 ZŁ / szt',
      stock: 'Dostępność: Produkt dostępny',
      lead: 'Czas realizacji: do 5 dni roboczych',
      max: 180,
      shown: '1 SZT',
      line: '34,99zł',
      quantity: 1,
      row: 'ATLAS PLUS KLEJ ODKSZTAŁCALNY C2TE S1 5KG 34,99zł',
    },
  ];
  const cards = new Map([
    [
      big.sku,
      {
        store,
        currency,
        fetchedAt,
        group: 'supplies',
        unit: 'szt.',
        sku: big.sku,
        sourceUrl: big.card,
        name: 'Klej do płytek Atlas PLUS S1 20kg',
        value: 63.99,
      },
    ],
    [
      small.sku,
      {
        store,
        currency,
        fetchedAt,
        group: 'supplies',
        unit: 'szt.',
        sku: small.sku,
        sourceUrl: small.card,
        name: 'Atlas PLUS klej odkształcalny C2TE S1 5kg',
        value: 34.99,
      },
    ],
  ]);
  const receipt = { ...example, items: [big, item, small], total: 'Razem do zapłaty (z VAT): 696,12zł' };
  const { cards: tiles, baskets } = reviewTileDeliveries([receipt], cm, cards);
  assert.deepEqual(
    tiles.map((t) => t.sku),
    [card.sku]
  );
  assert.deepEqual(
    baskets[0].products.map((p) => [p.sku, p.quantity, p.subtotalPLN]),
    [
      [big.sku, 1, 63.99],
      [small.sku, 1, 34.99],
      [card.sku, 5, 478.14],
    ]
  );
  assert.equal(baskets[0].value, 119);
  assert.throws(() => reviewTileDeliveries([receipt], cm));
  assert.throws(() => reviewTileDeliveries([example], cm, cards));
  assert.throws(() =>
    reviewTileDeliveries(
      [{ ...receipt, items: [big, small], total: 'Razem do zapłaty (z VAT): 217,98zł' }],
      cm,
      cards
    )
  );
  assert.throws(() => reviewTileDeliveries([{ ...receipt, items: [big, small, item, small] }], cm, cards));
  for (const change of [
    { stock: 'Dostępność: Niedostępny' },
    { qty: '1' },
    { max: 0 },
    { card: small.card },
    { line: '63,98zł' },
    { quantity: 2 },
    { quantity: 0.5 },
    { shown: '1 op. = 1.0 M2' },
    { row: big.row.replace('20KG', '5KG') },
    { price: '63,99 ZŁ / m2' },
    { code: small.code },
  ]) {
    assert.throws(() =>
      reviewTileDeliveries([{ ...receipt, items: [{ ...big, ...change }, small, item] }], cm, cards)
    );
  }
  for (const change of [
    { name: 'Atlas PLUS 25kg' },
    { store: 'castorama' },
    { value: 34.98 },
    { fetchedAt: '2027-01-03' },
    { unit: 'm²' },
  ]) {
    const altered = new Map(cards);
    altered.set(small.sku, { ...cards.get(small.sku), ...change });
    assert.throws(() => reviewTileDeliveries([receipt], cm, altered));
  }
});

test('Mixed lines are checked separately and can appear in either order', () => {
  const second = {
    ...card,
    sku: '69449',
    sourceUrl: 'https://www.merkurymarket.pl/produkt/test,69449.html',
    article: '1000000',
    name: 'Test',
  };
  const both = new Map([...cm, [second.sku, second]]);
  const other = {
    ...item,
    sku: second.sku,
    card: second.sourceUrl,
    code: 'Kod produktu: 1000000',
    row: 'TEST 71,90zł',
  };
  const two = { ...example, items: [other, item], total: 'Razem do zapłaty (z VAT): 1075,28zł' };
  assert.deepEqual(
    reviewTileDeliveries([two], both).baskets[0].products.map((p) => p.sku),
    ['69448', '69449']
  );
  assert.throws(() => reviewTileDeliveries([two, { ...two, items: [item, other] }], both));
  assert.throws(() =>
    reviewTileDeliveries(
      [
        {
          ...two,
          items: [
            { ...item, line: '478,13zł' },
            { ...other, line: '478,15zł' },
          ],
        },
      ],
      both
    )
  );
});
