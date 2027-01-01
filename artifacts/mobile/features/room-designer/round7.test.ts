import { describe, expect, it } from 'vitest';
import { createRoomDesign } from './factory';
import { filterFinishCatalog, getFinishProduct, quantityForFinish } from './finish-catalog';
import { buildMaterialSuggestions } from './materials-bridge';
import { estimateRoomCost } from './room-cost';
import { parseDesign, serializeDesign } from './serialize';
import { createEditorState, currentDesign, reduceEditor } from './reducer';

describe('round 7 materials and room cost', () => {
  it('filters the finish catalog by color, format and surface', () => {
    const dark = filterFinishCatalog({ colorFamily: 'ciemny', format: '60×60', surface: 'mat', appliesTo: 'floor' });
    expect(dark.some((item) => item.id === 'maldo-anthracite-60')).toBe(true);
    expect(dark.every((item) => item.colorFamily === 'ciemny' && item.formatLabel === '60×60')).toBe(true);
    const search = filterFinishCatalog({ query: 'metro' });
    expect(search.some(item => item.id === 'metro-white-10x20')).toBe(true);
    expect(search.every(item => /metro/i.test((item.namePl + ' ' + item.searchKeywords).normalize('NFD').replace(/[\u0300-\u036f]/g, '')))).toBe(true);
    const darkWalls = filterFinishCatalog({ category: 'plytki-scienne', colorFamily: 'ciemny', appliesTo: 'wall' });
    expect(darkWalls.some((item) => item.id === 'maldo-anthracite-60')).toBe(true);
  });

  it('counts packages with waste and uses the package price', () => {
    const product = getFinishProduct('maldo-anthracite-60');
    expect(product).toBeTruthy();
    const qty = quantityForFinish(product!, 10);
    expect(qty.withWasteM2).toBe(11);
    expect(qty.packages).toBe(Math.ceil(11 / 1.44));
    expect(qty.totalPLN).toBe(Math.round(qty.packages * 84.93 * 100) / 100);
  });

  it('updates the room total when size, finish or a unit price changes', () => {
    const base = createRoomDesign({ name: 'Łazienka', roomType: 'lazienka', lengthM: 2.4, widthM: 2.2, heightM: 2.6 });
    const withFloor = { ...base, floorMaterialId: 'maldo-anthracite-60', wallMaterialId: 'metro-white-10x20' };
    const first = estimateRoomCost(withFloor);
    const larger = estimateRoomCost({ ...withFloor, lengthM: 3.2 });
    const edited = estimateRoomCost({ ...withFloor, priceOverrides: { 'maldo-anthracite-60': 100 } });
    expect(first.totalPLN).toBeGreaterThan(0);
    expect(larger.byCategory.podloga).toBeGreaterThan(first.byCategory.podloga);
    expect(edited.byCategory.podloga).toBeGreaterThan(first.byCategory.podloga);
    expect(first.byCategory.sciany).toBeGreaterThan(0);
    const withLabor = estimateRoomCost({ ...withFloor, includeLabor: true });
    expect(withLabor.laborTotalPLN).toBeGreaterThan(0);
    expect(withLabor.totalPLN).toBeGreaterThan(first.totalPLN);
  });

  it('exports selected finishes to the shopping bridge and keeps them after save', () => {
    let state = createEditorState(
      createRoomDesign({ name: 'Salon', roomType: 'salon', lengthM: 4, widthM: 3.5, heightM: 2.6 })
    );
    state = reduceEditor(state, { type: 'setFloorMaterial', materialId: 'calgary-laminate' });
    state = reduceEditor(state, { type: 'setWallMaterial', materialId: 'magnat-white-5l' });
    const design = currentDesign(state);
    const suggestions = buildMaterialSuggestions(design);
    expect(suggestions.some((item) => item.materialId === 'designer-finish-calgary-laminate')).toBe(true);
    expect(suggestions.some((item) => item.materialId === 'designer-finish-magnat-white-5l')).toBe(true);
    const restored = parseDesign(serializeDesign(design));
    expect(restored?.floorMaterialId).toBe('calgary-laminate');
    expect(restored?.wallMaterialId).toBe('magnat-white-5l');
  });
});
