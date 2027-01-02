import { describe, it, expect } from 'vitest';
import type { RoomDesign, SupplyFamily } from '@/types/room-designer';
import type { ShoppingItem } from '@/types/domain';
import { createPlacedItem, createRoomDesign } from './factory';
import { estimateRoomCost } from './room-cost';
import { estimateSupplies, wetZoneM2 } from './supplies';
import { buildOrders } from './room-orders';
import { shoppingLinesFromCost, buildRoomCostSummary, buildRoomCostHtml } from './cost-export';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import {
  packOffers,
  supplySets,
  bestPacks,
  readSupplyPlans,
  supplyOffer,
  type PackOffer,
} from './supply-range';
import { adhesiveNeed, adhesiveRates } from './adhesive';
import { toolKit } from './tool-kit';
import { parseDesign, serializeDesign } from './serialize';
import { asShopGood } from './local-shop';
import { parseProductLink } from './product-link';

const bare: RoomDesign = {
  ...createRoomDesign({ roomType: 'lazienka', heightM: 2.6, widthM: 2.2, lengthM: 2.6 }),
  id: 'one',
  projectId: 'renovation',
  items: [],
  openings: [],
};
const bath: RoomDesign = { ...bare, supplyPlans: { waterproofing: { shop: 'bricomarche' } } };
const next: RoomDesign = { ...bath, id: 'two' };
const settings = { shareTools: true, pickup: false, postcode: '30-001' };
const supplies = (d: RoomDesign, family: SupplyFamily = 'waterproofing') =>
  estimateSupplies(d).filter((s) => s.family === family);
const brico = packOffers.filter((p) => p.store === 'bricomarche' && p.family === 'waterproofing');
const five = brico.find((o) => o.size === 5)!;
const paid: ShoppingItem = {
  id: 'receipt',
  projectId: 'renovation',
  name: five.name,
  materialId: 'designer:one:' + five.id,
  unit: five.unit,
  quantity: 1,
  estimatedPrice: 127,
  owned: false,
  purchased: true,
  itemType: 'material',
  tier: 'standard',
  createdAt: '2027-01-01',
};

function exhaustive(offers: PackOffer[], need: number) {
  // Independent reference over a small range, including fractional and exact boundaries.
  const all: number[][] = [];
  function walk(k: number, cost: number, cap: number, count: number) {
    if (cap >= need) {
      all.push([cost, cap, count]);
      return;
    }
    if (k === offers.length) return;
    const o = offers[k];
    for (let n = 0; n <= Math.ceil((need - cap) / o.size); n++)
      walk(k + 1, cost + Math.round(o.value * 100) * n, cap + o.size * n, count + n);
  }
  walk(0, 0, 0, 0);
  return all.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2])[0];
}

