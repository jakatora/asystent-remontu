import { describe, expect, it } from 'vitest';
import { createArrangement } from './templates';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { resolveWallSurface } from './walls';
import { clearanceGuides } from './clearance';
import { computeRoomAreas } from './geometry';
import { snapshotFileName, isPngDataUrl } from './snapshot';
import { parseDesign, serializeDesign } from './serialize';
import { lightingBackground } from './three-builder';

describe('per-wall finishes and lighting', () => {
  it('sets an accent wall and can apply one finish to every wall', () => {
    let state = createEditorState(createArrangement('modern-living'));
    state = reduceEditor(state, {
      type: 'setWallFinish',
      wall: 'west',
      wallFinish: 'brick',
      wallColor: '#B45309',
    });
    const design = currentDesign(state);
    expect(resolveWallSurface(design, 'west')).toEqual({ finish: 'brick', color: '#B45309' });
    expect(resolveWallSurface(design, 'north').finish).toBe('slats');

    state = reduceEditor(state, { type: 'applyWallFinishToAll', wallFinish: 'paint', wallColor: '#F8FAFC' });
    const all = currentDesign(state);
    expect(all.wallOverrides).toBeUndefined();
    expect(resolveWallSurface(all, 'east')).toEqual({ finish: 'paint', color: '#F8FAFC' });
  });

  it('stores lighting moods and maps them to scene backgrounds', () => {
    let state = createEditorState(createArrangement('scandi-bedroom'));
    state = reduceEditor(state, { type: 'setLightingMood', lightingMood: 'evening' });
    expect(currentDesign(state).lightingMood).toBe('evening');
    expect(lightingBackground('evening')).not.toBe(lightingBackground('day'));
    const parsed = parseDesign(serializeDesign(currentDesign(state)));
    expect(parsed?.lightingMood).toBe('evening');
    expect(parsed?.wallOverrides?.north?.finish).toBeUndefined();
  });
});

describe('openings, clearance and snapshots', () => {
  it('moves and resizes a window and recalculates net wall area', () => {
    let state = createEditorState(createArrangement('modern-living'));
    const window = currentDesign(state).openings.find((opening) => opening.kind === 'window');
    expect(window).toBeTruthy();
    const before = computeRoomAreas(currentDesign(state)).netWallM2;
    state = reduceEditor(state, {
      type: 'updateOpening',
      id: window!.id,
      patch: { wall: 'east', offsetM: 0.4, widthM: window!.widthM + 0.3, heightM: window!.heightM + 0.2 },
    });
    const updated = currentDesign(state).openings.find((opening) => opening.id === window!.id)!;
    expect(updated.wall).toBe('east');
    expect(updated.widthM).toBeGreaterThan(window!.widthM);
    expect(computeRoomAreas(currentDesign(state)).netWallM2).toBeLessThan(before);
  });

  it('reports centimetre clearances and nudges a selected item', () => {
    let state = createEditorState(createArrangement('modern-living'));
    const sofa = currentDesign(state).items.find((item) => item.kind === 'sofa')!;
    const before = clearanceGuides(currentDesign(state), sofa.id)!;
    expect(before.southCm).toBeGreaterThanOrEqual(0);
    state = reduceEditor(state, { type: 'nudgeItem', id: sofa.id, dx: 0, dy: -0.2 });
    const after = clearanceGuides(currentDesign(state), sofa.id)!;
    expect(after.southCm).toBeGreaterThan(before.southCm);
  });

  it('builds a snapshot filename and validates png data urls', () => {
    expect(snapshotFileName('Nowoczesny salon', 'evening')).toContain('evening');
    expect(isPngDataUrl('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB')).toBe(true);
    expect(isPngDataUrl('not-an-image')).toBe(false);
  });
});
