import { describe, expect, it } from 'vitest';
import type { PlacedItem } from '@/types/room-designer';
import { createOpening, createPlacedItem, createRoomDesign } from './factory';
import {
  createEditorState,
  currentDesign,
  reduceEditor,
  editorCanUndo,
  editorCanRedo,
  type EditorState,
} from './reducer';
import { parseDesign, serializeDesign } from './serialize';
import { initialMount } from './wall-mount';
import { itemBaseYM } from './placement';

function room(...items: PlacedItem[]) {
  return {
    ...createRoomDesign({
      roomType: 'salon',
      lengthM: 5.2,
      widthM: 4,
      heightM: 2.7,
      withStarterLayout: false,
    }),
    items,
    openings: [],
    snapEnabled: true,
  };
}
const sofa = createPlacedItem('sofa', 2.6, 2.2);
const tv = createPlacedItem('wall-tv', 1.3, 0.04);
const first = (s: EditorState) => currentDesign(s).items[0];
const undo = (s: EditorState) => reduceEditor(s, { type: 'undo' });
const redo = (s: EditorState) => reduceEditor(s, { type: 'redo' });
const move = (s: EditorState, x: number, y: number, recordHistory = false) =>
  reduceEditor(s, { type: 'moveItem', id: sofa.id, x, y, recordHistory });

describe('One history entry per furniture gesture', () => {
  it('survives a long drag, snapping, pointer-up at the preview position and another drag', () => {
    let s = createEditorState(room(sofa));
    for (let i = 1; i <= 200; i++) s = move(s, sofa.x + i / 250, sofa.y + i / 500);
    const preview = first(s);
    expect(preview).toMatchObject({ x: 3.4, y: 2.6 });
    s = move(s, 3.4, 2.6, true);
    expect(s.itemGesture).toBeUndefined();
    expect(s.history.past).toHaveLength(1);
    const back = undo(s);
    expect(first(back)).toEqual(sofa);
    expect(editorCanUndo(back)).toBe(false);
    expect(first(redo(back))).toEqual(preview);
    const next = move(move(s, 2.1, 1.3), 1.9, 1.2, true);
    expect(first(undo(next))).toEqual(preview);
    expect(first(undo(undo(next)))).toEqual(sofa);
    expect(first(redo(undo(next)))).toMatchObject({ x: 1.9, y: 1.2 });
  });

  it('preserves redo on a cancelled drag or a return to the start', () => {
    const base = undo(move(createEditorState(room(sofa)), 3.1, 1.2, true));
    const preview = move(base, 2, 2);
    expect(editorCanRedo(preview)).toBe(false);
    expect(reduceEditor(preview, { type: 'cancelItemGesture', id: 'other' })).toBe(preview);
    for (const s of [
      reduceEditor(preview, { type: 'cancelItemGesture', id: sofa.id }),
      move(preview, sofa.x, sofa.y, true),
    ]) {
      expect(editorCanUndo(s)).toBe(false);
      expect(editorCanRedo(s)).toBe(true);
      expect(first(s)).toEqual(sofa);
      expect(first(redo(s))).toMatchObject({ x: 3.1, y: 1.2 });
      expect(s.itemGesture).toBeUndefined();
    }
    expect(move(base, sofa.x, sofa.y, true)).toBe(base);
  });

  it('ends a preview before an unrelated edit or a move of a different item', () => {
    const other = createPlacedItem('plant', 1, 1);
    const preview = move(createEditorState(room(sofa, other)), 3, 2);
    const renamed = reduceEditor(preview, { type: 'rename', name: 'Pokój po zmianie' });
    expect(renamed.itemGesture).toBeUndefined();
    expect(first(undo(renamed))).toEqual(first(preview));
    const second = reduceEditor(preview, {
      type: 'moveItem',
      id: other.id,
      x: 2,
      y: 1,
      recordHistory: false,
    });
    expect(second.history.past).toHaveLength(2);
    const cancelled = reduceEditor(second, { type: 'cancelItemGesture', id: other.id });
    expect(currentDesign(cancelled).items).toEqual(currentDesign(preview).items);
    expect(first(undo(cancelled))).toEqual(sofa);
  });

  it('groups incremental rotation without an extra step on release', () => {
    let s = createEditorState(room(sofa));
    for (let i = 0; i < 6; i++)
      s = reduceEditor(s, { type: 'rotateItem', id: sofa.id, stepDeg: 15, recordHistory: false });
    s = reduceEditor(s, { type: 'finishItemGesture', id: sofa.id });
    expect(first(s).rotationDeg).toBe(90);
    expect(s.itemGesture).toBeUndefined();
    expect(first(undo(s))).toEqual(sofa);
    expect(first(redo(undo(s))).rotationDeg).toBe(90);
    expect(s.history.past).toHaveLength(1);
  });

  it('keeps lateral movement and mounting height together after undo, redo and reload', () => {
    let s = createEditorState(room(tv));
    const id = tv.id;
    s = reduceEditor(s, { type: 'moveItem', id, x: 2, y: 0.04, recordHistory: false });
    s = reduceEditor(s, { type: 'liftItem', id, baseM: 1.22, recordHistory: false });
    s = reduceEditor(s, { type: 'moveItem', id, x: 3.3, y: 0.04, baseM: 1.334, recordHistory: true });
    const target = first(s);
    expect(target).toMatchObject({ x: 3.3, y: 0.04, mountM: 1.334 });
    expect(s.history.past).toHaveLength(1);
    expect(first(undo(s))).toEqual(tv);
    expect(first(redo(undo(s)))).toEqual(target);
    const raw = serializeDesign(currentDesign(s));
    expect(raw).not.toContain('itemGesture');
    expect(parseDesign(raw)?.items[0]).toMatchObject({ x: 3.3, mountM: 1.334 });
  });

  it('checks a diagonal wall drag as a single placement against windows and the ceiling', () => {
    const s = createEditorState({ ...room(tv), openings: [createOpening('window', 'north', 2.4)] });
    const moveTv = { type: 'moveItem', id: tv.id, x: 3, y: 0.04, baseM: 1.1 } as const;
    expect(reduceEditor(s, moveTv)).toBe(s);
    const lower = reduceEditor(s, { ...moveTv, baseM: 0.1, recordHistory: false });
    expect(first(lower)).toMatchObject({ x: 3, mountM: 0.1 });
    const release = reduceEditor(lower, moveTv);
    expect(first(release)).toEqual(first(lower));
    expect(release.itemGesture).toBeUndefined();
    expect(first(undo(release))).toEqual(tv);
    for (const baseM of [-1, NaN, Infinity, 2.4])
      expect(reduceEditor(s, { type: 'liftItem', id: tv.id, baseM })).toBe(s);
    const floor = createEditorState(room(sofa));
    expect(reduceEditor(floor, { type: 'liftItem', id: sofa.id, baseM: 1 })).toBe(floor);
    expect(move(floor, NaN, 2)).toBe(floor);
  });

  it('uses the lower edge for a device and converts to the centre coordinate exactly once', () => {
    const device = createPlacedItem('outlet', 1.3, 0.04);
    const s = createEditorState(room(device));
    const raised = reduceEditor(s, { type: 'liftItem', id: device.id, baseM: 1.04 });
    expect(itemBaseYM(first(raised), 2.7)).toBeCloseTo(1.04);
    expect(initialMount(currentDesign(raised), first(raised)).bottom).toBe('110');
    expect(first(undo(raised))).toEqual(device);
  });
});