describe('Measured installation products', () => {
  it('verifies offer identity, source card, unit, date, photo and exact portfolio cost', () => {
    expect(packOffers).toHaveLength(19);
    for (const p of packOffers) {
      expect(supplyOffer(p.sourceUrl)).toBe(p);
      expect(p.image).toMatch(/^https:/);
      expect(p.fetchedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(asShopGood(parseProductLink(p.sourceUrl)!)).toMatchObject({
        id: p.goodId,
        price: p.value,
        image: p.image,
      });
    }
    for (const f of ['adhesive', 'waterproofing', 'silicone'] as const) {
      const offers = packOffers.filter((x) => x.family === f);
      for (const shop of new Set(offers.map((x) => x.store))) {
        const options = offers.filter((x) => x.store === shop);
        for (const need of [
          0.1, 1, 2.1, 5, 5.01, 6.292, 7, 10, 12.584, 15, 20, 20.01, 23, 25, 25.1, 48.5, 97,
        ]) {
          const { cost, capacity, count } = bestPacks(options, need);
          expect([cost, capacity, count]).toEqual(exhaustive(options, need));
        }
      }
    }
    expect(() => bestPacks(packOffers, 3)).toThrow();
    expect(() => bestPacks(brico, 0)).toThrow();
    expect(bestPacks(brico, 50000).capacity).toBeGreaterThanOrEqual(50000);
  });
  it('keeps the previous fixed package unless selected and recalculates on size changes', () => {
    const range = supplySets(bare, 'waterproofing', 5.72 * 1.1);
    expect(range.active).toMatchObject({ cost: 23600, count: 2, capacity: 10 });
    expect(range.choices[0]).toMatchObject({ store: 'bricomarche', cost: 19599, capacity: 7 });
    expect(supplies(bath).map((s) => s.quantity)).toEqual([1, 1]);
    expect(supplies({ ...bath, widthM: 5 })).toMatchObject([{ quantity: 1, totalPLN: 299 }]);
    expect(supplies({ ...bath, widthM: 5 })[0].name).toContain('15 kg');
    expect(supplies(bath).every((s) => s.image && s.sourceUrl)).toBe(true);
  });
  it('uses the exact orientation, format, reserve and substitution selected for the room', () => {
    expect(adhesiveRates(0.6, 0.6, true)).toMatchObject({ kg: 4.3, notch: 12, fallback: false });
    expect(adhesiveRates(0.6, 0.6, false)).toMatchObject({ kg: 3.5, notch: 10 });
    expect(adhesiveRates(0.6, 0.3, false)).toMatchObject({ kg: 2.9, notch: 8 });
    expect(adhesiveRates(1.2, 0.6, true)).toMatchObject({ kg: 5.1, combined: true, fallback: false });
    expect(adhesiveRates(0.8, 0.8, false)).toMatchObject({ kg: 5.1, combined: true });
    expect(adhesiveRates(0.9, 0.2, true)).toMatchObject({ kg: 3.5, combined: false });
    expect(adhesiveRates(0.597, 0.597, true).fallback).toBe(true);
    const d = { ...bath, floorMaterialId: 'solace-black-60' };
    expect(adhesiveNeed(d).kg).toBeCloseTo(5.72 * 4.3 * 1.1, 8);
    expect(adhesiveNeed(d, 3).kg).toBeCloseTo(5.72 * 3 * 1.1, 8);
    expect(
      toolKit(d)
        .find((g) => g.id === 'trowel')!
        .products.map((p) => p.name)
    ).toEqual([expect.stringMatching(/12 x 12/)]);
  });
  it('round-trips planned packs, keeps the chosen store in the quote and omits owned supplies', () => {
    const state = reduceEditor(createEditorState(bath), {
      type: 'chooseSupply',
      family: 'adhesive',
      plan: { shop: 'castorama', kgPerM2: 4.3 },
    });
    const d = parseDesign(serializeDesign(currentDesign(state)))!;
    expect(supplies(d, 'adhesive').map((p) => p.quantity)).toEqual([1, 1]);
    expect(buildRoomCostSummary(d)).toContain('4,3 kg/m²');
    expect(buildRoomCostHtml(d)).toContain('4,3 kg/m²');
    expect(buildRoomCostHtml(d)).toContain('Bricomarché');
    const owned = currentDesign(
      reduceEditor(state, { type: 'chooseSupply', family: 'adhesive', plan: { owned: true } })
    );
    expect(shoppingLinesFromCost(owned).some((x) => x.materialId.startsWith('supply-adhesive'))).toBe(false);
    expect(estimateRoomCost(owned).lines.find((l) => l.supply?.family === 'adhesive')?.totalPLN).toBe(0);
    expect(
      readSupplyPlans({ silicone: { kgPerM2: 3, shop: 'merkurymarket' }, adhesive: { kgPerM2: -1 } })
    ).toBeUndefined();
  });
  it('deduplicates a manually added pack and keeps the entered price after consent and undo', () => {
    const good = { ...asShopGood(parseProductLink(five.sourceUrl)!), quantity: 4, price: 98 };
    const manual = { ...bath, goods: [good] };
    expect(estimateRoomCost(manual).lines.filter((l) => l.url === good.url)).toMatchObject([
      { quantity: 4, unitPricePLN: 98 },
    ]);
    const accepted = reduceEditor(createEditorState(manual), {
      type: 'chooseSupply',
      family: 'waterproofing',
      plan: { shop: 'bricomarche' },
      replaceManual: true,
    });
    const d = currentDesign(accepted);
    expect(d.goods).toEqual([]);
    expect(d.priceOverrides?.[five.id]).toBe(98);
    expect(supplies(d).find((o) => o.id === five.id)?.quantity).toBe(1);
    expect(currentDesign(reduceEditor(accepted, { type: 'undo' })).goods).toEqual([good]);
  });
});

describe('Joint purchases and ownership', () => {
  it('buys a single 15 kg pack for two rooms and attributes the saving exactly once', () => {
    const cart = buildOrders([bath, next], settings);
    const one = buildOrders([bath], settings);
    const rows = cart.lines.filter((l) => l.pool);
    expect(rows).toMatchObject([{ name: 'Folia w płynie Ceresit CL 51 15 kg', quantity: 1, amount: 29900 }]);
    expect(rows[0].parts).toHaveLength(2);
    expect(cart.saving).toBe(3998 + 6999 + 9298);
    expect(cart.total + cart.saving).toBe(one.total * 2);
    const marked = buildOrders([bath, next], settings, [], [rows[0].key]);
    expect(marked.saving).toBe(3998 + 6999);
    expect(marked.total).toBe(cart.total - 29900);
    expect(buildOrders([bath, next, { ...next, id: 'three' }], settings, [], [rows[0].key]).completed).toBe(
      0
    );
  });
  it('respects purchased items, edits and store boundaries', () => {
    const variants: RoomDesign[] = [
      { ...bath, supplyPlans: { waterproofing: { shop: 'castorama' } } },
      { ...bath, priceOverrides: { [five.id]: 75 } },
      { ...bath, goods: [asShopGood(parseProductLink(five.sourceUrl)!)] },
      { ...bath, supplyPlans: { waterproofing: { owned: true } } },
    ];
    for (const room of variants)
      expect(buildOrders([room, next], settings).lines.some((l) => l.pool)).toBe(false);
    const cart = buildOrders([bath, next], settings, [paid]);
    expect(cart.lines.some((l) => l.pool)).toBe(false);
    expect(cart.lines.find((l) => l.url === five.sourceUrl)?.quantity).toBe(1);
    const edited = buildOrders([bath, next], settings, [
      { ...paid, purchased: false, customPrice: 45, customQuantity: 4 },
    ]);
    expect(edited.lines.some((l) => l.pool)).toBe(false);
    expect(edited.lines.find((l) => l.parts[0].projectEdit)).toMatchObject({ quantity: 4, amount: 4500 });
  });
  it('shares a selected tape but never shares a grout sponge, and remembers owned tools on reload', () => {
    const groups = toolKit(bath);
    const tape = groups[0].products[0];
    const sponge = groups.find((g) => g.id === 'grout')!.products[0];
    const goods = [tape, sponge];
    const d = { ...bath, goods };
    const cart = buildOrders([d, { ...next, goods }], settings);
    expect(cart.lines.find((l) => l.url === tape.url)).toMatchObject({ quantity: 1, sharedTool: true });
    expect(cart.lines.find((l) => l.url === sponge.url)).toMatchObject({ quantity: 2, sharedTool: false });
    const owned = parseDesign(serializeDesign({ ...d, ownedItemIds: [tape.id] }))!;
    const extra = currentDesign(
      reduceEditor(createEditorState(owned), { type: 'setGood', good: { ...tape, quantity: 2 } })
    );
    expect(buildOrders([extra], settings).lines.find((l) => l.url === tape.url)?.quantity).toBe(2);
    expect(
      shoppingLinesFromCost(owned).some((row) => row.modelUrl === tape.url || row.notes.includes(tape.url!))
    ).toBe(false);
    expect(buildOrders([owned], settings).lines.some((l) => l.url === tape.url)).toBe(false);
    expect(
      toolKit({ ...d, roomType: 'salon', floorFinish: 'oak-panels' }).some((g) => g.id === 'trowel')
    ).toBe(false);
  });
});

describe('Wet wall projection', () => {
  const room: RoomDesign = { ...bare, widthM: 4, lengthM: 5 };
  const tub = createPlacedItem('bathtub', 2, 0.4, { widthM: 1.6, depthM: 0.8 });
  const shower = createPlacedItem('shower', 2, 0.4, { widthM: 0.8, depthM: 0.8 });
  it('respects rotations and wall distance independently of the floor area', () => {
    expect(wetZoneM2({ ...room, items: [tub] }, 20)).toBe(21.92);
    expect(wetZoneM2({ ...room, items: [{ ...tub, y: 0.8, rotationDeg: 90 }] }, 20)).toBe(20.96);
    expect(wetZoneM2({ ...room, items: [{ ...tub, y: 1.5 }] }, 20)).toBe(20);
  });
  it('subtracts intersecting parts of a window once from the union of wet bands', () => {
    const win = {
      id: 'a',
      kind: 'window' as const,
      wall: 'north' as const,
      offsetM: 1.8,
      widthM: 1,
      heightM: 1.5,
      sillM: 1,
    };
    // 0.8*1.2 + 0.8*2, minus 0.6*1 + 0.4*0.2
    expect(wetZoneM2({ ...room, items: [tub, shower], openings: [win, { ...win, id: 'b' }] }, 20)).toBe(
      21.88
    );
  });
  it('includes the rear and both exposed sides of a niche and respects an L return', () => {
    const niche: RoomDesign = {
      ...room,
      shape: 'niche',
      niche: { wall: 'north', offsetM: 1.6, widthM: 0.8, depthM: 0.8 },
      items: [{ ...shower, y: -0.4 }],
    };
    expect(wetZoneM2(niche, 20.64)).toBe(25.44);
    const corner: RoomDesign = {
      ...room,
      shape: 'l',
      cutout: { corner: 'se', lengthM: 2, widthM: 1 },
      items: [{ ...shower, x: 3.6, y: 2.6 }],
    };
    expect(wetZoneM2(corner, 18)).toBe(19.6);
  });
});
