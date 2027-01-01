import { describe, expect, it } from 'vitest';
import { Box3 } from 'three';
import { createPlacedItem, createRoomDesign } from './factory';
import { checkFit } from './model-fit';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { parseDesign, serializeDesign } from './serialize';
import { searchLocalGoods } from './shop-browser';
import { candidateForCard, browseFixtures } from './store-furniture';
import { FIXTURES } from '@/data/designer-models';
import { lightLabel, lightPreview } from './lamp-data';
import { buildThreeRoom, disposeObject } from './three-builder';

function place(sku: string) {
  const room = createRoomDesign({
    roomType: 'lazienka',
    heightM: 2.6,
    lengthM: 2.6,
    widthM: 2.2,
    withStarterLayout: false,
  });
  const item = createPlacedItem('ceiling-lamp', 1.3, 1.1);
  const card = FIXTURES.find((c) => c.store === 'merkurymarket' && c.sku === sku)!;
  const fields = [card.widthCm, card.depthCm, card.heightCm].map((n) => String(n).replace('.', ','));
  expect(checkFit(room, item, fields).state).toBe('placed');
  return reduceEditor(createEditorState({ ...room, lightingMood: 'evening' }), {
    type: 'bindModel',
    id: item.id,
    draft: item,
    model: candidateForCard(card).model,
    widthM: card.widthCm / 100,
    depthM: card.depthCm / 100,
    heightM: card.heightCm / 100,
  });
}
describe('Light fittings and evening mode', () => {
  it('retains the exact height of a 2.5 cm flush light on restoring a saved room', () => {
    const room = currentDesign(place('201945'));
    const restored = parseDesign(serializeDesign(room))!;
    expect(restored.items[0].heightM).toBe(0.025);
    expect(checkFit(room, room.items[0], ['23', '23', '0,9']).state).toBe('input');
    expect(checkFit(room, createPlacedItem('floor-lamp', 1, 1), ['23', '23', '2,5']).state).toBe('input');
    expect(lightPreview(restored.items[0], restored).light?.kelvin).toBeUndefined();
  });
  it('mounts the measured housing at ceiling height, lighting just beneath the diffuser', () => {
    const room = currentDesign(place('237490'));
    const item = room.items[0];
    const preview = lightPreview(item, room);
    expect(lightLabel(preview.light)).toBe('2700 lm · 4000 K · IP20');
    const root = buildThreeRoom(room);
    const fitting = root.getObjectByName('item-' + item.id)!;
    const bounds = new Box3().setFromObject(fitting);
    expect(fitting.getObjectByName('ceiling-housing')).toBeDefined();
    expect(bounds.max.y).toBeCloseTo(2.6, 4);
    expect(bounds.min.y).toBeCloseTo(2.55, 4);
    expect(bounds.max.x - bounds.min.x).toBeCloseTo(0.305, 4);
    const light = root.getObjectByName('lamp-light-' + item.id)!;
    expect(light.position.y).toBeCloseTo(2.515, 4);
    disposeObject(root);
  });
  it('toggles only the requested lamp, supports undo and keeps its price on reload', () => {
    const state = place('237490');
    const room = currentDesign(state);
    const id = room.items[0].id;
    const off = reduceEditor(state, { type: 'toggleLamp', id });
    const restored = parseDesign(serializeDesign(currentDesign(off)))!;
    expect(restored.items[0].lightOff).toBe(true);
    expect(restored.items[0].model?.price).toBe(139.99);
    const root = buildThreeRoom(restored);
    expect(root.getObjectByName('item-' + id)).toBeDefined();
    expect(root.getObjectByName('lamp-light-' + id)).toBeUndefined();
    disposeObject(root);
    expect(currentDesign(reduceEditor(off, { type: 'undo' })).items[0].lightOff).toBeFalsy();
    expect(reduceEditor(state, { type: 'toggleLamp', id: 'missing' })).toBe(state);
  });
  it('searches by stated lighting data with or without a space before units', () => {
    for (const q of ['czarna lampa sufitowa 2700lm 4000 K IP20', 'plafony 2700 lm 4000K IP 20']) {
      expect(searchLocalGoods(q).some((g) => g.id === 'store:merkurymarket:237490')).toBe(true);
      expect(browseFixtures('salon', q).some((c) => c.sku === '237490')).toBe(true);
    }
  });
  it('distinguishes per-piece prices, optional data and verified store links', () => {
    const lights = FIXTURES.filter((c) => c.light);
    expect(lights.length).toBeGreaterThan(200);
    expect(new Set(lights.map((l) => l.store)).size).toBe(4);
    for (const card of lights) {
      expect(card.image).toMatch(/^https:\/\//);
      if (card.light?.ip) expect(card.light.ip).toMatch(/^IP\d{2}$/);
      if (card.light?.kelvin) expect(card.light.kelvin).toBeGreaterThanOrEqual(1500);
      if (card.value != null) expect(card.value).toBeGreaterThan(0);
    }
  });
});
