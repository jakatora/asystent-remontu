import { describe, expect, it } from 'vitest';
import { createArrangement } from './templates';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { createPlacedItem, createRoomDesign, duplicateAsVariant } from './factory';
import { collidingIds } from './geometry';
import {
  countInstallations,
  formatInstallationSummary,
  itemBaseYM,
  snapItemToWall,
} from './placement';
import { compareDesign } from './variants';
import { parseDesign, serializeDesign } from './serialize';
import { buildThreeRoom } from './three-builder';
import { buildMaterialSuggestions } from './materials-bridge';
import { shortcutFromKeyboardEvent } from './shortcuts';

describe('wall-mounted items', () => {
  it('places a wall TV on the nearest wall at a realistic mounting height', () => {
    let state = createEditorState(createRoomDesign({ roomType: 'salon', withStarterLayout: false }));
    state = reduceEditor(state, { type: 'addItem', kind: 'wall-tv' });
    const tv = currentDesign(state).items.find((item) => item.kind === 'wall-tv')!;
    expect(tv).toBeTruthy();
    const snapped = snapItemToWall(currentDesign(state), { ...tv, x: 2.4, y: 0.2 });
    expect(snapped.y).toBeLessThan(0.2);
    expect(snapped.rotationDeg).toBe(0);
    expect(itemBaseYM(tv, 2.7)).toBeGreaterThan(0.6);
    const root = buildThreeRoom({ ...currentDesign(state), items: [snapped] }, 'interior');
    const mesh = root.getObjectByName(`item-${snapped.id}`);
    expect(mesh).toBeTruthy();
    expect(mesh!.position.y).toBeGreaterThan(0.6);
  });

  it('keeps a wall-mounted item from colliding with floor furniture', () => {
    const sofa = createPlacedItem('sofa', 2.1, 0.55);
    const tv = snapItemToWall(
      { lengthM: 5.2, widthM: 4 },
      createPlacedItem('wall-tv', 2.1, 0.08)
    );
    expect(collidingIds([sofa, tv]).size).toBe(0);
  });
});

describe('installations layer', () => {
  it('counts outlets, switches and light points and formats a Polish summary', () => {
    const design = createArrangement('modern-living');
    const counts = countInstallations(design.items);
    expect(counts.outlets).toBeGreaterThanOrEqual(3);
    expect(counts.switches).toBeGreaterThanOrEqual(1);
    expect(counts.lightPoints).toBeGreaterThanOrEqual(2);
    expect(formatInstallationSummary(counts)).toContain('gniazd');
    expect(formatInstallationSummary({ outlets: 6, switches: 2, lightPoints: 2 })).toBe(
      '6 gniazdek · 2 włączniki · 2 punkty świetlne'
    );
  });

  it('adds installation shopping quantities and persists the layer flag', () => {
    let state = createEditorState(createRoomDesign({ roomType: 'biuro', withStarterLayout: false }));
    state = reduceEditor(state, { type: 'addItem', kind: 'outlet' });
    state = reduceEditor(state, { type: 'addItem', kind: 'light-switch' });
    state = reduceEditor(state, { type: 'addItem', kind: 'ceiling-light-point' });
    const design = currentDesign(state);
    expect(design.showInstallations).toBe(true);
    const suggestions = buildMaterialSuggestions(design);
    expect(suggestions.find((item) => item.materialId === 'designer-outlets')?.quantity).toBe(1);
    const parsed = parseDesign(serializeDesign(design));
    expect(parsed?.showInstallations).toBe(true);
    expect(parsed?.items.some((item) => item.kind === 'outlet')).toBe(true);
  });
});

describe('room layout variants', () => {
  it('duplicates a design as variant B and compares area, finishes and quantities', () => {
    const source = createArrangement('scandi-bedroom');
    const { source: labeled, variant } = duplicateAsVariant(source, [source]);
    expect(labeled.variantLabel).toBe('A');
    expect(variant.variantLabel).toBe('B');
    expect(variant.variantGroupId).toBe(labeled.variantGroupId);
    expect(variant.name).toContain('Wariant B');
    expect(variant.id).not.toBe(source.id);
    expect(variant.items).toHaveLength(source.items.length);

    const left = compareDesign(labeled);
    const right = compareDesign({ ...variant, floorFinish: 'tiles', wallFinish: 'tiles' });
    expect(left.floorM2).toBe(right.floorM2);
    expect(left.itemCount).toBe(right.itemCount);
    expect(right.floorFinish).toBe('tiles');
    expect(left.flooringM2).toBeGreaterThan(0);
    expect(left.installations.outlets).toBeGreaterThan(0);
  });
});

describe('web keyboard shortcuts', () => {
  it('maps rotate, delete, undo, redo and arrow nudges', () => {
    expect(shortcutFromKeyboardEvent({ key: 'r', shiftKey: false, metaKey: false, ctrlKey: false })).toEqual({
      type: 'rotate',
      stepDeg: 90,
    });
    expect(shortcutFromKeyboardEvent({ key: 'R', shiftKey: true, metaKey: false, ctrlKey: false })).toEqual({
      type: 'rotate',
      stepDeg: 15,
    });
    expect(shortcutFromKeyboardEvent({ key: 'Delete', shiftKey: false, metaKey: false, ctrlKey: false })).toEqual({
      type: 'remove',
    });
    expect(shortcutFromKeyboardEvent({ key: 'z', shiftKey: false, metaKey: false, ctrlKey: true })).toEqual({
      type: 'undo',
    });
    expect(shortcutFromKeyboardEvent({ key: 'z', shiftKey: true, metaKey: true, ctrlKey: false })).toEqual({
      type: 'redo',
    });
    expect(shortcutFromKeyboardEvent({ key: 'ArrowLeft', shiftKey: false, metaKey: false, ctrlKey: false })).toEqual({
      type: 'nudge',
      dx: -0.1,
      dy: 0,
    });
  });
});
