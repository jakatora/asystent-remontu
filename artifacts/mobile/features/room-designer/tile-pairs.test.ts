import { describe, expect, it } from 'vitest';
import type { RoomDesign } from '@/types/room-designer';
import { createRoomDesign } from './factory';
import { getFinishProduct } from './finish-catalog';
import { createEditorState, currentDesign, editorCanUndo, reduceEditor } from './reducer';
import { buildOrders } from './room-orders';
import { parseDesign, serializeDesign } from './serialize';
import { packOffers } from './supply-range';
import { quoteSelection } from './surface-measure';
import { rankTileKits, roomTileKit } from './tile-kit-ranking';
import { canApplyTilePair, canSelectKit } from './tile-kit-selection';
import {
  filterTilePairs,
  pairTiles,
  rankPairs,
  tilePairSearch,
  type PairScope,
  type TilePair,
} from './tile-pairs';

const now = Date.parse('2027-01-02T13:36:07Z');
const dest = { postcode: '00-002', now, pickup: false, shareTools: false };
const city = { ...dest, postcode: '30-001' };
const bath = createRoomDesign({
  roomType: 'lazienka',
  heightM: 2.6,
  widthM: 2.2,
  lengthM: 2.6,
  withStarterLayout: true,
});
const vertigo = getFinishProduct('tile:store:merkurymarket:69448')!;
const carmen = getFinishProduct('tile:store:merkurymarket:12586')!;
const solace = getFinishProduct('solace-black-60')!;
const wall = getFinishProduct('tile:store:merkurymarket:108329')!;
const glue = packOffers.find((p) => p.sku === '59114')!;
const withFloor = currentDesign(
  reduceEditor(createEditorState(bath), { type: 'setFloorMaterial', materialId: solace.id })
);
const floors = pairTiles().filter((p) => p.appliesTo !== 'wall');
const quotes = quoteSelection(bath, 'floor', 'all', floors, true);
const pairs = (room = bath, scope: PairScope = 'all', address = dest) =>
  rankPairs([...tilePairSearch(room, scope, address)].filter((row): row is TilePair => !!row));
const pairAction = (base: RoomDesign) => ({
  type: 'applyTilePair' as const,
  base,
  floorId: vertigo.id,
  wallId: carmen.id,
});

