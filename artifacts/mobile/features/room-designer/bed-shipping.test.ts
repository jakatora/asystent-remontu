import { describe, it, expect } from 'vitest';
import {
  bedModels,
  bedQuotes,
  partByKey,
  bestKit,
  priceSet,
  manualBedroom,
  compareQuotes,
} from './bed-products';
import { createRoomDesign, createPlacedItem } from './factory';
import { candidateForCard } from './store-furniture';
import { asShopGood, supplementalHits } from './local-shop';
import { parseProductLink } from './product-link';
import { buildOrders, shoppingText } from './room-orders';
import { groupDelivery } from './designer-delivery';
const now = Date.parse('2027-01-03T12:00:00+01:00');
const pl = { postcode: '00-002', now },
  city = { postcode: '30-001', now };
const room = createRoomDesign({ roomType: 'sypialnia', widthM: 4, lengthM: 5, withStarterLayout: false });
const bed = bedModels.get('store:merkurymarket:237969')!;
const base = { width: 160, length: 200 };
const mattress = 'store:merkurymarket:186538',
  support = 'store:merkurymarket:111819';
const allMK = { ...base, mattress, support };
const bonni = bedModels.get('store:castorama:5903855109148')!;
const box = { unit: 'szt.', sku: '237969', quantity: 1 };
const options = { ...pl, pickup: false, shareTools: false };
describe('Comparing complete bedroom sets with delivery', () => {
  it('includes exact rates by item and seller without promising a zero price for unknown rates', () => {
    const all = [...bedModels.values()];
    const quotes = bedQuotes(room, all, pl);
    const sorted = [...quotes.values()].sort(compareQuotes);
    const tao = quotes.get(bed.sourceUrl)!;
    expect(tao).toMatchObject({ total: 3057, shipping: 198, deliveredTotal: 3255 });
    expect(tao.parcels?.map((p) => p.fee.reason).sort()).toEqual(['bulky', 'free']);
    expect(tao.choice.mattress).toBe('store:castorama:5903631115776');
    expect(sorted[0].deliveredTotal).toBeGreaterThan(0);
    expect(sorted.at(-1)?.deliveredTotal).toBeUndefined();
    expect(quotes.get(bonni.sourceUrl)).toMatchObject({ total: 3299, shipping: 0, deliveredTotal: 3299 });
    expect(bonni.value! - bonni.priorValue!).toBe(140);
    expect(
      quotes.get(bedModels.get('store:leroymerlin:70027674')!.sourceUrl)?.deliveredTotal
    ).toBeUndefined();
  });
  it('allows a more expensive mattress if it crosses a local free shipping threshold', () => {
    const r = { ...room, priceOverrides: { [mattress]: 500 } },
      fixed = { ...base, support: 'owned' };
    expect(bestKit(r, bed, 1510, false, fixed)?.total).toBe(1989);
    const better = bestKit(r, bed, 1510, false, fixed, city)!;
    expect(better.choice).toMatchObject({ mattress, support: 'owned' });
    expect(better.deliveredTotal).toBe(2010);
    expect(bestKit(r, bed, 1510, false, fixed, pl)?.deliveredTotal).toBe(2088);
    expect(bestKit(r, bed, 1510, false, better.choice, pl)?.deliveredTotal).toBe(2208);
  });
  it('uses the single-order local tariff, per-piece nationwide rates and excludes owned items', () => {
    expect(priceSet(room, bed, 2299, false, allMK, pl)).toMatchObject({
      total: 3217,
      shipping: 297,
      deliveredTotal: 3514,
    });
    expect(priceSet(room, bed, 2299, false, allMK, city)).toMatchObject({
      shipping: 0,
      deliveredTotal: 3217,
    });
    expect(priceSet({ ...room, ownedItemIds: [support] }, bed, 2299, true, allMK, pl)).toMatchObject({
      total: 639,
      shipping: 99,
      deliveredTotal: 738,
    });
    expect(priceSet(room, bed, 0, false, allMK, pl).shipping).toBe(297);
    expect(groupDelivery('merkurymarket', 200000, false, city, [box], now).grosze).toBe(4500);
    expect(groupDelivery('merkurymarket', 200001, false, city, [box], now).grosze).toBe(0);
    expect(groupDelivery('merkurymarket', 800000, false, pl, [{ ...box, quantity: 4 }], now).grosze).toBe(
      39600
    );
  });
  it('does not silently use city rates outside an explicit area or after expiry', () => {
    const fee = (code: string, area?: string, t = now) =>
      groupDelivery('merkurymarket', 250000, false, { postcode: code, area }, [box], t);
    expect(fee('30-020').reason).toBe('choose');
    expect(fee('30-020', 'Kraków').grosze).toBe(0);
    expect(fee('30-020', 'małopolskie').grosze).toBe(9900);
    expect(fee('22-400', 'Zamość').reason).toBe('bulky');
    expect(fee('30-0').grosze).toBeUndefined();
    expect(fee(pl.postcode, undefined, now + 31 * 86400000).reason).toBe('expired');
    expect(
      groupDelivery(
        'castorama',
        329900,
        false,
        pl,
        [{ ...box, sku: bonni.sku }],
        now + 31 * 86400000,
        bonni.seller
      ).reason
    ).toBe('expired');
    for (const p of [
      { ...box, sku: '12345' },
      { ...box, unit: 'm²' },
      { ...box, quantity: 0.5 },
    ])
      expect(groupDelivery('merkurymarket', 222222, false, pl, [box, p], now).grosze).toBeUndefined();
    for (const s of ['Other', bonni.seller])
      expect(
        groupDelivery('castorama', 350000, false, pl, [{ ...box, sku: bonni.sku }, box], now, s).grosze
      ).toBeUndefined();
  });
  it('matches joint orders, including multi-room quantities and explicit free shipping', () => {
    const quote = bedQuotes(room, [bed], pl).get(bed.sourceUrl)!;
    const item = {
      ...createPlacedItem('bed', 2, 2),
      widthM: 1.666,
      depthM: 2.08,
      model: candidateForCard(bed).model,
      bedding: quote.choice,
    };
    const r = { ...room, items: [item] };
    const one = buildOrders([r], options, undefined, [], now);
    // The standard room also contains unpriced finishes, outside this set.
    const sellers = one.orders.filter((o) =>
      o.lines.some((l) => [bed.sku, '5903631115776', '111819'].includes(l.sku ?? ''))
    );
    expect(sellers.map((s) => s.delivery.reason).sort()).toEqual(['bulky', 'free']);
    expect(one.unknown).toBeGreaterThan(0);
    expect(one.shipping).toBe(19800);
    expect(shoppingText(one, options)).toContain('Darmowa dostawa');
    const two = buildOrders([r, { ...r, id: 'room-2' }], options, undefined, [], now);
    expect(two.shipping).toBe(39600);
    expect(
      buildOrders([r, { ...r, id: 'room-2' }], { ...options, ...city }, undefined, [], now).shipping
    ).toBe(0);
  });
  it('keeps cards with dubious dimensions searchable and out of auto-fitting', () => {
    expect(manualBedroom.size).toBeGreaterThan(50);
    for (const [key, p] of manualBedroom) {
      const x = asShopGood(parseProductLink(p.sourceUrl)!);
      expect(x.price).toBe(p.value);
      expect(x.image).toBe(p.image);
      expect(partByKey(key)).toBeUndefined();
      expect(bedModels.has(key)).toBe(false);
    }
    expect(supplementalHits('5907854113427').some((x) => x.store === 'castorama')).toBe(true);
  });
});
