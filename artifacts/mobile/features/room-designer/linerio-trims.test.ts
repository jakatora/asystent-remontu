import { describe, expect, it } from 'vitest';
import { linerioTrims } from '@/data/designer-linerio';
import { TRIM_BASKETS } from '@/data/designer-trim-delivery';
import type { RoomDesign } from '@/types/room-designer';
import { groupDelivery } from './designer-delivery';
import { createRoomDesign } from './factory';
import { FINISH_CATALOG, getFinishProduct } from './finish-catalog';
import { trimProfile, trimScope, trimQuotes } from './linerio-trims';
import { asShopGood, barcode, supplementalHits } from './local-shop';
import { parseProductLink } from './product-link';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { estimateRoomCost } from './room-cost';
import { buildOrders, shoppingText } from './room-orders';
import { parseDesign, serializeDesign } from './serialize';
import { searchLocalGoods } from './shop-browser';

const now = Date.parse('2027-01-02T13:06:06Z');
const dest = { postcode: '00-002', now, shareTools: false, pickup: false };
const expired = Date.parse('2027-02-01T10:00:00Z');
const panel = getFinishProduct('finish:store:merkurymarket:106004')!;
const room: RoomDesign = {
  ...createRoomDesign({
    roomType: 'lazienka',
    heightM: 2.6,
    widthM: 2.2,
    lengthM: 2.6,
    withStarterLayout: false,
  }),
  items: [],
  openings: [],
};
const d = currentDesign(
  reduceEditor(createEditorState(room), { type: 'setWallMaterial', wall: 'east', materialId: panel.id })
);
const scope = trimScope(d, panel)!;
const both = ['left', 'right'] as const;

