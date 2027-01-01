import { describe, it, expect } from 'vitest';
import { FIXTURES } from '@/data/designer-models';
import { createRoomDesign, duplicateAsVariant, duplicateDesign } from './factory';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { estimateRoomCost } from './room-cost';
import { shoppingLinesFromCost } from './cost-export';
import { parseDesign, serializeDesign } from './serialize';
import { furnitureMatches, restoreModel } from './fixture-products';
import { parseProductLink } from './product-link';
import { toGood } from './products';

const sample = furnitureMatches('shower', 'Beloya', 'castorama').find((c) => c.sku === '3663602317128')!;
const model = { name: sample.name, url: sample.sourceUrl, price: sample.value, fetchedAt: sample.fetchedAt };

function setup() {
  const room = createRoomDesign({ roomType: 'lazienka', lengthM: 4, widthM: 3 });
  const scene = reduceEditor(createEditorState(room), { type: 'addItem', kind: 'shower' });
  const id = scene.selectedItemId!;
  const bind = { type: 'bindModel' as const, id, model, widthM: 0.8, depthM: 0.8, heightM: 1.95 };
  return { scene, id, bind };
}

describe('real furniture in the room and in the quote', () => {
  it('only offers confirmed products with valid dimensions and prices', () => {
    for (const f of FIXTURES) {
      expect(parseProductLink(f.sourceUrl)).toMatchObject({ sku: f.sku, store: f.store });
      if (f.store === 'castorama' && f.image) expect(f.image).toContain('~' + f.sku + '_');
      if (f.value != null) expect(f.value).toBeGreaterThan(0);
      expect(f.currency).toBe('PLN');
      expect([f.widthCm, f.heightCm, f.depthCm].every((n) => n > 0)).toBe(true);
    }
    for (const shop of ['bricomarche', 'leroymerlin', 'castorama', 'merkurymarket'] as const) {
      expect(furnitureMatches('shower', '', shop).length).toBeGreaterThan(0);
    }
    expect(furnitureMatches('toilet', 'Beloya', 'castorama')).toHaveLength(0);
    expect(restoreModel({ ...model, url: 'javascript:example()' })).toBeUndefined();
  });
  it('replaces a generic fixture and retains its exact reference, measured size and price across save and undo', () => {
    const { scene, id, bind } = setup();
    expect(reduceEditor(scene, { ...bind, heightM: 3.9 })).toBe(scene);
    const changed = reduceEditor(scene, bind);
    const saved = parseDesign(serializeDesign(currentDesign(changed)))!;
    expect(saved.items[0]).toMatchObject({ id, model, widthM: 0.8, depthM: 0.8, heightM: 1.95 });
    const rows = shoppingLinesFromCost(saved).filter((l) => l.name === model.name);
    expect(rows).toHaveLength(1);
    expect(rows[0].estimatedPrice).toBe(798);
    expect(rows[0].notes).toContain(model.url);
    expect(currentDesign(reduceEditor(changed, { type: 'undo' })).items[0].model).toBeUndefined();
    expect(currentDesign(reduceEditor(changed, { type: 'unbindModel', id })).items[0].model).toBeUndefined();
  });
  it('moves a shopping piece to the plan exactly once and preserves user prices in a new variant', () => {
    const { scene, id, bind } = setup();
    const good = toGood(parseProductLink(model.url)!);
    let state = reduceEditor(scene, { type: 'setGood', good });
    state = reduceEditor(state, bind);
    expect(currentDesign(state).goods).toEqual([]);
    state = reduceEditor(state, { type: 'setPriceOverride', key: id, pricePLN: 699.9 });
    const room = currentDesign(state);
    for (const copy of [duplicateDesign(room), duplicateAsVariant(room, []).variant]) {
      expect(copy.items[0].id).not.toBe(id);
      expect(shoppingLinesFromCost(copy).find((l) => l.name === model.name)?.estimatedPrice).toBe(699.9);
    }
    state = reduceEditor(state, { type: 'toggleItemOwned', id });
    expect(shoppingLinesFromCost(duplicateDesign(currentDesign(state))).some((l) => l.name === model.name)).toBe(
      false
    );
  });
  it('never applies a generic fixture estimate when the store price is missing', () => {
    const { scene, id, bind } = setup();
    const state = reduceEditor(scene, { ...bind, model: { url: model.url, name: model.name } });
    const cost = estimateRoomCost(currentDesign(state));
    expect(cost.lines.find((l) => l.id === id)).toMatchObject({ missing: true, totalPLN: 0 });
    expect(cost.missingCount).toBeGreaterThan(0);
  });
});
