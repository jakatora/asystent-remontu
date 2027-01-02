import { it, describe, expect } from 'vitest';
import { createRoomDesign } from './factory';
import { paintOffers, paintKey, addPaintKit, wholeRoom, type PaintOffer } from './paint-kit';
import { WHITE_PAINTS } from '@/data/designer-white-paints';
import { PAINT_CITY_ORDERS, PAINT_CITIES } from '@/data/designer-white-delivery';
import { PAINT_CARDS } from '@/data/designer-paint-tools';
import { buildOrders, shoppingText } from './room-orders';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { parseDesign, serializeDesign } from './serialize';
import { groupDelivery } from './designer-delivery';
import { searchLocalGoods } from './shop-browser';
import { whiteChoices, whiteTarget } from './white-kit';
import { cityPaintDelivery } from './white-delivery';
import { purchaseFacts } from './purchase-report';
import { paintPriceChange } from './paint-price';

const now = Date.parse('2027-01-02T18:00:00Z');
const cfg = { postcode: '30-001', now, pickup: false, shareTools: false };
const room = createRoomDesign({ roomType: 'salon', withStarterLayout: true });
const bath = createRoomDesign({ roomType: 'lazienka', withStarterLayout: true });
const scope = { ...wholeRoom, white: true };
const [market] = paintOffers(room, scope, {}, cfg).offers;
const selection = (o: PaintOffer, prices: Record<string, string> = {}) => ({
  scope,
  prices,
  shop: o.shop,
  paintId: o.paint!.product.id,
  where: cfg,
  key: paintKey(o),
});
const pick = selection(market);
const saved = { ...room, ...addPaintKit(room, pick) };
const mm = 'merkurymarket';
const code = (sku: string) => 'finish:store:merkurymarket:' + sku;
const order = (plans: (typeof room)[]) =>
  buildOrders(plans, cfg, [], [], now).orders.find((o) => o.store === mm);

