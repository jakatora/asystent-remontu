import { describe, expect, it } from 'vitest';
import type { RoomDesign } from '@/types/room-designer';
import { previewFinishes } from './compare-finishes';
import type { ShoppingItem } from '@/types/domain';
import { purchaseKey, shoppingLinesFromCost } from './cost-export';
import { fillEstimate, gapProducts, gapSurface, clinkerPreview, wallOptionForQuery } from './estimate-gaps';
import { createRoomDesign } from './factory';
import { getFinishProduct } from './finish-catalog';
import { asShopGood, supplementalHits } from './local-shop';
import { parseProductLink } from './product-link';
import { estimateRoomCost } from './room-cost';
import { buildOrders } from './room-orders';
import { parseDesign, serializeDesign } from './serialize';
import { searchLocalGoods } from './shop-browser';
import { toolKit } from './tool-kit';

import { clinkerCard, clinkerEligible, clinkerMix } from './clinker';
import { homeDeliveryFrom } from './cartons';
import { CLINKER_PACKS, CLINKER_THICKNESS_MM } from '@/data/designer-clinker';
import { isClinkerSupply, clinkerId } from './wall-supplies';
const room = () => createRoomDesign({ roomType: 'pokoj', withStarterLayout: true });
const tile = (sku: string) => getFinishProduct('tile:store:merkurymarket:' + sku)!;
const p = tile('9963');
const paint = 'legacy-sciany-paint',
  mount = 'wall-mount-' + p.id;
const apply = (d: RoomDesign, product = p) =>
  fillEstimate(d, [{ lineId: paint, materialId: product.id, clinkerJoint: 8 }])!;
const surface = (d: RoomDesign) => gapSurface(d, estimateRoomCost(d).lines.find((l) => l.id === paint)!)!;
const supplies = (d: RoomDesign) => estimateRoomCost(d).lines.filter((l) => isClinkerSupply(l.id));
const shipping = { pickup: false, postcode: '30-001', shareTools: false };
const saved = (d: RoomDesign) => parseDesign(serializeDesign(d))!;
const small = asShopGood(parseProductLink(CLINKER_PACKS.find((c) => c.sku === '82616759')!.sourceUrl)!);
const north = (jointMm: number, grout: 'grey' | 'sand' = 'grey') =>
  previewFinishes(
    { ...room(), wallTileGrid: { jointMm, depthMm: 5, grout, centered: false } },
    'wall',
    'north',
    [p]
  )[0].preview;
const smallId = 'supply-clinker-82616759',
  bigId = 'supply-clinker-82616792';
const primer = 'supply-clinker-40515811',
  glue = 'supply-clinker-43954400';

