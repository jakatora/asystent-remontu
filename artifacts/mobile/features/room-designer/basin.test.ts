import { describe, expect, it } from 'vitest';
import { Box3 } from 'three';
import { basinDetails, basinKind } from './basin';
import { createPlacedItem, createRoomDesign } from './factory';
import { restoreModel } from './fixture-products';
import { buildFurnitureModel } from './furniture-models';
import { mountSuggestion, checkFit } from './model-fit';
import { canAdjustMount, itemBaseYM } from './placement';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { estimateRoomCost } from './room-cost';
import { buildOrders } from './room-orders';
import { parseDesign, serializeDesign } from './serialize';
import { localDepartment } from './shop-browser';
import { browseFixtures, candidateForCard, completeCard, suggestKind } from './store-furniture';
import { mountLayout, mountLines } from './wall-mount';

const room = createRoomDesign({ roomType: 'lazienka', withStarterLayout: true });
const old = room.items.find((p) => p.kind === 'washbasin')!;
const catalogue = browseFixtures('lazienka', 'szafka z umywalką');
const bySku = (sku: string) => candidateForCard(browseFixtures('lazienka', sku)[0]).model;
const model = bySku('5901771099758');
const draft = createPlacedItem('washbasin', 1.6, 1.1);
const item = { ...draft, model, widthM: 0.805, depthM: 0.455, heightM: 0.605 };
const mount = { left: '105', bottom: '26,5', segment: 'seg-1' };
const action = {
  type: 'bindModel' as const,
  id: item.id,
  draft,
  model,
  widthM: 0.805,
  depthM: 0.455,
  heightM: 0.605,
  mount,
  replaceId: old.id,
};
const state = reduceEditor(createEditorState(room), action);
const saved = parseDesign(serializeDesign(currentDesign(state)))!;
const placed = saved.items.find((p) => p.id === item.id)!;
const settings = { shareTools: false, pickup: false, postcode: '' };

