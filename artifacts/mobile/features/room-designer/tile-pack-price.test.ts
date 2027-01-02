import { describe, expect, it } from 'vitest';
import { TILE_PRICE_REFERENCES } from '@/data/designer-tile-price-references';
import { createRoomDesign } from './factory';
import { FINISH_CATALOG, getFinishProduct, saleUnit } from './finish-catalog';
import { compareFinishes } from './compare-finishes';
import { compareSampleOrders, sortFinishDelivery } from './finish-delivery';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { buildOrders } from './room-orders';
import { parseDesign, serializeDesign } from './serialize';
import { priceForFinish, quoteSelection } from './surface-measure';
import {
  allowedBasis,
  canPriceTilePack,
  previewTilePrice,
  surfaceRate,
  tilePriceReference,
} from './tile-pack-price';
import { tileSizeOf } from './tile-query';

const now = Date.parse('2027-01-02T12:00:00Z');
const city = { postcode: '30-001', now };
const cfg = { postcode: city.postcode, pickup: false, shareTools: false };
const create = () =>
  createRoomDesign({ roomType: 'lazienka', lengthM: 2.6, widthM: 2.2, withStarterLayout: false });
const puro = getFinishProduct('tile:store:castorama:5902767924603')!;
const black = getFinishProduct('brico-toronto-60')!;
const piece = getFinishProduct('tile:store:castorama:5063022515650')!;
const cotton = getFinishProduct('tile:store:leroymerlin:82667279')!;

