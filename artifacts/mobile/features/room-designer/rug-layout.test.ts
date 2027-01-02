import { buildOrders, shoppingText } from './room-orders';
import { describe, it, expect } from 'vitest';
import { createPlacedItem, createRoomDesign } from './factory';
import { reduceEditor, createEditorState, currentDesign, type EditorAction } from './reducer';
import {
  rugZones,
  locateRug,
  rugColour,
  rugContains,
  rugSurface,
  fitsRug,
  rugMeasurement,
} from './rug-layout';
import { parseDesign, serializeDesign } from './serialize';
import { browseFixtures, candidateForCard, suggestKind } from './store-furniture';
import { itemFootprint, collidingIds, footprintInsideRoom } from './geometry';
import { estimateRoomCost } from './room-cost';
import { buildThreeRoom, disposeObject } from './three-builder';
import { RUG_CARDS, RETIRED_RUGS } from './rug-cards';
import { asShopGood, isWithdrawn } from './local-shop';
import { parseProductLink } from './product-link';
import { rugSizeHint } from './rug-size';

const card = RUG_CARDS.find((r) => r.sku === '184243')!;
const model = {
  ...candidateForCard(card).model,
  rug: { shape: 'rectangle' as const, visualHeight: true as const },
};
const good = asShopGood({ ...parseProductLink(card.sourceUrl)!, name: card.name, image: card.image });
const room = createRoomDesign({ roomType: 'salon', lengthM: 5, widthM: 4 });
const item = { ...createPlacedItem('rug', 2, 2), widthM: 1.6, depthM: 2.3, heightM: 0.01, model };
const action: Extract<EditorAction, { type: 'bindModel' }> = {
  type: 'bindModel',
  id: item.id,
  draft: { ...item, model: undefined },
  model,
  widthM: item.widthM,
  depthM: item.depthM,
  heightM: item.heightM,
  rugPosition: { x: 2, y: 2, rotationDeg: 0 },
};
describe('Dywany • konkretne warianty i ułożenie', () => {
  it('retains the SKU, store, units and currency across all links', () => {
    expect(new Set(RUG_CARDS.map((p) => p.store)).size).toBe(4);
    expect(new Set(RUG_CARDS.map((p) => p.sourceUrl)).size).toBe(RUG_CARDS.length);
    expect(
      RUG_CARDS.filter(
        (p) =>
          parseProductLink(p.sourceUrl)?.sku !== p.sku ||
          p.kind !== 'rug' ||
          isWithdrawn(p.sourceUrl) ||
          p.currency !== 'PLN' ||
          (p.value != null && p.value <= 0)
      )
    ).toEqual([]);
    expect(RETIRED_RUGS.every(isWithdrawn)).toBe(true);
    expect(good).toMatchObject({ price: 159, unit: 'szt.', image: card.image });
  });
  it('searches by Polish colour, either dimension order and store', () => {
    const rows = browseFixtures('salon', 'czarne dywany 230 na 160', 'merkurymarket', 'rug', true);
    expect(rows[0]?.sku).toBe(card.sku);
    expect(
      rows.every((p) => (p.widthCm === 160 && p.depthCm === 230) || (p.widthCm === 230 && p.depthCm === 160))
    ).toBe(true);
    expect(suggestKind('Dywan pod stół i krzesła')).toBe('rug');
    expect(rugColour('czarny')).toBe('#35353A');
  });
  it('only suggests one unambiguous footprint and keeps mm separate from cm', () => {
    expect(rugSizeHint('Dywan 1,6/2,3 3045', true)).toEqual({ widthCm: 160, depthCm: 230 });
    expect(rugSizeHint('Dywan 1,6/2,3 3045')).toBeUndefined();
    expect(rugSizeHint('Dywan Ø 1,3 m')).toEqual({ widthCm: 130, depthCm: 130 });
    expect(rugSizeHint('Dywan 1200 x 1800 mm')).toEqual({ widthCm: 120, depthCm: 180 });
    for (const title of [
      'Zestaw 60 x 100 cm',
      'Paczka 120x180 i 140x200',
      'Dywan 12x15',
      'Dywan 160 x 230 x 2 cm',
    ])
      expect(rugSizeHint(title)).toBeUndefined();
  });
  it('rotates in a narrow room and does not shrink the merchandise', () => {
    const zones = rugZones({ ...room, lengthM: 2.4, widthM: 1.6 });
    expect(fitsRug(zones, 160, 230)).toBe(true);
    expect(locateRug(zones, item)).toMatchObject({ widthM: 1.6, depthM: 2.3, rotationDeg: 90 });
    expect(locateRug(zones, item, false)).toBeUndefined();
    expect(fitsRug(zones, 161, 230)).toBe(false);
  });
  it('rejects a square cutting across the missing corner of any L', () => {
    for (const corner of ['nw', 'se', 'sw', 'ne'] as const) {
      const design = { ...room, shape: 'l' as const, cutout: { corner, lengthM: 2, widthM: 2 } };
      const zones = rugZones(design);
      expect(fitsRug(zones, 350, 350)).toBe(false);
      expect(fitsRug(zones, 300, 400)).toBe(true);
      expect(footprintInsideRoom(design, locateRug(zones, item)!)).toBe(true);
    }
  });
  it('uses circular bounds even at 45 degrees and ignores empty corners', () => {
    const round = {
      ...item,
      widthM: 2,
      depthM: 2,
      rotationDeg: 45,
      model: { ...model, rug: { shape: 'round' as const, stripes: true as const } },
    };
    expect(itemFootprint(round).width).toBeCloseTo(2);
    expect(rugContains(round, 2, 2)).toBe(true);
    expect(rugContains(round, 2.9, 2.9)).toBe(false);
    expect(
      rugSurface(round).bands.every(
        (b) => Math.hypot(b.width / 2, Math.abs(b.offset) + b.depth / 2) <= 1.00001
      )
    ).toBe(true);
    expect(rugMeasurement(round)).toMatch(/Ø 200 cm/);
  });
  it('transfers exactly one unit with manual price and ownership, and undoes both', () => {
    const original = {
      ...room,
      goods: [{ ...good, quantity: 2 }],
      ownedItemIds: [good.id],
      priceOverrides: { [good.id]: 145 },
    };
    const placed = reduceEditor(createEditorState(original), {
      ...action,
      rugPosition: { ...action.rugPosition!, unitPrice: 145 },
    });
    const out = currentDesign(placed);
    expect(out.goods?.[0].quantity).toBe(1);
    expect(out.priceOverrides?.[item.id]).toBe(145);
    expect(out.ownedItemIds).toEqual(expect.arrayContaining([item.id, good.id]));
    expect(estimateRoomCost(out).lines.find((l) => l.id === item.id)?.totalPLN).toBe(0);
    const undone = currentDesign(reduceEditor(placed, { type: 'undo' }));
    expect({ ...undone, updatedAt: original.updatedAt }).toEqual(original);
  });
  it('keeps the existing cart when the offer or placement is invalid', () => {
    const state = createEditorState({ ...room, goods: [good] });
    expect(reduceEditor(state, { ...action, widthM: 6 })).toBe(state);
    expect(reduceEditor(state, { ...action, model: { ...model, rug: { shape: 'round' } } })).toBe(state);
    expect(reduceEditor(state, { ...action, rugPosition: { ...action.rugPosition!, unitPrice: 0 } })).toBe(
      state
    );
    const invalid = createEditorState({ ...room, goods: [{ ...good, quantity: 0.4 }] });
    expect(reduceEditor(invalid, action)).toBe(invalid);
  });
  it('counts one model after reload, keeps the graphic under furniture and avoids a fictitious thickness', () => {
    const table = createPlacedItem('coffee-table', 2, 2);
    const state = reduceEditor(createEditorState({ ...room, items: [table], goods: [good] }), action);
    const saved = parseDesign(serializeDesign(currentDesign(state)))!;
    expect(saved.goods ?? []).toHaveLength(0);
    const rug = saved.items.find((t) => t.id === item.id)!;
    expect(rug.model?.rug).toEqual(model.rug);
    expect(collidingIds(saved.items).size).toBe(0);
    expect(reduceEditor(state, { type: 'resizeItem', id: item.id, widthM: 2, depthM: 2 })).toBe(state);
    const lines = estimateRoomCost(saved).lines.filter((l) => l.url === card.sourceUrl);
    expect(lines).toHaveLength(1);
    expect(lines[0].note).toContain('160 × 230 cm · sprawdź grubość');
    expect(lines[0].totalPLN).toBe(159);
  });
  it('does not pool unconfirmed marketplace listings into the retailer pickup or multiply the same rug', () => {
    const settings = { postcode: '', pickup: true, shareTools: true };
    const named = 'Dywan tradycyjny przecierany, Nouristan 80x150 cm';
    const link =
      'https://www.leroymerlin.pl/produkty/dywan-tradycyjny-przecierany-nouristan-80x150-cm-73328905.html';
    const confirmed = RUG_CARDS.find((r) => r.store === 'leroymerlin' && r.value != null)!;
    const unverified = { ...item, id: 'pending', model: { ...model, name: named, url: link, price: 123.45 } };
    const direct = { ...item, id: 'local', model: candidateForCard(confirmed).model };
    const first = { ...room, items: [direct, unverified] };
    const second = { ...room, id: 'another', name: 'Gabinet', items: [{ ...unverified, id: 'second' }] };
    const basket = buildOrders([first, second], settings);
    const groups = basket.orders.filter((t) => t.store === 'leroymerlin');
    expect(groups).toHaveLength(2);
    expect(groups.find((t) => t.verifySeller)?.delivery).toEqual({ reason: 'seller' });
    expect(groups.find((t) => !t.verifySeller)?.delivery).toEqual({ reason: 'pickup', grosze: 0 });
    expect(basket.lines.find((t) => t.url === link)).toMatchObject({ quantity: 2, amount: 24690 });
    expect(basket.final).toBeUndefined();
    expect(shoppingText(basket, settings)).toContain('Potwierdź sprzedawcę');
  });
  it('builds a true ellipse at floor level in 3D with the user-selected colours', () => {
    const oval = {
      ...item,
      materials: { body: '#F8FAFC', accent: '#0F766E' },
      model: { ...model, rug: { shape: 'oval' as const, stripes: true as const } },
    };
    const scene = buildThreeRoom({ ...room, items: [oval] });
    try {
      const mesh = scene.getObjectByName('item-' + item.id)!.children[0];
      expect(mesh.children).toHaveLength(14);
      expect(mesh.getObjectByName('rug-border')).toBeTruthy();
      const top = mesh.children[0] as import('three').Mesh<
        import('three').BufferGeometry,
        import('three').MeshStandardMaterial
      >;
      expect(top.geometry.type).toBe('CylinderGeometry');
      expect(top.material.color.getHexString()).toBe('f8fafc');
      expect(top.position.y).toBeCloseTo(item.heightM / 2);
    } finally {
      disposeObject(scene);
    }
  });
});
