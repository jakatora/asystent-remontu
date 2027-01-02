import { describe, it, expect } from 'vitest';
import { PAINT_CARDS } from '@/data/designer-paint-tools';
import { PAINT_BASKETS } from '@/data/designer-paint-delivery';
import { createRoomDesign } from './factory';
import {
  paintMeasure,
  paintOffers,
  paintKey,
  addPaintKit,
  paintInput,
  wholeRoom,
  type PaintOffer,
} from './paint-kit';
import { buildOrders, shoppingText } from './room-orders';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { parseDesign, serializeDesign } from './serialize';
import { groupDelivery } from './designer-delivery';
import { searchLocalGoods } from './shop-browser';
import { toolKit } from './tool-kit';

const now = Date.parse('2027-01-02T18:00:00Z');
const cfg = { postcode: '00-002', now, pickup: false, shareTools: false };
const room = createRoomDesign({ roomType: 'salon', withStarterLayout: true });
const bath = createRoomDesign({ roomType: 'lazienka', withStarterLayout: true });
const selection = (o: PaintOffer, prices: Record<string, string> = {}) => ({
  scope: wholeRoom,
  prices,
  shop: o.shop,
  where: cfg,
  key: paintKey(o),
});
const [market] = paintOffers(room, wholeRoom, {}, cfg).offers;