describe('A confirmed price for a tile pack', () => {
  it('only enables current retail packs with no confirmed price', () => {
    const cards = FINISH_CATALOG.filter(canPriceTilePack);
    expect(cards.length).toBeGreaterThan(0);
    for (const card of cards) {
      expect(tileSizeOf(card)).toBeTruthy();
      expect(saleUnit(card)).toBe('opak.');
      expect(card.packagePricePLN).toBeUndefined();
      expect(previewTilePrice(card, '125,00', 'pack', 3)).toEqual({ pack: 125, total: 375 });
    }
    for (const id of [
      'solace-black-60',
      'tile:store:castorama:5063022022509',
      'tile:store:castorama:5059340765150',
    ]) {
      const card = getFinishProduct(id)!;
      expect(card).toBeDefined();
      expect(allowedBasis(card)).toEqual([]);
      expect(previewTilePrice(card, '55', 'pack', 3)).toBeUndefined();
    }
  });

  it('keeps reference prices separate from order amounts and checks SKU, quantity and freshness', () => {
    const area = FINISH_CATALOG.filter((p) => tilePriceReference(p, now));
    expect(new Set(area.map((p) => p.sourceUrl)).size).toBe(12);
    expect(area.length).toBe(TILE_PRICE_REFERENCES.length);
    for (const product of area) {
      const row = tilePriceReference(product, now)!;
      expect(row.currency).toBe('PLN');
      expect(row.pack).toBe(product.packageM2);
      expect(row.count).toBe(product.piecesPerPack);
      expect(row.value).toBeGreaterThan(0);
      expect(product.packagePricePLN).toBeUndefined();
      expect(tilePriceReference({ ...product, packageM2: row.pack + 0.1 }, now)).toBeUndefined();
      expect(tilePriceReference(product, Date.parse('2027-01-01T10:00:00Z'))).toBeUndefined();
      expect(tilePriceReference(product, Date.parse('2027-02-02T11:00:00Z'))).toBeUndefined();
      if (row.unit === 'opak.') {
        expect(Math.round(row.priceM2! * row.pack * 100)).not.toBe(Math.round(row.value * 100));
        expect(allowedBasis(product)).toEqual(['pack']);
      }
    }
    expect(tilePriceReference(black, now)).toBeUndefined();
    expect(allowedBasis(cotton)).toEqual(['pack']);
    expect(previewTilePrice(cotton, '47,51', 'piece', 6)).toBeUndefined();
    expect(previewTilePrice(puro, '158', 'area', 5)).toBeUndefined();
    expect(previewTilePrice(piece, '168', 'piece', 5)).toEqual({ pack: 336, total: 1680 });
    expect(previewTilePrice(piece, '168', 'pack', 5)).toEqual({ pack: 168, total: 840 });
  });

  it('rounds each pack in grosze, validates Polish input and feeds the same m² rate to filters', () => {
    for (const raw of [
      '',
      '0',
      '0,00',
      '0.001',
      '-1',
      '1,0,0',
      '2e4',
      '1 234',
      '120zł',
      'NaN',
      'Infinity',
      '10000000',
    ]) {
      expect(previewTilePrice(black, raw, 'pack', 5)).toBeUndefined();
    }
    expect(previewTilePrice(black, '55', 'piece', 5)).toBeUndefined();
    expect(previewTilePrice(black, '55', 'pack', 1.5)).toBeUndefined();
    expect(previewTilePrice(black, '9999999', 'area', 1)).toBeUndefined();
    expect(previewTilePrice(black, ' 59,99 ', 'area', 5)).toEqual({ pack: 86.39, total: 431.95 });
    expect(previewTilePrice(black, '59.99', 'area', 5)).toEqual({ pack: 86.39, total: 431.95 });
    expect(surfaceRate(black)).toBeUndefined();
    expect(surfaceRate(black, 86.39)).toBe(59.99);
    expect(surfaceRate(black, 130)).toBe(90.28);
    expect(surfaceRate(puro, 220.5)).toBe(153.13);
  });

  it('saves an offer for comparison without swapping the floor or inventing a delivery rate', () => {
    const room = { ...create(), finishSamples: { floor: [puro.id, black.id] } };
    const before = createEditorState(room);
    const set = reduceEditor(before, { type: 'setPriceOverride', key: puro.id, pricePLN: 220.5 });
    const after = currentDesign(set);
    expect(after.floorMaterialId).toBe(room.floorMaterialId);
    expect(buildOrders([after], cfg).lines.some((l) => l.url === puro.sourceUrl)).toBe(false);
    const samples = compareFinishes(after, 'floor', 'all');
    expect(samples[0].line?.totalPLN).toBe(1102.5);
    expect(samples[1].priced).toBe(false);
    expect(compareSampleOrders(samples, city).every((o) => o.extra == null)).toBe(true);
    const entries = quoteSelection(after, 'floor', 'all', [black, puro], true);
    expect(entries[0]).toMatchObject({
      product: { id: puro.id },
      qty: { packages: 5, totalPLN: 1102.5 },
      manual: true,
    });
    expect(entries[1].qty.totalPLN).toBeNull();
    expect(sortFinishDelivery(entries, city).complete).toBe(0);
    const undo = reduceEditor(set, { type: 'undo' });
    expect(priceForFinish(currentDesign(undo), puro)).toBeUndefined();
    const redo = reduceEditor(undo, { type: 'redo' });
    const chosen = reduceEditor(redo, { type: 'setFloorMaterial', materialId: puro.id });
    const saved = parseDesign(serializeDesign(currentDesign(chosen)))!;
    const basket = buildOrders([saved], cfg);
    expect(basket.lines.find((line) => line.url === puro.sourceUrl)).toMatchObject({
      price: 22050,
      quantity: 5,
      amount: 110250,
    });
    expect(basket.final).toBeUndefined();
    expect(priceForFinish(create(), puro)).toBeUndefined();
  });

  it('clears only that override after reload, undo restores it and invalid inputs do not enter history', () => {
    const saved = parseDesign(
      serializeDesign({
        ...create(),
        priceOverrides: { [puro.id]: 220.5, [black.id]: 86.39 },
      })
    )!;
    const state = createEditorState(saved);
    const apply = (pricePLN: number | null) =>
      reduceEditor(state, { type: 'setPriceOverride', key: puro.id, pricePLN });
    for (const bad of [NaN, Infinity, -1, 220.5]) expect(apply(bad)).toBe(state);
    const cleared = apply(null);
    expect(currentDesign(cleared).priceOverrides).toEqual({ [black.id]: 86.39 });
    expect(priceForFinish(currentDesign(cleared), puro)).toBeUndefined();
    expect(currentDesign(reduceEditor(cleared, { type: 'undo' })).priceOverrides).toEqual(
      saved.priceOverrides
    );
    expect(currentDesign(apply(0)).priceOverrides?.[puro.id]).toBe(0);
  });

  it('shares whole packs only when both rooms use the same price', () => {
    const apply = (value?: number) => ({
      ...create(),
      floorFinish: 'tiles' as const,
      floorMaterialId: black.id,
      priceOverrides: value == null ? undefined : { [black.id]: value },
    });
    const one = apply(86.39);
    const two = apply(86.39);
    const rows = (r: typeof two) => buildOrders([one, r], cfg).lines.filter((l) => l.url === black.sourceUrl);
    expect(rows(two)).toHaveLength(1);
    expect(rows(two)[0]).toMatchObject({ price: 8639, separate: 10, quantity: 9, amount: 77751 });
    expect(rows(apply(90))).toHaveLength(2);
    const unknown = rows(apply());
    expect(unknown).toHaveLength(2);
    expect(unknown.filter((l) => l.price == null)).toHaveLength(1);
  });
});
