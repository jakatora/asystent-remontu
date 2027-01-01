import { it, expect, describe } from 'vitest';
import * as THREE from 'three';
import { HEAT_CARDS } from '@/data/designer-radiators';
import { createRoomDesign, createPlacedItem, createOpening } from './factory';
import { windowSpaces, centerBelow, findRadiators, type HeatFilter } from './radiator-fit';
import { radiatorFor, heatSizeValid, type RadiatorCard } from './radiators';
import { radiatorMesh } from './radiator-mesh';
import { matchingCard, candidateForCard, browseFixtures } from './store-furniture';
import { parseProductLink } from './product-link';
import { asShopGood, supplementalHits } from './local-shop';
import { mountLayout } from './wall-mount';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { serializeDesign, parseDesign } from './serialize';
import { estimateRoomCost } from './room-cost';
import { buildOrders } from './room-orders';
import { sellerFor } from './cartons';
const room = createRoomDesign({
  roomType: 'sypialnia',
  lengthM: 4.2,
  widthM: 3.6,
  heightM: 2.7,
  withStarterLayout: false,
});
const filter: HeatFilter = { q: '', bottom: '10', gap: '5', complete: false, pitch: '' };
const steel = HEAT_CARDS.find((p) => p.sku === '162916')!;
const black = HEAT_CARDS.find((p) => p.article === '2000000712222')!;
function draft(p: RadiatorCard, projection: number) {
  const item = createPlacedItem(p.kind, 0, 0);
  return {
    type: 'bindModel' as const,
    draft: item,
    id: item.id,
    model: candidateForCard(p).model,
    widthM: p.widthCm / 100,
    depthM: projection / 100,
    heightM: p.heightCm / 100,
  };
}
describe('Grzejniki na ścianach', () => {
  it('uses unique store links, valid dimensions, price, photo and seller on every surface', () => {
    expect(new Set(HEAT_CARDS.map((p) => p.store)).size).toBe(4);
    expect(HEAT_CARDS.length).toBeGreaterThan(700);
    let previous = 0;
    for (const p of HEAT_CARDS) {
      const ref = parseProductLink(p.sourceUrl)!;
      expect(ref).toMatchObject({ store: p.store, sku: p.sku });
      expect(asShopGood(ref)).toMatchObject({ price: p.value, image: p.image, unit: 'szt.' });
      expect(sellerFor(p.sourceUrl)).toBe(p.seller);
      expect(matchingCard(p.sourceUrl)).toBe(p);
      expect(radiatorFor(p.sourceUrl)).toBe(p);
      expect(p.value).toBeGreaterThanOrEqual(previous);
      previous = p.value;
      expect(p.depthCm === null || (p.depthCm >= 1 && p.depthCm <= 40)).toBe(true);
      expect(p.widthCm * p.heightCm).toBeGreaterThan(100);
    }
  });
  it('searches Polish names, SKU, mm, wattage and both orientations, preserving an unknown projection', () => {
    const results = (q: string, options: Partial<HeatFilter> = {}) =>
      findRadiators(room, { ...filter, q, ...options })?.rows.map((x) => x.p);
    expect(results('czarny grzejnik łazienkowy Bricomarché')).toContain(black);
    expect(results('2000000712222')).toEqual([black]);
    expect(results('kaloryfer 60 na 180 Merkury 4063W', { pitch: '50' })).toContain(steel);
    expect(results('grzejniki płytowe 180x60', { pitch: '51' })).not.toContain(steel);
    expect(results('2000000712222', { complete: true })).toEqual([]);
    expect(results('', { pitch: '1-2' })).toBeUndefined();
    expect(browseFixtures('salon', '1205221', 'merkurymarket')).toContain(steel);
    expect(supplementalHits('1205221').some((t) => t.url === steel.sourceUrl)).toBe(true);
  });
  it('centres on each wall using the front elevation and rejects collisions at the entered depth', () => {
    for (const wall of ['north', 'east', 'south', 'west'] as const) {
      const design = { ...room, openings: [createOpening('window', wall, 0.52)] };
      const space = windowSpaces(design)[0];
      const mount = centerBelow(space, 0.4, '10');
      const item = createPlacedItem(black.kind, 0, 0, { widthM: 0.4, heightM: 0.7, depthM: 0.11 });
      const layout = mountLayout(design, item, mount)!;
      expect(layout.error).toBeUndefined();
      expect(wall === 'north' || wall === 'south' ? layout.placed.x : layout.placed.y).toBeCloseTo(1.12);
      expect(mountLayout(design, item, { ...mount, bottom: '21' })?.error).toMatch(/okno/);
      const sample = { ...filter, q: black.article!, space };
      expect(findRadiators(design, { ...sample, gap: '10' })?.rows[0].above).toBe('10');
      expect(findRadiators(design, { ...sample, gap: '10,1' })?.rows).toHaveLength(0);
      expect(findRadiators({ ...design, items: [layout.placed] }, sample)?.rows).toHaveLength(0);
    }
  });
  it('keeps the mounted size and price after reload, changes projection only, and charges once', () => {
    const state = createEditorState(room);
    const action = {
      ...draft(steel, 18),
      mount: { segment: windowSpaces(room)[0].segment, left: '15', bottom: '10' },
    };
    expect(heatSizeValid(steel, steel.kind, 180, 15.9, 60)).toBe(false);
    expect(reduceEditor(state, { ...action, depthM: 0.14 })).toBe(state);
    expect(reduceEditor(state, { ...action, widthM: 1.75 })).toBe(state);
    const placed = reduceEditor(state, action);
    const reload = parseDesign(serializeDesign(currentDesign(placed)))!;
    expect(reload.items[0]).toMatchObject({
      kind: 'wall-radiator',
      widthM: 1.8,
      heightM: 0.6,
      mountM: 0.1,
      depthM: 0.18,
      model: { url: steel.sourceUrl },
    });
    const lines = estimateRoomCost(reload).lines.filter((l) => l.url === steel.sourceUrl);
    expect(lines.map((l) => l.totalPLN)).toEqual([1849]);
    const basket = buildOrders(
      [reload],
      { postcode: '80-001', shareTools: false, pickup: false },
      [],
      [],
      Date.parse('2027-01-02T10:00:00Z')
    );
    expect(basket.orders.find((o) => o.store === 'merkurymarket')?.delivery.grosze).toBe(9900);
    const updated = reduceEditor(placed, { ...action, draft: undefined, depthM: 0.22 });
    expect(currentDesign(updated).items[0].depthM).toBe(0.22);
    const newCard = HEAT_CARDS.find((c) => c.sku === '5063022697301')!;
    const swapped = reduceEditor(updated, {
      ...draft(newCard, newCard.depthCm!),
      draft: undefined,
      id: action.id,
      mount: action.mount,
    });
    expect(currentDesign(swapped).items[0].model?.url).toBe(newCard.sourceUrl);
    expect(estimateRoomCost(currentDesign(swapped)).lines.some((l) => l.url === steel.sourceUrl)).toBe(false);
  });
  it('bounds all 3D profiles by their physical dimensions with just two groups of instances', () => {
    for (const shape of ['ladder', 'column', 'vertical', 'panel']) {
      const p = HEAT_CARDS.find((c) => c.heat.profile === shape)!;
      const a = draft(p, p.depthCm ?? 10);
      const mesh = radiatorMesh({ ...a.draft, ...a });
      expect(mesh.children).toHaveLength(2);
      const size = new THREE.Box3().setFromObject(mesh).getSize(new THREE.Vector3());
      expect(size.x).toBeCloseTo(a.widthM, 5);
      expect(size.y).toBeCloseTo(a.heightM, 5);
      expect(size.z).toBeCloseTo(a.depthM, 5);
    }
  });
});
