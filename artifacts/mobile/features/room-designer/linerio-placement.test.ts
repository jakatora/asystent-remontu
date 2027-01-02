import { describe, expect, it } from 'vitest';
import type { RoomDesign, WallId } from '@/types/room-designer';
import { createPlacedItem, createRoomDesign } from './factory';
import { finishAreas, quoteSelection } from './surface-measure';
import { filterFinishCatalog, getFinishProduct, resolveWallMaterial } from './finish-catalog';
import { wallSegments } from './room-shape';
import {
  allowsLinerio,
  isLinerioPanel,
  linerioQuery,
  linerioWall,
  remainingWalls,
} from './linerio-placement';
import { linerioGlueId } from './linerio-glue';
import { estimateRoomCost } from './room-cost';
import { buildRoomCostSummary, buildRoomCostHtml, shoppingLinesFromCost } from './cost-export';
import { buildOrders, shoppingText } from './room-orders';
import { compareFinishes, previewFinishes } from './compare-finishes';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { fillEstimate } from './estimate-gaps';
import { sampleIds } from './samples';
import { parseDesign, serializeDesign } from './serialize';

const bath = (starter = true, shape: RoomDesign['shape'] = 'rect') =>
  createRoomDesign({ roomType: 'lazienka', shape, withStarterLayout: starter });
const white = getFinishProduct('finish:store:leroymerlin:85233536')!;
const mocha = getFinishProduct('finish:store:merkurymarket:106004')!;
const unconfirmed = getFinishProduct('finish:store:leroymerlin:98733932')!;
const tile = getFinishProduct('solace-black-60')!;
const address = { postcode: '00-002', pickup: false, shareTools: false };
const apply = (room: RoomDesign, wall?: WallId, materialId = white.id) =>
  currentDesign(reduceEditor(createEditorState(room), { type: 'setWallMaterial', wall, materialId }));
const restore = (room: RoomDesign) => parseDesign(serializeDesign(room))!;
const search = (design: RoomDesign, wall: WallId | 'all', query = 'lamele') =>
  filterFinishCatalog({ roomType: 'lazienka', appliesTo: 'wall', bathroomWall: { design, wall }, query });
const estimate = (d: RoomDesign) => estimateRoomCost(d).lines.find((l) => l.url === white.sourceUrl)!;

