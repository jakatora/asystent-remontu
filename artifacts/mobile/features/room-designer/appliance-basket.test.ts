import { describe, it, expect, vi } from 'vitest';
import { appliances, applianceSpec, otherAppliance, type Appliance } from './appliance-catalog';
import { compareBaskets } from './basket-comparison';
import { basketByKey, basketOptions } from './basket-options';
import { createRoomDesign, createPlacedItem } from './factory';
import { priceModels, quoteModel } from './fixture-delivery';
import { furnitureMatches } from './fixture-products';
import { barcode } from './local-shop';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { buildOrders } from './room-orders';
import { parseDesign, serializeDesign } from './serialize';
import { searchLocalGoods } from './shop-browser';
import { candidateForCard } from './store-furniture';
import type { RoomDesign } from '@/types/room-designer';

const now = Date.parse('2027-01-02T18:00:00Z');
const destination = { postcode: '00-002', now, pickup: false, shareTools: false };
const bySku = (sku: string) => appliances.find((c) => c.sku === sku)!;
const loose = (c: Appliance) => searchLocalGoods(c.sku).find((g) => g.url === c.sourceUrl)!;
const beko = bySku('93554189'),
  cast = bySku('8690842651458');
const bath = createRoomDesign({
  roomType: 'lazienka',
  heightM: 2.6,
  widthM: 2.2,
  lengthM: 2.6,
  withStarterLayout: true,
});
const kitchen = createRoomDesign({
  roomType: 'kuchnia',
  heightM: 2.6,
  widthM: 3.2,
  lengthM: 4.2,
  withStarterLayout: true,
});
const install = (card: Appliance) => {
  const room =
    card.kind === 'stove'
      ? { ...kitchen, items: [createPlacedItem('stove', 1.5, 1.5)] }
      : card.kind === 'fridge'
        ? kitchen
        : bath;
  return {
    ...room,
    items: room.items.map((i) => (i.kind !== card.kind ? i : { ...i, model: candidateForCard(card).model })),
  };
};
const machine = (d: RoomDesign) => d.items.find((i) => i.kind === 'washer')!;
const bathWith = install(beko);
const history = (d: RoomDesign, sku: string) => ({
  items: [],
  prices: {},
  checked: buildOrders([d], destination, [], [], now)
    .lines.filter((l) => l.sku !== sku)
    .map((l) => l.key),
});
const swaps = (d: RoomDesign, at = now) =>
  basketOptions(d, undefined, undefined, at).filter((o) => o.key.startsWith('|agd:'));