describe('Vanity sets and basins', () => {
  it('matches the verified products in furniture search and the bathroom department', () => {
    const rows = localDepartment(undefined, 'lazienka').filter((r) => r.model?.vanity);
    expect(new Set(rows.map((r) => r.good.url))).toEqual(new Set(catalogue.map((c) => c.sourceUrl)));
    expect(catalogue.length).toBeGreaterThanOrEqual(179);
    expect(catalogue.filter(completeCard).length).toBeGreaterThanOrEqual(151);
    expect(catalogue.filter((c) => c.value != null).length).toBeGreaterThanOrEqual(173);
    for (const [shop, n] of [
      ['merkurymarket', 107],
      ['leroymerlin', 39],
      ['castorama', 18],
      ['bricomarche', 15],
    ] as const) {
      expect(browseFixtures('lazienka', 'szafka z umywalką', shop).length).toBeGreaterThanOrEqual(n);
    }
    for (const { good, group, section, model: c } of rows) {
      expect(group).toBe('bath');
      expect(section).toBe('Szafki z umywalką');
      expect(good.image).toMatch(/^https:\/\//);
      expect(good.price).toBe(c!.value);
      expect(good.unit).toBe(c!.kitUnit ? 'kpl.' : 'szt.');
      expect(c!.kind).toBe('washbasin');
      if (!completeCard(c!)) {
        expect(c!.basinDimensions).toBe(true);
        expect(c!.heightCm).toBeNull();
      }
    }
  });
  it('does not use a bowl height or an empty field as a kit height', () => {
    const partial = catalogue.find((c) => c.sku === '91036957')!;
    expect(partial.basinDimensions).toBe(true);
    expect(checkFit(room, { ...item, model: candidateForCard(partial).model }, ['40', '33', '']).state).toBe(
      'input'
    );
    const standing = {
      ...item,
      model: bySku('zestaw-szafka-z-umywalka-iga-60-cm-biala'),
      heightM: 0.825,
      mountM: 0.2,
    };
    expect(itemBaseYM(standing, room.heightM)).toBe(0);
    expect(canAdjustMount(standing)).toBe(false);
    expect(basinDetails(standing)?.line).toBe('Góra zestawu 82,5 cm');
    expect(mountSuggestion(room, standing, mount, old.id)).toBeUndefined();
  });
  it('raises short vessels without charging for the illustrative worktop', () => {
    const bowl = { ...item, model: bySku('229047'), heightM: 0.18, widthM: 0.43, depthM: 0.43 };
    expect(basinKind(bowl)).toBe('counter');
    expect(itemBaseYM(bowl, room.heightM)).toBeCloseTo(0.67);
    expect(basinDetails(bowl)?.note).toContain('Dobierz go osobno.');
    expect(buildFurnitureModel(bowl, null)?.getObjectByName('illustrative-worktop')).toBeDefined();
    const lines = estimateRoomCost({ ...room, items: [bowl] }).lines.filter(
      (l) => l.category === 'wyposazenie'
    );
    expect(lines).toHaveLength(1);
    expect(lines[0].unitPricePLN).toBe(bowl.model.price);
  });
  it('keeps the height while offering a clear wall and does not change the original design', () => {
    const before = JSON.stringify(room);
    const proposal = mountSuggestion(room, item, mount, old.id)!;
    expect(proposal.front).toBe('WC');
    expect(proposal.wall).toBe('Południe');
    expect(proposal.draft.bottom).toBe(mount.bottom);
    const fit = checkFit(room, item, ['80,5', '45,5', '60,5'], undefined, old.id, undefined, proposal.draft);
    expect(fit.state === 'placed' && fit.warnings).toEqual([]);
    expect(mountSuggestion(room, item, proposal.draft, old.id)).toBeUndefined();
    expect(mountSuggestion(room, item, { ...mount, bottom: '259' }, old.id)).toBeUndefined();
    expect(mountSuggestion(room, { ...item, widthM: 12 }, mount, old.id)).toBeUndefined();
    expect(JSON.stringify(room)).toBe(before);
  });
  it('rejects contact with the bath and accepts an intentional soft warning', () => {
    const bad = { segment: 'seg-0', left: '35', bottom: '26,5' };
    expect(mountLayout(room, item, bad, old.id)?.error).toBeTruthy();
    const initial = createEditorState(room);
    expect(reduceEditor(initial, { ...action, mount: bad })).toBe(initial);
    expect(placed.rotationDeg).toBe(270);
    expect(placed.mountM).toBeCloseTo(0.265);
    expect(basinDetails(placed)?.line).toBe('Góra 87 cm · dół 26,5 cm');
    expect(mountLines(saved)[0].details).toContain('góra 87 cm');
    expect(currentDesign(reduceEditor(state, { type: 'undo' })).items).toEqual(room.items);
  });
  it('uses the outside dimensions of the whole kit and a recessed bowl', () => {
    const group = buildFurnitureModel(placed, null)!;
    const box = new Box3().setFromObject(group);
    expect(box.max.x - box.min.x).toBeCloseTo(item.widthM, 5);
    expect(box.max.z - box.min.z).toBeCloseTo(item.depthM, 5);
    expect(box.min.y).toBeCloseTo(0, 5);
    expect(box.max.y).toBeCloseTo(item.heightM, 5);
    const body = new Box3().setFromObject(group.getObjectByName('vanity-body')!);
    const drain = new Box3().setFromObject(group.getObjectByName('basin-drain')!);
    expect(body.max.y).toBeLessThan(drain.min.y);
  });
  it('records a single complete kit with one price in both reports and preserves the user price', () => {
    expect(estimateRoomCost(saved).lines.find((l) => l.id === item.id)).toMatchObject({
      unit: 'kpl.',
      totalPLN: 448,
      quantity: 1,
    });
    const rows = buildOrders([saved], settings).lines.filter((l) => l.url === model.url);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ unit: 'kpl.', amount: 44800, quantity: 1 });
    const changed = { ...saved, priceOverrides: { [item.id]: 399.99 } };
    expect(buildOrders([changed], settings).lines.find((l) => l.url === model.url)?.amount).toBe(39999);
    expect(basinDetails({ ...item, model: bySku('115683') })?.tap).toBe('Bateria osobno.');
  });
  it('restores a manual cabinet type, drops unsupported choices and gives a verified card priority', () => {
    expect(suggestKind('Szafka wisząca z umywalką')).toBe('washbasin');
    expect(suggestKind('Szafka wisząca bez umywalki')).toBe('wall-cabinet');
    expect(suggestKind('Szafka pod umywalkę')).not.toBe('washbasin');
    const manual = {
      name: 'Szafka z umywalką Venus 50 cm',
      url: 'https://www.bricomarche.pl/szafka-z-umywalka-venus-50-cm',
      basinType: 'hanging' as const,
    };
    expect(restoreModel({ ...manual, basinType: 'bad' })?.basinType).toBeUndefined();
    expect(basinKind({ ...item, model: { ...model, basinType: 'standing' } })).toBe('hanging');
    const changed = reduceEditor(createEditorState(room), { ...action, model: manual });
    const restored = parseDesign(serializeDesign(currentDesign(changed)))!;
    expect(basinKind(restored.items.find((i) => i.id === item.id)!)).toBe('hanging');
    const floor = reduceEditor(changed, {
      ...action,
      model: { ...manual, basinType: 'standing' },
      draft: undefined,
      mount: undefined,
      replaceId: undefined,
    });
    const moved = currentDesign(floor).items.find((i) => i.id === item.id)!;
    expect(moved.mountM).toBeUndefined();
    expect(basinKind(moved)).toBe('standing');
  });
});