describe('Listwy wykończeniowe do Linerio', () => {
  it('wyszukuje rzeczywiste karty po kolorze, zastosowaniu, numerze artykułu i EAN bez kopiowania cen', () => {
    expect(linerioTrims).toHaveLength(55);
    expect(new Set(linerioTrims.map((c) => c.sourceUrl)).size).toBe(55);
    expect(linerioTrims.filter((c) => c.value != null)).toHaveLength(47);
    for (const c of linerioTrims) {
      const g = asShopGood(parseProductLink(c.sourceUrl)!);
      expect(g).toMatchObject({
        url: c.sourceUrl,
        unit: 'szt.',
        image: c.image,
        kind: 'material',
        id: 'store:' + c.store + ':' + c.sku,
      });
      expect(g.price).toBe(c.value);
      if (c.ean) expect(barcode(c.sourceUrl)).toBe(c.ean);
    }
    const pair = searchLocalGoods('5905952270523');
    expect(pair).toHaveLength(2);
    expect(pair.find((x) => x.url?.includes('bricomarche'))!.price).toBeUndefined();
    expect(pair.find((x) => x.url?.includes('castorama'))!.price).toBe(39.98);
    const left = searchLocalGoods('5600284');
    expect(left.map((g) => g.id)).toEqual(['store:merkurymarket:106062']);
    expect(searchLocalGoods('lewa listwa do lameli mocca')).toContainEqual(left[0]);
    expect(supplementalHits('lewa listwa do lameli mocca').some((g) => g.url === left[0].url)).toBe(true);
    expect(searchLocalGoods('listwy do lameli')).toHaveLength(55);
  }, 15000);
  it('dobiera tylko właściwe serie, kolory oraz grubości, także dla zakupów w innej sieci', () => {
    const compatible = FINISH_CATALOG.filter(trimProfile);
    expect(compatible).toHaveLength(31);
    expect(new Set(compatible.map((p) => p.id.split(':')[2])).size).toBe(4);
    for (const p of compatible) {
      const profile = trimProfile(p)!;
      expect(profile.panel.name).not.toMatch(/black|czarn/i);
      for (const c of profile.cards) {
        expect(c.colour).toBe(profile.colour);
        expect(c.depthMm).toBe(profile.series === 'L' ? 21 : 12);
        expect(
          c.series === 'SM' ? c.mode === 'rail' && profile.series !== 'L' : c.series === profile.series
        ).toBe(true);
      }
    }
    expect(trimProfile({ ...panel, tileWM: 0.31 })).toBeUndefined();
    expect(trimProfile(getFinishProduct('finish:store:merkurymarket:150634')!)).toBeUndefined();
    expect(trimScope(room, panel)).toBeUndefined();
  });
  it('liczy wyłącznie odsłonięte końce i oddzielne odcinki poziome, nie odejmuje szerokości złącza od paneli', () => {
    expect(scope.measure.packages).toBe(19);
    expect(trimQuotes(d, scope, both, [])).toEqual([]);
    expect(trimQuotes(d, scope, [], [0])).toEqual([]);
    expect(trimQuotes(d, scope, ['right'], [0]).find((o) => o.store === 'bricomarche')?.lines).toHaveLength(
      1
    );
    expect(trimQuotes(d, scope, both, [0]).some((o) => o.store === 'bricomarche')).toBe(false);
    const large = { ...d, widthM: 2.66, heightM: 2.66 };
    const high = trimScope(large, panel)!;
    expect(high.available).toEqual(['top', 'bottom']);
    expect(trimQuotes(large, high, both, [0])).toEqual([]);
    expect(trimQuotes(large, high, ['top', 'bottom'], [0])[0].lines[0].quantity).toBe(4);
    const l: RoomDesign = { ...d, shape: 'l', cutout: { corner: 'ne', lengthM: 0.6, widthM: 0.7 } };
    const two = trimScope(l, panel)!;
    expect(two.runs.map((r) => r.mm)).toEqual([700, 1500]);
    const partial = trimQuotes(l, two, ['left', 'top', 'bottom'], [0, 0])[0];
    expect(partial.lines.map((l) => l.quantity)).toEqual([1, 2]);
    expect(trimQuotes(l, two, ['top', 'bottom'], [0, 1])[0].lines[0].quantity).toBe(4);
    const niche: RoomDesign = {
      ...d,
      shape: 'niche',
      niche: { wall: 'east', offsetM: 0.6, widthM: 0.9, depthM: 0.4 },
    };
    const three = trimScope(niche, panel)!;
    expect(three.runs.map((r) => r.mm)).toEqual([600, 900, 700]);
    expect(trimQuotes(niche, three, ['left'], [0, 2])[0].lines[0].quantity).toBe(2);
  });
  it('porównuje pełny zestaw, oddziela brak kosztu wysyłki i stosuje tańszy transport lokalny', () => {
    expect(trimQuotes(d, scope, both, [0])[0]).toMatchObject({
      store: 'castorama',
      amount: 7496,
      total: 178401,
      width: 63,
    });
    const [market, other] = trimQuotes(d, scope, both, [0], dest);
    expect(market).toMatchObject({
      store: 'merkurymarket',
      amount: 7990,
      goods: 170905,
      shipping: 24900,
      final: 203795,
      width: 63,
    });
    expect(other.final).toBeUndefined();
    expect(other.charges.map((q) => [q.shop, q.grosze])).toEqual([
      ['castorama', undefined],
      ['merkurymarket', 24900],
    ]);
    expect(trimQuotes(d, scope, both, [0], { ...dest, postcode: '30-001' })[0].final).toBe(183395);
    expect(trimQuotes(d, scope, both, [0], { ...dest, now: expired }).some((o) => o.final != null)).toBe(
      false
    );
    expect(trimQuotes(d, scope, ['top', 'bottom'], [0], dest)[0]).toMatchObject({
      amount: 6990,
      shipping: undefined,
    });
  });
  it('zachowuje koszyk i cenę po zapisie, nie dodaje tych samych sztuk z drugiego sklepu', () => {
    let state = createEditorState(d);
    const lines = trimQuotes(d, scope, both, [0], dest)[0].lines;
    for (const line of lines) state = reduceEditor(state, { type: 'setGood', good: line.next! });
    const saved = parseDesign(serializeDesign(currentDesign(state)))!;
    expect(saved.goods).toHaveLength(2);
    const ids = saved.goods!.map((g) => g.id);
    expect(estimateRoomCost(saved).lines.filter((l) => ids.includes(l.id))).toHaveLength(2);
    const basket = buildOrders([saved], dest, [], [], now);
    const order = basket.orders.find((o) => o.store === 'merkurymarket')!;
    expect(order.subtotal).toBe(178895);
    expect(order.delivery).toMatchObject({ trimBasket: true, grosze: 24900 });
    expect(order.label).toContain('przelewem tradycyjnym');
    expect(shoppingText(basket, dest)).not.toContain(dest.postcode);
    expect(
      trimQuotes(saved, scope, both, [0], dest)
        .flatMap((o) => o.lines)
        .every((l) => l.existing === 1 && !l.next)
    ).toBe(true);
    const undo = currentDesign(reduceEditor(state, { type: 'undo' }));
    expect(trimQuotes(undo, scope, both, [0], dest)[0].lines.map((l) => l.remaining)).toEqual([0, 1]);
    const ownPrice = { ...saved, priceOverrides: { [ids[0]]: 33.5 } };
    const edited = trimQuotes(ownPrice, scope, both, [0], dest).find((o) => o.store === 'merkurymarket')!;
    expect(edited.amount).toBe(7345);
    expect(edited.final).toBeUndefined();
  });
  it('odtwarza każdy komplet z pomiaru dla 17 modeli, łącznie z L-Line o grubości 21 mm', () => {
    const sets = TRIM_BASKETS.filter((b) => b.products.some((p) => p.quantity === 19));
    expect(sets).toHaveLength(17);
    for (const observed of sets) {
      const sku = observed.products.find((p) => p.quantity === 19)!.sku;
      const p = getFinishProduct('finish:store:merkurymarket:' + sku)!;
      const selected = currentDesign(
        reduceEditor(createEditorState(room), { type: 'setWallMaterial', wall: 'east', materialId: p.id })
      );
      const proposal = trimQuotes(selected, trimScope(selected, p)!, both, [0], dest).find(
        (o) => o.store === 'merkurymarket'
      )!;
      expect(proposal.final).toBe(Math.round(observed.totalPLN * 100));
      expect(proposal.lines.map((l) => l.card.sku).sort()).toEqual(
        observed.products
          .filter((c) => c.quantity === 1)
          .map((c) => c.sku)
          .sort()
      );
    }
  });
  it('stosuje potwierdzone koszyki tylko przy zgodnej liczbie, zawartości i kwocie', () => {
    expect(TRIM_BASKETS).toHaveLength(136);
    for (const entry of TRIM_BASKETS) {
      const parcels = entry.products.map(({ sku, quantity, unitPLN }) => ({
        sku,
        quantity,
        unit: 'szt.',
        amount: quantity * Math.round(unitPLN * 100),
      }));
      const subtotal = parcels.reduce((s, p) => s + p.amount, 0);
      const q = groupDelivery('merkurymarket', subtotal, false, dest, parcels, now);
      expect(q.grosze).toBe(Math.round(entry.value * 100));
      expect(q.grosze! + subtotal).toBe(Math.round(entry.totalPLN * 100));
    }
    const single = { sku: '106062', quantity: 1, unit: 'szt.', amount: 3995 };
    const quote = (patch: Partial<typeof single>, postcode = dest.postcode, seller?: string) =>
      groupDelivery(
        'merkurymarket',
        patch.amount ?? single.amount,
        false,
        { postcode },
        [{ ...single, ...patch }],
        now,
        seller
      );
    expect(quote({}).grosze).toBe(3999);
    for (const patch of [{ amount: 3994 }, { unit: 'm' }, { quantity: 2, amount: 7990 }, { quantity: 181 }])
      expect(quote(patch).grosze).toBeUndefined();
    expect(quote({}, '00-000').grosze).toBeUndefined();
    expect(quote({}, dest.postcode, 'inny').grosze).toBeUndefined();
    const wrong = [
      single,
      { ...single, sku: '106063' },
      { ...single, sku: '106004', quantity: 20, amount: 179900 },
    ];
    expect(groupDelivery('merkurymarket', 187890, false, dest, wrong, now).grosze).toBeUndefined();
  });
});