describe('Biała farba z akcesoriami', () => {
  it('odejmuje otwory, liczy zapas i zaokrągla do puszek po połączeniu obu powierzchni', () => {
    const { offers, target } = paintOffers(room, scope, {}, cfg);
    expect(target.wall).toBeCloseTo(46.16);
    expect(target.ceiling).toBeCloseTo(20.8);
    expect(market.paint).toMatchObject({
      sku: '108326',
      count: 1,
      liters: 10.6,
      unit: 7999,
      product: { canLiters: 11, coats: 2, coverageM2PerLiter: 14 },
    });
    expect(offers.map((o) => [o.shop, o.products, o.total, o.missing])).toEqual([
      [mm, 12545, 17045, 0],
      ['leroymerlin', 21803, undefined, 0],
      ['castorama', 26286, undefined, 0],
      ['bricomarche', 18998, undefined, 4],
    ]);
    const brico = offers[3];
    expect(addPaintKit(room, selection(brico))).toBeUndefined();
    const prices = Object.fromEntries(brico.chosen.map((l, i) => [l.card.sku, ['20', '5,50', '4', '7'][i]]));
    const priced = paintOffers(room, scope, prices, cfg).offers.find((o) => o.shop === brico.shop)!;
    expect(priced).toMatchObject({ products: 23748, missing: 0 });
    const plan = { ...room, ...addPaintKit(room, selection(priced, prices)) };
    expect(buildOrders([plan], cfg, [], [], now).orders.find((o) => o.store === brico.shop)?.subtotal).toBe(
      23748
    );
  });
  it('nie zastępuje wybranych materiałów, wykończenia ścian lub ceny wpisanej ręcznie', () => {
    const top = { ...scope, ceilingOnly: true };
    const [offer] = paintOffers(room, top, {}, cfg).offers;
    expect(offer).toMatchObject({ paint: { sku: '68950', liters: 4.6 }, products: 8046, total: 12546 });
    const patch = addPaintKit(room, { ...selection(offer), scope: top })!;
    expect(patch.wallMaterialId).toBeUndefined();
    expect(patch.ceilingPaintId).toBe(code('68950'));
    expect(whiteTarget({ ...room, ...patch }, false).ceiling).toBe(0);
    for (const d of [
      { ...room, wallMaterialId: code('65217') },
      { ...room, wallFinish: 'tiles' as const },
      { ...room, priceOverrides: { 'legacy-sciany-paint': 25 } },
      { ...room, wallMaterialOverrides: { north: code('65217') } },
    ]) {
      expect(whiteTarget(d, false).wall).toBe(0);
      expect(addPaintKit(d, pick)).toBeUndefined();
    }
    expect(whiteTarget(saved, false).area).toBe(0);
    expect(addPaintKit(saved, pick)).toBeUndefined();
    expect(addPaintKit({ ...room, lengthM: 6.1 }, pick)).toBeUndefined();
    expect(addPaintKit(room, { ...pick, paintId: code('75014') })).toBeUndefined();
  });
  it('jedno cofnięcie usuwa cały wybór, odczyt zachowuje jedną pozycję farby i wycenę zamówienia', () => {
    const result = reduceEditor(createEditorState(room), { type: 'addPaintKit', base: room, pick });
    const plan = parseDesign(serializeDesign(currentDesign(result)))!;
    expect(plan.goods).toHaveLength(3);
    expect(plan).toMatchObject({ wallMaterialId: code('108326'), ceilingPaintId: code('108326') });
    expect(currentDesign(reduceEditor(result, { type: 'undo' }))).toEqual({
      ...room,
      updatedAt: expect.any(String),
    });
    expect(order([plan])).toMatchObject({
      subtotal: 12545,
      delivery: { grosze: 4500, paintCityAt: '2027-01-02' },
    });
    const txt = shoppingText(buildOrders([plan], cfg, [], [], now), cfg);
    expect(txt).toContain('transport miejski');
    expect(txt).toContain('Dekoral');
    expect(order([{ ...plan, lengthM: 6.8 }])?.subtotal).toBe(20544);
  });
  it('w łazience stosuje wyłącznie warianty do wilgotnych pomieszczeń, a przy dwóch pokojach jedną opłatę', () => {
    const result = paintOffers(bath, scope, {}, cfg);
    expect(result.offers).toHaveLength(1);
    const [offer] = result.offers;
    expect(offer.choices!.map((p) => p.sku)).toEqual(['41216', '75014']);
    expect(offer).toMatchObject({ products: 13497, total: 17997 });
    const second = { ...bath, ...addPaintKit(bath, selection(offer)) };
    expect(order([saved, second])).toMatchObject({ subtotal: 26042, delivery: { grosze: 4500 } });
  });
  it('powiązuje 35 puszek z kartami sklepu, danymi technicznymi, cenami i wyszukiwaniem', () => {
    expect(WHITE_PAINTS).toHaveLength(35);
    expect(new Set(WHITE_PAINTS.map((c) => c.sku)).size).toBe(35);
    const cans = whiteChoices(room, mm, whiteTarget(room, false));
    expect(cans).toHaveLength(35);
    for (const c of WHITE_PAINTS) {
      expect(c.spec).toMatch(/^https:\/\//);
      expect(c.image).toMatch(/^https:\/\//);
      expect(cans.find((p) => p.sku === c.sku)?.product).toMatchObject({
        sourceUrl: c.sourceUrl,
        canLiters: c.liters,
        packagePricePLN: c.value,
        coverageM2PerLiter: c.coverage,
      });
    }
    expect(searchLocalGoods('farba śnieżka ultra biel', mm)).toHaveLength(3);
    expect(searchLocalGoods('3685591')[0].id).toBe('store:merkurymarket:167873');
  });
  it('pokazuje obniżkę za tę samą puszkę i za wszystkie puszki, także w eksporcie', () => {
    const [o] = paintOffers(room, scope, {}, cfg, { merkurymarket: code('65217') }).offers;
    const can = o.paint!;
    expect(can).toMatchObject({ sku: '65217', count: 2, amount: 28998 });
    const url = can.product.sourceUrl;
    expect(paintPriceChange(url, 'pusz.', 144.99, 2)).toMatchObject({
      delta: -500,
      total: -1000,
      priorValue: 149.99,
    });
    expect(paintPriceChange(url, 'l', 144.99, 2)).toBeUndefined();
    expect(
      purchaseFacts({ url, unit: 'pusz.', quantity: 2, finishId: code('65217'), observedPLN: 44.99 }).history
    ).toBe('');
    const plan = { ...room, ...addPaintKit(room, selection(o)) };
    expect(shoppingText(buildOrders([plan], cfg, [], [], now), cfg).replace(/\s+/g, ' ')).toMatch(
      /Taniej o 5,00 zł.*10,00 zł mniej/
    );
  });
});
describe('Transport miejski z farbą', () => {
  it('odtwarza każdą sumę brutto przy każdej pozycji cennika miast', () => {
    expect(new Set(PAINT_CITIES).size).toBe(20);
    expect(PAINT_CITY_ORDERS).toHaveLength(59);
    const keys = new Set<string>();
    for (const b of PAINT_CITY_ORDERS) {
      const parts = b.products.map((row) => {
        const paint = WHITE_PAINTS.find((p) => p.sku === row.sku);
        const card = PAINT_CARDS.find((p) => p.store === mm && p.sku === row.sku)!;
        const c = paint ?? card;
        expect(c.value).toBe(row.unitPLN);
        return {
          sku: c.sku,
          url: c.sourceUrl,
          quantity: row.quantity,
          unit: paint ? 'pusz.' : card.unit,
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
      expect(subtotal + 4500).toBe(Math.round(b.totalPLN * 100));
      expect(groupDelivery(mm, subtotal, false, cfg, parts.reverse(), now)).toMatchObject({
        grosze: 4500,
        area: 'Kraków',
        paintCityAt: b.fetchedAt,
      });
      for (const city of PAINT_CITIES)
        expect(cityPaintDelivery(parts, subtotal, city, now).grosze).toBe(4500);
    }
    expect(keys.size).toBe(PAINT_CITY_ORDERS.length);
  });
  it('nie przenosi ceny transportu na inne ilości, kody, towary, ceny ręczne ani po terminie', () => {
    const item = {
      sku: '108326',
      url: market.paint!.product.sourceUrl,
      unit: 'pusz.',
      amount: 7999,
      quantity: 1,
    };
    expect(groupDelivery(mm, 7999, false, cfg, [item], now).grosze).toBe(4500);
    for (const diff of [
      { sku: '68948' },
      { quantity: 3 },
      { url: 'https://example.org/' },
      { unit: 'l' },
      { entered: true },
      { conflict: true },
      { amount: 8000 },
      { outsideOffer: true },
    ]) {
      expect(groupDelivery(mm, 7999, false, cfg, [{ ...item, ...diff }], now).grosze).toBeUndefined();
    }
    for (const postcode of ['00-002', '30-000', '30-020'])
      expect(groupDelivery(mm, 7999, false, { postcode }, [item], now).grosze).toBeUndefined();
    expect(groupDelivery(mm, 7999, true, cfg, [item], now).grosze).toBeUndefined();
    expect(
      groupDelivery(mm, 7999, false, cfg, [item, { ...item, sku: 'other' }], now).grosze
    ).toBeUndefined();
    expect(groupDelivery(mm, 7999, false, cfg, [item], now + 31 * 86400000).reason).toBe('expired');
  });
});
