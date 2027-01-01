import { describe, it, expect } from 'vitest';
import { Box3, Vector3 } from 'three';
import { createPlacedItem, createRoomDesign } from './factory';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { parseDesign, serializeDesign } from './serialize';
import { tubProfile, tubRing, tubTapZ, tubNotes, readTubProfile } from './tub-profile';
import { tubMesh } from './tub-mesh';
import { FIXTURES } from '@/data/designer-models';
import { candidateForCard } from './store-furniture';
import { buildRoomCostHtml } from './cost-export';

const tub = {
  ...createPlacedItem('bathtub', 1.45, 1.3),
  id: 'tub',
  widthM: 1.7,
  depthM: 0.75,
  heightM: 0.58,
};
const room = {
  ...createRoomDesign({
    roomType: 'lazienka',
    lengthM: 3.2,
    widthM: 2.6,
    heightM: 2.55,
    withStarterLayout: false,
  }),
  items: [tub],
  openings: [],
};

describe('Tub visualisation', () => {
  it('keeps the outline, body envelope and tap position in agreement', () => {
    for (const shape of ['oval', 'rectangle', 'flatBack'] as const) {
      const t = { ...tub, tubProfile: shape };
      const model = tubMesh(t, '#222222');
      const extents = new Box3().setFromObject(model).getSize(new Vector3());
      expect(extents.x).toBeCloseTo(t.widthM, 5);
      expect(extents.z).toBeCloseTo(t.depthM, 5);
      expect(extents.y).toBeCloseTo(t.heightM, 5);
      const points = tubRing(shape, t.widthM, t.depthM);
      expect(Math.max(...points.map(([x]) => x))).toBeCloseTo(extents.x / 2);
      expect(Math.min(...points.map(([, z]) => z))).toBeCloseTo(-extents.z / 2);
      expect(tubTapZ(t, 0.48)).toBeCloseTo(tubTapZ(t, -0.48));
    }
    expect(tubTapZ({ ...tub, tubProfile: 'oval' }, 0.48)).toBeGreaterThan(tubTapZ(tub, 0.48) + 0.04);
  });
  it('changes only the illustrated contour, saves it, exports it as illustrative and supports undo', () => {
    const initial = createEditorState(room);
    const changed = reduceEditor(initial, { type: 'tubProfile', id: tub.id, profile: 'flatBack' });
    const saved = parseDesign(serializeDesign(currentDesign(changed)))!;
    expect(saved.items[0].tubProfile).toBe('flatBack');
    expect(saved.items[0].widthM).toBe(tub.widthM);
    expect(tubNotes(saved)[0]).toContain('170 × 75 × 58 cm');
    expect(buildRoomCostHtml(saved)).toContain('Własny obrys poglądowy');
    expect(currentDesign(reduceEditor(changed, { type: 'undo' })).items[0].tubProfile).toBeUndefined();
    expect(readTubProfile(tub, 'other')).toBeUndefined();
    expect(readTubProfile({ ...tub, kind: 'washer' }, 'oval')).toBeUndefined();
  });
  it('keeps a confirmed oval even if incompatible data is restored', () => {
    const card = FIXTURES.find((t) => t.kind === 'bathtub' && t.bath?.shape === 'oval')!;
    const placed = { ...tub, model: candidateForCard(card).model };
    expect(readTubProfile(placed, 'rectangle')).toBeUndefined();
    expect(tubProfile({ ...placed, tubProfile: 'rectangle' })).toBe('oval');
  });
});
