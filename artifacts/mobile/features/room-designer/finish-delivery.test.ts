import { describe, it, expect } from 'vitest';
import { LM_HOME_DELIVERY } from '@/data/designer-lm-delivery';
import { createRoomDesign } from './factory';
import { quoteSelection } from './surface-measure';
import { compareFinishes } from './compare-finishes';
import { filterFinishCatalog, getFinishProduct, FINISH_CATALOG } from './finish-catalog';
import { quoteFinishShipment, sortFinishDelivery, compareSampleOrders } from './finish-delivery';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { buildOrders, shoppingText } from './room-orders';
import { isWithdrawn } from './withdrawn-products';
import { productCondition, sellerFor, storeCondition } from './cartons';
import { serializeDesign } from './serialize';

const now = Date.parse('2027-01-02T08:00:00Z');
const city = { postcode: '30-001', now };
const national = { postcode: '00-002', now };
const ambiguous = { postcode: '30-020', now };
const expired = { ...city, now: Date.parse('2027-02-02T00:00:00Z') };
const room = createRoomDesign({ roomType: 'lazienka', withStarterLayout: false, lengthM: 2.6, widthM: 2.2 });
const dark = 'solace-black-60',
  alternate = 'tile:store:merkurymarket:108329';
const direct = 'leroy-toronto-60',
  partner = 'tile:store:leroymerlin:97094202';
const card = (id: string) => getFinishProduct(id)!;
const examples = { ...room, finishSamples: { floor: [dark, alternate] } };
const choices = (r: typeof room = examples) => compareFinishes(r, 'floor', 'all');
const shower = filterFinishCatalog({ appliesTo: 'floor', roomType: 'lazienka', query: 'czarna płytka' });

describe('Finish catalog by shipping destination', () => {
  it('orders a measured quantity with reserve and sorts known estimates above offers without rates', () => {
    const input = quoteSelection(room, 'floor', 'all', shower, true);
    const original = input.map((r) => r.product.id);
    const list = sortFinishDelivery(input, city);
    expect(list.complete).toBeGreaterThanOrEqual(24);
    expect(list.complete).toBeLessThan(input.length);
    expect(list.fees.get(dark)).toMatchObject({ total: 82980, delivery: { grosze: 4500, reason: 'area' } });
    const prices = list.listing.map((r) => list.fees.get(r.product.id)?.total ?? Infinity);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
    expect(input.map((r) => r.product.id)).toEqual(original);
    const unknown = sortFinishDelivery(input, national);
    expect(unknown.fees.get(dark)).toMatchObject({
      total: 90380,
      delivery: { reason: 'courier', grosze: 11900, tile: { packs: 5 } },
    });
    expect(unknown.listing.at(-1)?.qty.totalPLN).toBeNull();
    expect(unknown.fees.get('brico-toronto-60')?.total).toBeUndefined();
  });

  it('changes the ranking when only one order crosses the free shipping threshold', () => {
    const edited = { ...room, priceOverrides: { [dark]: 400, [alternate]: 400.01 } };
    const offers = quoteSelection(edited, 'floor', 'all', [card(dark), card(alternate)], true);
    expect(offers.map((o) => o.qty.packages)).toEqual([5, 5]);
    const sorted = sortFinishDelivery(offers, city);
    expect(sorted.listing[0].product.id).toBe(alternate);
    expect(sorted.fees.get(alternate)?.total).toBe(200005);
    expect(sorted.fees.get(dark)?.total).toBe(204500);
    expect(sortFinishDelivery(offers, { ...ambiguous, area: 'małopolskie' }).listing[0].product.id).toBe(
      dark
    );
    expect(sortFinishDelivery(offers, ambiguous).complete).toBe(0);
    expect(sortFinishDelivery(offers, expired).complete).toBe(0);
    for (const n of [0, 0.5, -1, Infinity])
      expect(quoteFinishShipment(card(dark), n, 77, city).total).toBeUndefined();
    for (const value of [0, null, NaN, -1])
      expect(quoteFinishShipment(card(dark), 3, value, city).total).toBeUndefined();
  });

  it('matches the primary home shipping offer to an active tile URL and the correct seller', () => {
    const tiles = new Map(FINISH_CATALOG.map((t) => [t.sourceUrl, t]));
    expect(new Set(LM_HOME_DELIVERY.map((t) => t.sku)).size).toBe(LM_HOME_DELIVERY.length);
    expect(LM_HOME_DELIVERY.length).toBeGreaterThanOrEqual(124);
    for (const t of LM_HOME_DELIVERY) {
      expect(t.sourceUrl.endsWith('-' + t.sku + '.html')).toBe(true);
      const tile = tiles.get(t.sourceUrl)!;
      expect(tile).toBeDefined();
      expect(isWithdrawn(t.sourceUrl)).toBe(false);
      expect(t.seller).toBe(sellerFor(t.sourceUrl) ?? 'LEROY MERLIN');
      const rate = quoteFinishShipment(tile, 3, tile.packagePricePLN! * 3, national);
      expect(rate.from?.value).toBe(t.value);
      expect(rate.total).toBeUndefined();
      expect(rate.delivery.grosze).toBeUndefined();
    }
  });

  it('treats a home rate from zero as a hint only and expires the rate separately from the product', () => {
    const promo = card('tile:store:leroymerlin:92719971');
    expect(quoteFinishShipment(promo, 2, 277.18, city).from?.value).toBe(0);
    expect(quoteFinishShipment(promo, 2, 277.18, city).total).toBeUndefined();
    expect(quoteFinishShipment(promo, 2, 277.18, expired).from).toBeUndefined();
    expect(quoteFinishShipment(card(partner), 2, 273.98, ambiguous).from).toBeUndefined();
    const url = card(partner).sourceUrl;
    expect(storeCondition(url, now)).toContain('Wysyłka od 119,99');
    expect(storeCondition(url, expired.now)).toBe(productCondition(url));
    expect(productCondition(url)).toBe('Tylko online · Mexen PL');
    expect(storeCondition(card(direct).sourceUrl, now)).toContain('Wysyłka od 99,00');
  });

  it('keeps new partner orders separate from the chain and does not add advertised minima to the basket', () => {
    const mk = card('tile:store:leroymerlin:71434750');
    const config = { ...city, pickup: false, shareTools: false };
    const goods = [mk, card(direct), card(partner)].map((t) => ({
      id: t.id.slice(5),
      name: t.namePl,
      url: t.sourceUrl,
      quantity: 3,
      unit: 'opak.',
      kind: 'material' as const,
      price: t.packagePricePLN,
    }));
    const cart = buildOrders([{ ...room, goods }], config, [], [], now);
    expect(
      cart.orders
        .filter((o) => o.store === 'leroymerlin')
        .map((o) => o.seller ?? 'sieć')
        .sort()
    ).toEqual(['Mexen PL', 'NEXTERIO', 'sieć']);
    expect(cart.shipping).toBe(0);
    expect(cart.final).toBeUndefined();
    expect(shoppingText(cart, config)).toContain('Leroy Merlin · NEXTERIO');
    expect(shoppingText(cart, config)).not.toContain('Szacunek z dostawą');
  });
});