describe('zakup dokładnie tego samego AGD', () => {
  it('znajduje obie oferty każdego sprawdzonego EAN i tylko wtedy dopuszcza zmianę sklepu', () => {
    const pairs = appliances.filter((c) => applianceSpec(c)?.sameModel);
    expect(pairs.filter((c) => c.kind === 'washer')).toHaveLength(20);
    expect(pairs.filter((c) => c.kind === 'fridge')).toHaveLength(18);
    expect(pairs.filter((c) => c.kind === 'stove')).toHaveLength(32);
    for (const a of pairs) {
      const ean = applianceSpec(a)!.ean!;
      const b = otherAppliance(a)!;
      expect(otherAppliance(b)).toBe(a);
      expect(barcode(a.sourceUrl)).toBe(ean);
      expect(furnitureMatches(a.kind, ean)).toEqual(expect.arrayContaining([a, b]));
      const hits = searchLocalGoods(ean).map((g) => g.url);
      expect(hits).toEqual(expect.arrayContaining([a.sourceUrl, b.sourceUrl]));
      expect(otherAppliance({ ...a, depthCm: a.depthCm + 1 })).toBeUndefined();
      expect(otherAppliance({ ...a, sourceUrl: b.sourceUrl })).toBeUndefined();
      expect(swaps(install(a)).map((o) => o.key)).toEqual(['|agd:' + ean]);
    }
    expect(furnitureMatches('washer', 'EY26SB7S')).toHaveLength(2);
    expect(furnitureMatches('washer', 'ELEKTROHOME')).toHaveLength(10);
  });
  it('dla wybranego kodu odróżnia pełną cenę od samego minimum za wysyłkę', () => {
    const candy = bySku('76593303'),
      second = bySku('8059019115603');
    expect(priceModels(bath, [second, candy]).sorted[0]).toBe(candy);
    const quotes = priceModels(bath, [candy, second], destination);
    expect(quotes.complete).toBe(1);
    expect(quotes.sorted[0]).toBe(second);
    expect(quotes.quotes.get(second.sourceUrl)).toMatchObject({ shipping: 0, deliveredTotal: 1029 });
    for (const c of appliances.filter((c) => c.kind === 'washer' && c.washer.freeShipping)) {
      expect(quoteModel(c, c.value, destination).deliveredTotal).toBe(c.value);
      expect(quoteModel(c, c.value + 1, destination).shipping).toBeUndefined();
      expect(quoteModel(c, c.value, { ...destination, postcode: '30-020' }).shipping).toBeUndefined();
      expect(quoteModel(c, c.value, { ...destination, now: now + 30 * 86400000 }).shipping).toBeUndefined();
    }
    const result = compareBaskets(install(candy), destination, now, history(install(candy), candy.sku));
    expect(result.products.cart.total).toBe(101900);
    expect(result.products.cart.final).toBeUndefined();
    expect(result.delivered?.cart.final).toBe(102900);
    expect(result.delivered?.changes[0].code).toBe(second.sku);
  });
  it('po potwierdzeniu zmienia źródło bez ruszania obrysu, zapisuje i pozwala cofnąć', () => {
    const clock = vi.spyOn(Date, 'now').mockReturnValue(now);
    try {
      const before = machine(bathWith);
      const comparison = compareBaskets(bathWith, destination, now, history(bathWith, beko.sku));
      const offer = comparison.products;
      expect(comparison.base.cart.total - offer.cart.total).toBe(67500);
      expect(offer.cart.final).toBe(147400);
      expect(offer.changes).toMatchObject([
        { code: cast.sku, current: 214900, proposed: 147400, after: expect.stringMatching(/ELEKTROHOME/) },
      ]);
      const state = createEditorState(bathWith);
      const action = { type: 'chooseBasket', base: bathWith, key: offer.key } as const;
      const editor = reduceEditor(state, action);
      expect(machine(currentDesign(editor))).toEqual({ ...before, model: candidateForCard(cast).model });
      const saved = parseDesign(serializeDesign(currentDesign(editor)))!;
      expect(machine(saved).model?.url).toBe(cast.sourceUrl);
      expect(reduceEditor(editor, action)).toBe(editor);
      expect(currentDesign(reduceEditor(editor, { type: 'undo' })).items).toEqual(bathWith.items);
      clock.mockReturnValue(now + 30 * 86400000);
      expect(basketByKey(bathWith, offer.key)).toBeUndefined();
    } finally {
      clock.mockRestore();
    }
  });
  it('pomija zakupione, edytowane, zdublowane i nieaktualne pozycje', () => {
    const d = bathWith;
    const item = machine(d);
    const edited = (price: number, fetchedAt?: string) => ({
      ...d,
      items: d.items.map((i) => (i !== item ? i : { ...i, model: { ...item.model!, price, fetchedAt } })),
    });
    for (const blocked of [
      { ...d, ownedItemIds: [item.id] },
      { ...d, priceOverrides: { [item.id]: beko.value } },
      edited(beko.value),
      edited(beko.value, '2026-12-01'),
      edited(99, beko.fetchedAt),
      { ...d, goods: [loose(beko)] },
      { ...d, goods: [loose(cast)] },
      { ...d, items: [...d.items, { ...item, id: 'inne' }] },
      { ...bath, goods: [{ ...loose(beko), quantity: 0.5 }] },
      { ...bath, goods: [{ ...loose(beko), store: 'Własny sklep' }] },
      { ...bath, goods: [{ ...loose(beko), price: 5 }] },
    ])
      expect(swaps(blocked)).toHaveLength(0);
    expect(swaps(d, now + 30 * 86400000)).toHaveLength(0);
    const key = buildOrders([d], destination, [], [], now).lines.find((l) => l.sku === beko.sku)!.key;
    expect(
      compareBaskets(d, destination, now, { items: [], prices: {}, checked: [key] }).products.key
    ).not.toContain('agd:');
  });
  it('nie zakłada promocji przy ręcznej cenie identycznej z ofertą sprzedawcy', () => {
    const d = install(cast);
    const add = loose(cast);
    for (const entry of [
      { ...d, priceOverrides: { [machine(d).id]: cast.value } },
      { ...bath, goods: [add], priceOverrides: { [add.id]: cast.value } },
      {
        ...d,
        items: d.items.map((i) =>
          i.kind !== 'washer' ? i : { ...i, model: { ...i.model!, fetchedAt: undefined } }
        ),
      },
    ]) {
      const order = buildOrders([entry], destination, [], [], now).orders.find(
        (o) => o.seller === 'ELEKTROHOME'
      )!;
      expect(order.subtotal).toBe(147400);
      expect(order.delivery.grosze).toBeUndefined();
      expect(order.delivery.freeSingleOnly).toBeUndefined();
    }
    expect(quoteModel(cast, cast.value, destination, false, true).shipping).toBeUndefined();
    expect(
      priceModels({ ...d, goods: [add], priceOverrides: { [add.id]: cast.value } }, [cast], destination)
        .complete
    ).toBe(0);
  });
  it('porównuje wszystkie podzbiory do trzech sprzętów i oznacza ograniczenie dla większej listy', () => {
    const goods = ['93554189', '93554190', '68332515', '76593303'].map((s) => loose(bySku(s)));
    const three = { ...bath, goods: goods.slice(0, 3) };
    expect(swaps(three)).toHaveLength(7);
    expect(swaps(three).some((o) => o.sampled)).toBe(false);
    const result = compareBaskets({ ...bath, goods }, destination, now);
    expect(result.limited).toBe(true);
    expect(result.products.changes.filter((c) => c.code)).toHaveLength(3);
  });
  it('zachowuje liczbę sztuk, nie rozciąga darmowej wysyłki na kolejny produkt i łączy pokoje', () => {
    const d = { ...bath, goods: [{ ...loose(beko), quantity: 2 }] };
    const next = swaps(d)[0].design;
    expect(next.goods).toEqual([{ ...loose(cast), quantity: 2 }]);
    const grouped = buildOrders([next], destination, [], [], now).orders.find(
      (o) => o.seller === 'ELEKTROHOME'
    )!;
    expect(grouped.subtotal).toBe(294800);
    expect(grouped.delivery.grosze).toBeUndefined();
    expect(grouped.label).toContain('1 szt. osobno');
    const fridge = bySku('68332515');
    const two = compareBaskets(bathWith, destination, now, undefined, [install(fridge)]);
    expect(two.products.changes.map((c) => c.code)).toEqual(
      expect.arrayContaining([cast.sku, '8690842797637'])
    );
    const order = two.products.cart.orders.find((o) => o.seller === 'ELEKTROHOME')!;
    expect(order.lines).toHaveLength(2);
    expect(order.delivery.freeSingleOnly).toBe(true);
    expect(order.delivery.grosze).toBeUndefined();
    expect(machine(bathWith).model?.url).toBe(beko.sourceUrl);
  });
});