describe('Linerio na pojedynczej ścianie łazienki', () => {
  it('znajduje tylko potwierdzone modele po kolorze, numerze, serii i potocznej nazwie', () => {
    const d = bath();
    for (const q of ['Linerio', 'lamele do łazienki', 'panele łazienkowe', 'lamelki', 'lamela']) {
      expect(linerioQuery(q)).toBe(true);
      const cards = search(d, 'east', q);
      expect(cards).toHaveLength(33);
      expect(cards.every(isLinerioPanel)).toBe(true);
    }
    expect(search(d, 'east', 'czarne lamele do lazienki')).toHaveLength(7);
    expect(search(d, 'east', 'BIAŁE LAMELE DO ŁAZIENKI')).toContain(white);
    expect(search(d, 'east', '5600275')).toEqual([mocha]);
    expect(linerioQuery('5600275')).toBe(true);
    expect(search(d, 'east', 'lamele pod prysznic')).toEqual([]);
    expect(search(d, 'east', 'lamele do kabiny')).toEqual([]);
    expect(search(d, 'east', '98733932')).toEqual([]);
    expect(search(d, 'east', '92726304')).toEqual([]);
    expect(isLinerioPanel({ ...white, sourceUrl: mocha.sourceUrl })).toBe(false);
    expect(isLinerioPanel({ ...white, tileWM: 0.307 })).toBe(false);
    expect(isLinerioPanel({ ...white, tileHM: 2.7 })).toBe(false);
  });
  it('nie obejmuje podłogi, wszystkich ścian, kosztorysu zbiorczego ani ściany przy wannie', () => {
    const d = bath();
    expect(remainingWalls(d)).toBe('Wschód, Południe');
    expect(linerioWall(d, 'east').basin).toBe('umywalka');
    for (const side of ['all', 'north', 'west'] as const) {
      expect(search(d, side)).toEqual([]);
      expect(quoteSelection(d, 'wall', side, [white], false)).toEqual([]);
      expect(previewFinishes(d, 'wall', side, [white])).toEqual([]);
      expect(apply(d, side === 'all' ? undefined : side)).toBe(d);
    }
    expect(quoteSelection(d, 'floor', 'east', [white], false)).toEqual([]);
    expect(
      filterFinishCatalog({
        roomType: 'lazienka',
        appliesTo: 'floor',
        bathroomWall: { design: d, wall: 'east' },
        query: 'linerio',
      })
    ).toEqual([]);
    expect(filterFinishCatalog({ roomType: 'lazienka', appliesTo: 'wall', query: 'linerio' })).toEqual([]);
    expect(fillEstimate(d, [{ lineId: 'legacy-sciany-paint', materialId: white.id }])).toBeUndefined();
    expect(apply(d, 'east', unconfirmed.id)).toBe(d);
    expect(apply(d, 'north', tile.id).wallMaterialOverrides?.north).toBe(tile.id);
  });
  it('sprawdza wnękę, obrót wanny i obie strony narożnika, nie rozciąga strefy na resztę pokoju', () => {
    const d = bath(false, 'niche');
    const [segment] = wallSegments(d).filter((s) => s.wall === 'west' && s.x1 > 0);
    const item = createPlacedItem('shower', segment.x1 + 0.16, -0.23, { widthM: 0.3, depthM: 0.32 });
    const niche = { ...d, items: [item] };
    expect(linerioWall(niche, 'west').block).toContain('prysznic');
    expect(linerioWall(niche, 'north').block).toContain('prysznic');
    expect(linerioWall(niche, 'east').block).toBeUndefined();
    const base = bath(false);
    const tub = createPlacedItem('bathtub', 1.3, 1.1);
    const horizontal = { ...base, items: [tub] };
    const rotated = { ...base, items: [{ ...tub, rotationDeg: 90 }] };
    expect(allowsLinerio(horizontal, 'north', white)).toBe(true);
    expect(allowsLinerio(rotated, 'north', white)).toBe(false);
    expect(allowsLinerio(rotated, 'south', white)).toBe(false);
    expect(allowsLinerio(rotated, 'east', white)).toBe(true);
    expect(linerioWall({ ...base, items: [createPlacedItem('stove', 1.3, 0.31)] }, 'north').block).toContain(
      'kuchenka'
    );
    expect(linerioWall({ ...base, items: [createPlacedItem('sink', 1.3, 0.31)] }, 'north').basin).toBe(
      'zlew'
    );
  });
  it('przechowuje próbki dla wybranej ściany, ale nie porównuje ich na mokrej powierzchni', () => {
    let e = createEditorState(bath());
    for (const p of [white, mocha, tile, unconfirmed])
      e = reduceEditor(e, { type: 'toggleSample', target: 'wall', materialId: p.id });
    const d = restore(currentDesign(e));
    expect(sampleIds(d, 'wall')).toEqual([white.id, mocha.id, tile.id]);
    for (const side of ['all', 'north'] as const)
      expect(compareFinishes(d, 'wall', side).map((o) => o.product.id)).toEqual([tile.id]);
    expect(compareFinishes(d, 'wall', 'east').map((o) => o.product.id)).toEqual([
      white.id,
      mocha.id,
      tile.id,
    ]);
    expect(d.wallMaterialOverrides?.east).toBeUndefined();
    const removed = reduceEditor(createEditorState(d), {
      type: 'toggleSample',
      target: 'wall',
      materialId: white.id,
    });
    expect(sampleIds(currentDesign(removed), 'wall')).toEqual([mocha.id, tile.id]);
  });
  it('obmiar po zapisie uwzględnia każdą ścianę osobno i jedno obliczenie kleju', () => {
    const d = restore(apply(bath(), 'east'));
    expect(resolveWallMaterial(d, 'north')).toBeUndefined();
    expect(estimate(d)).toMatchObject({
      quantity: 19,
      unit: 'szt.',
      totalPLN: 1365.72,
      placementReview: { conflict: false },
    });
    expect(estimateRoomCost(d).lines.find((l) => l.id === linerioGlueId)).toMatchObject({
      quantity: 5,
      totalPLN: 224.95,
    });
    const both = restore(apply(d, 'south'));
    expect(estimate(both)).toMatchObject({ quantity: 41, totalPLN: 2947.08 });
    expect(finishAreas(both).find((g) => g.product?.id === white.id)?.sides).toEqual(['east', 'south']);
    expect(
      estimateRoomCost(both)
        .lines.filter((l) => l.id === linerioGlueId)
        .map((l) => l.quantity)
    ).toEqual([10]);
    const old = restore({ ...both, priceOverrides: { [white.id]: 70, ['wall-mount-' + white.id]: 9 } });
    expect(estimate(old).totalPLN).toBe(2870);
    expect(estimateRoomCost(old).lines.some((l) => l.id === linerioGlueId)).toBe(false);
  });
  it('łączy dwa pomieszczenia w jedną przesyłkę tylko dla sprawdzonej liczby paneli', () => {
    const eastern = restore(apply(bath(), 'east', mocha.id));
    const southern = restore(apply(bath(), 'south', mocha.id));
    const cost = (rooms: RoomDesign[], postcode = address.postcode) =>
      buildOrders(rooms, { ...address, postcode }, [], [], Date.parse('2027-01-02T10:00:00Z')).orders.find(
        (o) => o.store === 'merkurymarket'
      )!;
    expect(cost([eastern]).delivery.grosze).toBe(24900);
    expect(cost([southern]).delivery.grosze).toBe(24900);
    const both = cost([eastern, southern]);
    expect(both.delivery.grosze).toBe(24900);
    expect(both.subtotal).toBe(368795);
    expect(both.lines[0].quantity).toBe(41);
    expect(both.label).toContain('Wschód');
    expect(both.label).toContain('Południe');
    expect(cost([eastern], '30-001').delivery.grosze).toBe(4500);
    expect(cost([eastern, southern], '30-001').delivery.grosze).toBe(0);
    expect(cost([eastern, { ...eastern, id: 'another' }]).delivery.grosze).toBeUndefined();
  });
  it('po przesunięciu wanny ostrzega bez utraty wyceny i przenosi uwagę do zakupów i wydruku', () => {
    const room = apply(bath(), 'east');
    const tub = room.items.find((i) => i.kind === 'bathtub')!;
    const moved = reduceEditor(createEditorState(room), { type: 'moveItem', id: tub.id, x: 1.6, y: 0.5 });
    const d = restore(currentDesign(moved));
    const line = estimate(d);
    expect(line.quantity).toBe(19);
    expect(line.placementReview?.conflict).toBe(true);
    expect(line.note).toContain('wanna');
    expect(apply(d, 'east', mocha.id)).toBe(d);
    for (const text of [
      buildRoomCostSummary(d),
      buildRoomCostHtml(d),
      shoppingLinesFromCost(d)
        .map((l) => l.notes)
        .join(' '),
      shoppingText(buildOrders([d], address), address),
    ])
      expect(text).toContain('Sprawdź lamele. Wschód');
    const back = currentDesign(reduceEditor(moved, { type: 'undo' }));
    expect(estimate(back).placementReview?.conflict).toBe(false);
    expect(estimate(back).placementReview?.text).toContain('umywalce');
    const changed = apply(d, 'east', tile.id);
    expect(estimateRoomCost(changed).lines.some((l) => l.placementReview)).toBe(false);
    expect(shoppingText(buildOrders([changed], address), address)).not.toContain('Sprawdź lamele.');
  });
});