describe('Delivery across room samples', () => {
  it('combines the wall and floor once and applies the threshold once per seller', () => {
    const walls = currentDesign(
      reduceEditor(createEditorState(examples), { type: 'setWallMaterial', materialId: dark })
    );
    const owned = choices(walls)[0]
      .budget.lines.filter((l) => l.id.startsWith('supply-'))
      .map((l) => l.id);
    const r = { ...walls, ownedItemIds: owned };
    const before = serializeDesign(r);
    const samples = choices(r);
    const [a, b] = compareSampleOrders(samples, city);
    expect(samples[0].line!.quantity).toBeGreaterThan(samples[0].qty.packages);
    expect(a.shipment?.total).toBe(a.cart.final);
    expect(b.shipment?.delivery.grosze).toBe(4500);
    expect(b.cart.shipping).toBe(0);
    expect(a.extra).toBe(0);
    expect(b.extra).toBe(b.cart.final! - a.cart.final!);
    expect(b.extra).toBeGreaterThan(0);
    const [same, mixed] = compareSampleOrders(samples, national);
    expect(same.cart.final).toBe(341516);
    expect(same.extra).toBe(0);
    expect(mixed.cart.final).toBe(343460);
    expect(mixed.extra).toBe(1944);
    expect(serializeDesign(r)).toBe(before);
  });

  it('withholds savings when a store fee or product is unknown even with a priced finish', () => {
    const samples = choices({ ...examples, finishSamples: { floor: [dark, direct, 'brico-toronto-60'] } });
    const result = compareSampleOrders(samples, city);
    expect(result[0].shipment?.total).toBe(82980);
    expect(result[0].cart.unknown).toBeGreaterThan(0);
    expect(result[1].shipment?.from?.value).toBe(99);
    expect(result[2].shipment).toBeUndefined();
    expect(result.every((o) => o.extra == null && o.cart.final == null)).toBe(true);
  });
});