describe('Wybór płytek z klejem', () => {
  it('Porównuje dostawę całego zestawu, nie podwaja przesyłki i zachowuje remisy', () => {
    const result = rankTileKits(bath, 'floor', 'all', quotes, dest);
    expect(result.complete).toBe(24);
    expect(result.lowest).toBe(69612);
    expect(result.listing.slice(0, 2).map((p) => result.offers.get(p.product.id)?.total)).toEqual([
      69612, 69612,
    ]);
    expect(result.offers.get(vertigo.id)).toMatchObject({
      tiles: 47814,
      subtotal: 57712,
      packs: 5,
      fee: { grosze: 11900 },
      total: 69612,
      selected: false,
    });
    expect(result.offers.get('tile:store:merkurymarket:12590')?.total).toBe(74223);
    expect(result.offers.get(solace.id)?.total).toBe(103178);
    expect(bath.supplyPlans?.adhesive?.shop).toBeUndefined();
  });

  it('Brak kodu, wybór obszaru i wygaśnięcie wyceny nie dają pozornej darmowej dostawy', () => {
    const postal = { ...dest, postcode: '30-020' };
    for (const d of [undefined, postal, { ...dest, now: Date.parse('2027-02-02') }]) {
      const result = rankTileKits(bath, 'floor', 'all', quotes, d);
      expect(result.listing).toHaveLength(24);
      expect(result.lowest).toBeUndefined();
      expect(result.complete).toBe(0);
    }
    const selected = rankTileKits(bath, 'floor', 'all', quotes, { ...postal, area: 'Kraków' });
    expect(selected.lowest).toBe(62212);
  });

  it('Sumuje wspólne paczki i odróżnia jedną ścianę od całej łazienki', () => {
    for (const target of ['all', 'north'] as const) {
      const items = quoteSelection(withFloor, 'wall', target, [wall, solace], true);
      const { offers } = rankTileKits(withFloor, 'wall', target, items, dest);
      if (target === 'all') {
        expect(offers.get(solace.id)).toMatchObject({ packs: 21, total: 379910 });
        expect(offers.get(solace.id)?.cartons).toHaveLength(1);
        expect(offers.get(wall.id)).toMatchObject({ packs: 22, total: 348849 });
      } else expect(offers.get(wall.id)).toMatchObject({ packs: 9, total: 161359 });
    }
  });

  it('Wyszukuje oba wzory, format i numer sklepu. Odróżnia brak wyceny od zera', () => {
    const result = pairs();
    expect(result.listing).toHaveLength(816);
    expect(result.complete).toBeGreaterThanOrEqual(121);
    for (const id of new Set(result.listing.map((p) => p.floor.id))) {
      const fixed = rankPairs(result.listing.filter((p) => p.floor.id === id));
      expect(fixed.contenders).toBe(0);
      expect(fixed.complete).toBeGreaterThan(0);
    }
    expect(result.listing.filter((p) => p.floor.id === vertigo.id && p.kit.total != null)).toHaveLength(34);
    expect(result).toMatchObject({ best: 255815, contenders: 0 });
    const find = (text: string) => filterTilePairs(result.listing, text);
    expect(find('czarna płytka')).toHaveLength(816);
    expect(find('Vertigo Carmen')).toHaveLength(3);
    expect(find('69448 12586')).toHaveLength(1);
    expect(find('czarne płytki 60x60 cm')).toHaveLength(357);
    expect(rankPairs(find('czarne płytki 60x60 cm'))).toMatchObject({ best: 265529, contenders: 0 });
    expect(find('płytka 160 × 80')).toHaveLength(57);
    expect(rankPairs(find('płytka 160 × 80'))).toMatchObject({ best: 369204, contenders: 0 });
    expect(find('5900000000000')).toEqual([]);
    const top = result.listing[0]!;
    expect(top.kit).toMatchObject({
      packs: 20,
      subtotal: 243915,
      tiles: 205521,
      pack: { cost: 38394 },
      fee: { grosze: 11900 },
    });
    const unknown = { ...top, kit: { ...top.kit, total: undefined, subtotal: 1 } };
    const sample = rankPairs([unknown, top]);
    expect(sample.listing[0]).toBe(top);
    expect(sample.contenders).toBe(1);
    expect(rankPairs([unknown]).best).toBeUndefined();
    expect(pairs(bath, 'all', city)).toMatchObject({ complete: 816, best: 243915 });
  }, 20000);

  it('Zachowuje wskazaną powierzchnię oraz wyklucza ściany z różnymi wzorami z trybu zachowania', () => {
    const locked = pairs(withFloor, 'floor');
    expect(locked.listing).toHaveLength(34);
    expect(locked.listing.every((x) => x.floor.id === solace.id)).toBe(true);
    expect(locked.best).toBe(286481);
    const same = pairs(bath, 'same');
    expect(same).toMatchObject({ complete: 24, best: 259994 });
    expect(same.listing.every((p) => p.floor.id === p.wall.id)).toBe(true);
    const state = reduceEditor(createEditorState(bath), pairAction(bath));
    const walls = pairs(currentDesign(state), 'wall');
    expect(walls.listing).toHaveLength(24);
    expect(walls.listing.every((p) => p.wall.id === carmen.id)).toBe(true);
    const accent = currentDesign(
      reduceEditor(state, { type: 'setWallMaterial', wall: 'north', materialId: wall.id })
    );
    expect(pairs(accent, 'wall').listing).toHaveLength(0);
  });

  it('Przenosi kwotę do zamówienia po zapisie i odczycie, z jednym krokiem cofania', () => {
    const base = createEditorState(withFloor);
    const pair = pairs(withFloor, 'floor').listing[0]!;
    const changed = reduceEditor(base, pair.action);
    const previous = reduceEditor(changed, { type: 'undo' });
    expect(currentDesign(previous)).toEqual({ ...withFloor, updatedAt: expect.any(String) });
    expect(editorCanUndo(previous)).toBe(false);
    const restored = currentDesign(reduceEditor(previous, { type: 'redo' }));
    expect(restored).toEqual({ ...currentDesign(changed), updatedAt: expect.any(String) });
    expect(restored.items).toEqual(withFloor.items);
    const loaded = parseDesign(serializeDesign(restored))!;
    expect(loaded.floorMaterialId).toBe(pair.floor.id);
    expect(loaded.wallMaterialId).toBe(pair.wall.id);
    expect(loaded.supplyPlans?.adhesive?.shop).toBe('merkurymarket');
    const order = buildOrders([loaded], dest, [], [], now).orders.find((o) => o.store === 'merkurymarket')!;
    expect(order.subtotal + order.delivery.grosze!).toBe(pair.kit.total);
    expect(order.delivery).toEqual(pair.kit.fee);
    expect(loaded.openings).toEqual(withFloor.openings);
  });

  it('Odrzuca nieaktualny wybór, niedozwolone powierzchnie i ręczne zakupy', () => {
    const current = createEditorState(withFloor);
    expect(reduceEditor(current, pairAction(bath))).toBe(current);
    expect(canApplyTilePair(bath, carmen.id, vertigo.id)).toBe(false);
    expect(canApplyTilePair(bath, vertigo.id, 'missing')).toBe(false);
    const good = { name: 'Zapas', kind: 'material' as const, quantity: 1, unit: 'opak.' };
    for (const room of [
      { ...bath, roomType: 'kuchnia' as const },
      { ...bath, priceOverrides: { [vertigo.id]: 20 } },
      { ...bath, goods: [{ ...good, id: 'store:merkurymarket:12586', url: carmen.sourceUrl }] },
    ]) {
      const state = createEditorState(room);
      expect(reduceEditor(state, pairAction(room))).toBe(state);
    }
    for (const room of [
      { ...bath, supplyPlans: { adhesive: { owned: true } } },
      { ...bath, ownedItemIds: [glue.id] },
      { ...bath, priceOverrides: { [glue.goodId]: 77 } },
      { ...bath, goods: [{ ...good, id: glue.goodId, url: glue.sourceUrl }] },
    ]) {
      expect(canSelectKit(room)).toBe(false);
      expect(canApplyTilePair(room, vertigo.id, carmen.id)).toBe(false);
      expect(rankTileKits(room, 'floor', 'all', quotes, dest).listing).toHaveLength(0);
    }
  });

  it('Nie nadpisuje normy zużycia użytkownika przy zmianie sklepu', () => {
    const custom = { ...withFloor, supplyPlans: { adhesive: { kgPerM2: 0.2 } } };
    const offer = roomTileKit(custom, solace, dest)!;
    expect(offer.total).toBe(95378);
    const state = createEditorState(custom);
    for (const action of [offer.action, pairAction(custom)]) {
      const after = currentDesign(reduceEditor(state, action));
      expect(after.supplyPlans?.adhesive).toMatchObject({ kgPerM2: 0.2, shop: 'merkurymarket' });
    }
  });
});