describe('Zestaw do malowania', () => {
  it('rozróżnia krawędź sufitu, progi, ramy i zapas', () => {
    expect(paintMeasure(room)).toMatchObject({
      perimeter: 18.4,
      frames: 10.2,
      need: { tape: 51.7, sheets: 2 },
    });
    expect(paintMeasure(bath).need).toMatchObject({ tape: 32.34, sheets: 1 });
    const top = { ...wholeRoom, ceilingOnly: true, tools: false };
    const result = paintOffers(room, top, {}, cfg);
    expect(result).toMatchObject({ frames: 0, need: { tape: 20.24, roller: false, brush: false } });
    expect(result.offers[0].products).toBe(1597);
    expect(paintOffers(room, { ...top, sheets: false, tape: false }).offers).toEqual([]);
  });
  it('obraca nieprzycinane arkusze i zostawia po 10 cm zakładki, także przy wnękach i planie L', () => {
    const base = { ...room, lengthM: 4, widthM: 5, openings: [] };
    expect(paintMeasure(base).grid).toMatchObject({ count: 1, x: 400, y: 500 });
    expect(paintMeasure({ ...base, widthM: 9.9 }).grid.count).toBe(2);
    expect(paintMeasure({ ...base, widthM: 9.91 }).grid.count).toBe(3);
    expect(
      paintMeasure({ ...base, shape: 'niche', niche: { wall: 'north', offsetM: 1, widthM: 1, depthM: 0.6 } })
    ).toMatchObject({ grid: { count: 2 }, perimeter: 19.2 });
    expect(
      paintMeasure({ ...room, shape: 'l', cutout: { corner: 'se', lengthM: 1, widthM: 1 } }).grid.count
    ).toBe(2);
  });
  it('rozpoznaje akcesoria znajdujące się już w komplecie i całe opakowania', () => {
    const { offers } = paintOffers(room, wholeRoom, {}, cfg);
    expect(offers.map((o) => [o.shop, o.products, o.total, o.missing])).toEqual([
      ['merkurymarket', 4546, 6045, 0],
      ['castorama', 5292, undefined, 0],
      ['leroymerlin', 5827, undefined, 0],
      ['bricomarche', 0, undefined, 4],
    ]);
    expect(offers[2].chosen.map((l) => [l.card.sku, l.good.quantity])).toEqual([
      ['82800777', 1],
      ['44897650', 1],
      ['82261725', 1],
    ]);
    expect(offers[1].chosen.find((l) => l.card.sheets === 3)?.good.quantity).toBe(1);
    const bathroom = paintOffers(bath, wholeRoom, {}, cfg).offers;
    expect(bathroom[0]).toMatchObject({ products: 3498, total: 4997 });
    expect(bathroom[2]).toMatchObject({ products: 5148 });
    expect(bathroom[2].chosen).toHaveLength(2);
  });
  it('przechowuje zakupy jako jedną odwracalną operację i odrzuca powtórzony albo nieaktualny wybór', () => {
    const pick = selection(market);
    const before = createEditorState(room);
    const action = { type: 'addPaintKit' as const, base: room, pick };
    const after = reduceEditor(before, action);
    expect(currentDesign(after).goods).toHaveLength(3);
    expect(reduceEditor(after, action)).toBe(after);
    expect(reduceEditor(after, { ...action, base: currentDesign(after) })).toBe(after);
    expect(addPaintKit(bath, pick)).toBeUndefined();
    expect(addPaintKit(room, { ...pick, key: 'inna cena' })).toBeUndefined();
    const undone = currentDesign(reduceEditor(after, { type: 'undo' }));
    expect(undone).toEqual({ ...room, updatedAt: expect.any(String) });
    const saved = parseDesign(serializeDesign(currentDesign(after)))!;
    expect(paintOffers(saved).offers).toHaveLength(0);
    const basket = buildOrders([saved], cfg, [], [], now);
    expect(basket.orders.find((o) => o.store === 'merkurymarket')).toMatchObject({
      subtotal: 4546,
      delivery: { grosze: 1499, paintBasket: true },
    });
    expect(shoppingText(basket, cfg)).toContain('przelewem tradycyjnym');
  });
  it('po zmianie wymiarów dokupuje jedynie braki, sumując ten sam produkt', () => {
    const small = paintOffers(bath, wholeRoom, {}, cfg).offers[0];
    const resized = { ...room, ...addPaintKit(bath, selection(small)) };
    const { need, offers } = paintOffers(resized, wholeRoom, {}, cfg);
    expect(need).toMatchObject({ tape: 11.7, sheets: 1, roller: false, brush: false });
    expect(offers[0].products).toBe(1048);
    expect(addPaintKit(resized, selection(offers[0]))?.goods).toEqual(
      addPaintKit(room, selection(market))?.goods
    );
    expect(paintMeasure({ ...room, ownedItemIds: small.chosen.map((l) => l.good.id) }).need).toEqual(need);
  });
  it('nie wycenia Brico na zero, zachowuje ceny wpisane przez kupującego w zakupach po odczycie', () => {
    const missing = paintOffers(room).offers.find((o) => o.shop === 'bricomarche')!;
    expect(addPaintKit(room, selection(missing))).toBeUndefined();
    expect(['', '0', '-3', '1,999', '999999,99'].map(paintInput)).toEqual(Array(5).fill(undefined));
    const prices = Object.fromEntries(
      missing.chosen.map((l, i) => [l.card.sku, ['20', '5,50', '4', '7'][i]])
    );
    const entered = paintOffers(room, wholeRoom, prices, cfg).offers.find((o) => o.shop === missing.shop)!;
    expect(entered).toMatchObject({ products: 4750, missing: 0, total: undefined });
    const saved = parseDesign(
      serializeDesign({ ...room, ...addPaintKit(room, selection(entered, prices)) })
    )!;
    expect(saved.priceOverrides?.[entered.chosen[1].good.id]).toBe(5.5);
    expect(buildOrders([saved], cfg, [], [], now).orders.find((o) => o.store === entered.shop)).toMatchObject(
      { subtotal: 4750, missing: 0 }
    );
  });
  it('dobiera ławkowiec osobno, nie zalicza pędzla z kompletu do gruntowania', () => {
    const scope = { ...wholeRoom, primer: true };
    const { offers } = paintOffers(room, scope, {}, cfg);
    expect(offers.map((o) => o.shop)).toEqual(['merkurymarket', 'castorama']);
    expect(offers[0]).toMatchObject({ products: 6945, total: 8444 });
    const plan = { ...room, ...addPaintKit(room, { ...selection(offers[0]), scope }) };
    expect(paintOffers(plan, scope).offers).toEqual([]);
    expect(
      buildOrders([plan], cfg, [], [], now).orders.find((o) => o.store === 'merkurymarket')?.delivery.grosze
    ).toBe(1499);
    const brushes = toolKit(room).find((g) => g.id === 'primer')!.products;
    expect(brushes).toHaveLength(10);
    expect(brushes[0].price).toBe(23.99);
    expect(paintOffers({ ...room, ownedItemIds: [brushes[0].id] }, scope).offers).toHaveLength(4);
  });
  it('wyszukuje rzeczywiste karty po polsku i po numerze artykułu', () => {
    const brushes = searchLocalGoods('pędzelek do gruntowania', undefined, true);
    expect(brushes).toHaveLength(10);
    expect(brushes.every((g) => g.price && g.image && g.url)).toBe(true);
    expect(searchLocalGoods('pędzel do gruntowania', 'castorama')).toHaveLength(3);
    expect(searchLocalGoods('2722701')[0].id).toBe('store:merkurymarket:44090');
    const kits = searchLocalGoods('zestaw malarski z kuwetą', undefined, true);
    expect(kits).toHaveLength(8);
    expect(kits.find((g) => g.id === 'store:merkurymarket:215102')?.kind).toBe('material');
    expect(PAINT_CARDS.filter((c) => c.value != null)).toHaveLength(43);
    expect(new Set(PAINT_CARDS.map((c) => c.sourceUrl)).size).toBe(47);
  });
  it('sprawdza kwoty i opłatę każdej zarejestrowanej kombinacji niezależnie od kolejności', () => {
    expect(PAINT_BASKETS).toHaveLength(38);
    const keys = new Set<string>();
    for (const b of PAINT_BASKETS) {
      const parts = b.products.map((row) => {
        const c = PAINT_CARDS.find((p) => p.sku === row.sku && p.store === b.store)!;
        expect(c.value).toBe(row.unitPLN);
        return {
          sku: c.sku,
          url: c.sourceUrl,
          quantity: row.quantity,
          unit: c.unit,
          amount: Math.round(row.unitPLN * 100) * row.quantity,
        };
      });
      keys.add(
        parts
          .map((p) => p.sku + 'x' + p.quantity)
          .sort()
          .join()
      );
      const subtotal = parts.reduce((s, p) => s + p.amount, 0);
      expect(subtotal + 1499).toBe(Math.round(b.totalPLN * 100));
      expect(groupDelivery('merkurymarket', subtotal, false, cfg, parts.reverse(), now)).toMatchObject({
        grosze: 1499,
        paintBasket: true,
        checkoutAt: b.fetchedAt,
      });
    }
    expect(keys.size).toBe(PAINT_BASKETS.length);
  });
  it('nie przenosi opłaty na inny koszyk, kod wymagający wyboru miejscowości ani późniejszy termin', () => {
    const parts = market.chosen.map((l) => ({
      sku: l.card.sku,
      url: l.card.sourceUrl,
      quantity: l.good.quantity,
      unit: l.card.unit,
      amount: l.amount,
    }));
    for (const change of [
      { entered: true },
      { quantity: 7 },
      { unit: 'szt.' },
      { conflict: true },
      { url: 'https://example.org/' },
      { amount: 100 },
      { outsideOffer: true },
    ]) {
      expect(
        groupDelivery('merkurymarket', 4546, false, cfg, [{ ...parts[0], ...change }, ...parts.slice(1)], now)
          .paintBasket
      ).toBeFalsy();
    }
    expect(
      groupDelivery('merkurymarket', 4546, false, { postcode: '30-020' }, parts, now).paintBasket
    ).toBeFalsy();
    expect(
      groupDelivery('merkurymarket', 4546, false, cfg, parts, now + 31 * 86400000).paintBasket
    ).toBeFalsy();
    expect(
      groupDelivery('merkurymarket', 4546, false, cfg, [...parts, { ...parts[0], sku: 'other' }], now)
        .paintBasket
    ).toBeFalsy();
    expect(groupDelivery('merkurymarket', 4546, true, cfg, parts, now).paintBasket).toBeFalsy();
  });
  it('scala dwa pokoje do jednej wyceny, nie odlicza folii z kompletu dwa razy jako wspólnego narzędzia', () => {
    const small = paintOffers(bath, wholeRoom, {}, cfg).offers[0];
    const plans = [
      { ...room, ...addPaintKit(room, selection(market)) },
      { ...bath, ...addPaintKit(bath, selection(small)) },
    ];
    const orders = buildOrders(plans, { ...cfg, shareTools: true }, [], [], now).orders;
    expect(orders.find((o) => o.store === 'merkurymarket')).toMatchObject({
      subtotal: 8044,
      delivery: { grosze: 1499, paintBasket: true },
    });
  });
});