describe('Klinkier na ścianach w suchym pokoju', () => {
  it('wiąże 31 produktów po adresie, wymiarach i zawartości paczki, również w wyszukiwarce', () => {
    const d = room();
    expect(CLINKER_THICKNESS_MM.size).toBe(31);
    const q = 'płytka klinkierowa';
    expect(wallOptionForQuery(q)).toBe('brick');
    const urls = new Set([...CLINKER_THICKNESS_MM.keys()].map((s) => clinkerCard(tile(s))!.sourceUrl));
    expect(urls.size).toBe(31);
    expect(clinkerCard(tile('5855'))?.thicknessMm).toBe(6.5);
    expect(clinkerCard(p)?.thicknessMm).toBe(8);
    expect(
      new Set(
        gapProducts(d, surface(d), q, 'merkurymarket', undefined, 'brick').map((r) => r.product.sourceUrl)
      )
    ).toEqual(urls);
    for (const results of [searchLocalGoods(q), supplementalHits(q)]) {
      const matches = results.filter((g) => g.url && urls.has(g.url));
      expect(matches).toHaveLength(31);
    }
    expect(clinkerCard({ ...p, piecesPerPack: 32 })).toBeUndefined();
    expect(clinkerCard({ ...p, sourceUrl: tile('9962').sourceUrl })).toBeUndefined();
    expect(clinkerCard({ ...p, tileWM: 0.06 })).toBeUndefined();
  }, 20000);
  it('rozpoznaje 10 kart i nie dolicza początkowej kwoty dostawy do sumy zamówienia', () => {
    expect(CLINKER_PACKS).toHaveLength(10);
    for (const card of CLINKER_PACKS) {
      const g = asShopGood(parseProductLink(card.sourceUrl)!);
      expect(g).toMatchObject({
        name: card.name,
        url: card.sourceUrl,
        image: card.image,
        price: card.value,
        unit: 'szt.',
      });
      expect(homeDeliveryFrom(card.sourceUrl, undefined, Date.parse('2027-01-02T10:00:00Z'))).toMatchObject({
        value: card.fromPLN,
        mode: 'from',
      });
      expect(homeDeliveryFrom(card.sourceUrl, undefined, Date.parse('2027-02-02T10:00:00Z'))).toBeUndefined();
      expect(homeDeliveryFrom(card.sourceUrl, 'Stegu', Date.parse('2027-01-02T10:00:00Z'))).toBeUndefined();
    }
    const cart = buildOrders([apply(room()).design], shipping);
    expect(
      cart.lines
        .filter((l) => l.url?.includes('leroymerlin') && CLINKER_PACKS.some((p) => p.sourceUrl === l.url))
        .reduce((a, l) => a + l.amount!, 0)
    ).toEqual(111635);
    expect(cart.final).toBeUndefined();
  });
  it('wycenia montaż po wyborze spoiny i zachowuje go po ponownym otwarciu', () => {
    const d = room();
    expect(clinkerPreview(d, surface(d), p)).toBeUndefined();
    expect(clinkerPreview(d, surface(d), p, 8)?.delta).toBe(1116.35);
    const plan = apply({ ...d, includeLabor: true });
    expect(plan.changes[0].line).toMatchObject({ quantity: 63, totalPLN: 3136.77 });
    expect(
      plan.cost.lines.some(
        (l) => l.id === mount || l.id === 'robocizna-sciany-tiles' || /Fuga do|Klej Atlas/i.test(l.name)
      )
    ).toBe(false);
    const restored = saved(plan.design);
    expect(restored.wallTileGrid).toMatchObject({ jointMm: 8, depthMm: 5, grout: 'grey' });
    const lines = supplies(restored);
    expect(lines).toHaveLength(3);
    expect(lines).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: bigId, quantity: 9, totalPLN: 733.41 }),
        expect.objectContaining({ id: glue, quantity: 4, totalPLN: 297.96 }),
        expect.objectContaining({ id: primer, quantity: 2, totalPLN: 84.98 }),
      ])
    );
    for (const l of lines)
      expect(shoppingLinesFromCost(restored).filter((i) => i.notes.includes(l.url!))).toHaveLength(1);
    expect(toolKit(restored).map((g) => g.id)).toEqual(expect.arrayContaining(['trowel', 'grout', 'roll']));
  });
  it('nie nadpisuje spoiny, nie zmienia zwykłej glazury ani wyboru ręcznego', () => {
    const d = room(),
      other = north(3, 'sand');
    const plain = { lineId: paint, materialId: p.id };
    expect(fillEstimate(d, [plain])!.cost.lines.find((l) => l.id === mount)?.missing).toBe(true);
    expect(fillEstimate(d, [{ ...plain, clinkerJoint: 10 as 8 }])).toBeUndefined();
    expect(apply(d, getFinishProduct('tile:store:leroymerlin:63167394')!)).toBeUndefined();
    expect(apply({ ...d, wallTileGrid: other.wallTileGrid })).toBeUndefined();
    expect(fillEstimate({ ...d, wallTileGrid: other.wallTileGrid }, [plain])!.design.wallTileGrid).toEqual(
      other.wallTileGrid
    );
    expect(clinkerEligible({ ...other, roomType: 'lazienka' }, p)).toBe(false);
    const deep = { ...other, wallTileGrid: { ...other.wallTileGrid!, depthMm: 7.5 } };
    expect(clinkerEligible(deep, p)).toBe(true);
    expect(clinkerEligible(deep, tile('5816'))).toBe(false);
    expect(clinkerEligible({ ...deep, wallTileGrid: { ...deep.wallTileGrid, depthMm: 9 } }, p)).toBe(false);
    for (const n of [0, 4.2]) {
      const chosen = saved({ ...other, priceOverrides: { [mount]: n } });
      expect(supplies(chosen)).toHaveLength(0);
      expect(estimateRoomCost(chosen).lines.find((l) => l.id === mount)).toMatchObject({
        missing: false,
        unitPricePLN: n,
      });
    }
    expect(apply({ ...d, goods: [{ ...small, unit: 'kg' }] })).toBeUndefined();
  });
  it('dobiera najtańsze opakowania 2 i 5 kg w czterech kolorach, także dla cen własnych', () => {
    for (const tone of ['light', 'grey', 'sand', 'graphite'] as const) {
      const options = CLINKER_PACKS.filter((c) => c.part === 'grout' && c.tone === tone);
      const a = options.find((c) => c.part === 'grout' && c.kg === 2)!,
        b = options.find((c) => c.part === 'grout' && c.kg === 5)!;
      for (const [x, y] of [
        [4099, 8149],
        [2000, 5500],
        [2000, 5000],
        [0, 3500],
        [6200, 0],
      ]) {
        const d = { ...room(), priceOverrides: { [clinkerId(a)]: x / 100, [clinkerId(b)]: y / 100 } };
        for (let g = 0; g <= 350; g += 1) {
          let expected = Infinity;
          for (let bags = 0; bags <= Math.ceil(g / 50); bags++)
            expected = Math.min(expected, bags * y + Math.max(0, Math.ceil((g - 50 * bags) / 20)) * x);
          const mix = clinkerMix(g / 10, tone, d);
          if (
            mix.cost !== expected ||
            mix.choices.some((c) => c.offer.part !== 'grout' || c.offer.tone !== tone)
          )
            throw Error([g, tone, x, y].join(','));
        }
      }
    }
  });
  it('łączy zapotrzebowanie wielu pomieszczeń tylko dla tej samej fugi', () => {
    const a = north(4),
      b = north(4),
      c = north(4, 'sand');
    const orders = buildOrders([a, b, c], shipping);
    expect(
      orders.lines.filter((l) => l.pool && l.url?.includes('fuga-ceramiczna')).map((l) => [l.sku, l.quantity])
    ).toEqual([
      ['82616759', 1],
      ['82616792', 2],
    ]);
    expect(orders.lines.filter((l) => l.url?.includes('jasnobezowy')).every((l) => !l.pool)).toBe(true);
    expect(orders.lines.find((l) => l.sku === '40515811')?.quantity).toBe(2);
    expect(
      buildOrders([a, { ...b, ownedItemIds: [smallId] }], shipping).lines.some((l) =>
        l.pool?.includes('clinker')
      )
    ).toBe(false);
    expect(
      buildOrders([a, { ...b, priceOverrides: { [bigId]: 75 } }], shipping).lines.some((l) =>
        l.pool?.includes('clinker')
      )
    ).toBe(false);
  });
  it('zostawia zakupione worki i zmiany w głównej liście zakupów przy ich pomieszczeniu', () => {
    const a = { ...north(4), projectId: 'test' };
    const b = { ...north(4), projectId: 'test' };
    const ref = supplies(a).find((l) => l.id === smallId)!;
    const paid: ShoppingItem = {
      id: 'paid',
      name: ref.name,
      materialId: 'designer:' + a.id + ':' + purchaseKey(ref).materialId,
      projectId: 'test',
      unit: ref.unit,
      quantity: 1,
      estimatedPrice: ref.totalPLN,
      owned: false,
      purchased: true,
      itemType: 'material',
      tier: 'standard',
      createdAt: '2027-01-02',
    };
    const merged = buildOrders([a, b], shipping, [paid]);
    expect(merged.lines.filter((l) => l.sku === '82616759')).toMatchObject([
      { quantity: 1, parts: [{ roomId: b.id }] },
    ]);
    expect(merged.lines.some((l) => l.pool?.includes('clinker'))).toBe(false);
    const changed = buildOrders([a, b], shipping, [
      { ...paid, purchased: false, customQuantity: 3, customPrice: 99 },
    ]);
    expect(changed.lines.filter((l) => l.sku === '82616759')).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ amount: 9900, quantity: 3 }),
        expect.objectContaining({ quantity: 1, amount: 4099 }),
      ])
    );
    expect(changed.lines.some((l) => l.pool?.includes('clinker'))).toBe(false);
  });
  it('wlicza wcześniej wybrane opakowania i chroni ilości oraz własne ceny', () => {
    const d = { ...north(3), goods: [{ ...small, quantity: 3, price: 36 }], ownedItemIds: [primer] };
    const lines = supplies(saved(d));
    expect(lines.find((l) => l.id === bigId)).toBeUndefined();
    expect(lines.find((l) => l.id === primer)?.totalPLN).toBe(0);
    expect(lines.find((l) => l.id === smallId)).toMatchObject({ quantity: 3, totalPLN: 108 });
    expect(buildOrders([d], shipping).lines.filter((l) => l.url === small.url)).toMatchObject([
      { amount: 10800 },
    ]);
    const one = { ...north(8), goods: [{ ...small, quantity: 1 }] };
    expect(
      supplies(one)
        .filter((l) => l.name.startsWith('Fuga'))
        .map((l) => l.quantity)
    ).toEqual([1, 2]);
  });
});
