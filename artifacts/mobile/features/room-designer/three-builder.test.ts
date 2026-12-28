import { describe, expect, it } from 'vitest';
import { createRoomDesign } from './factory';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { buildThreeRoom, updateWallCutaway } from './three-builder';
import { cameraForPreset } from './camera';

describe('3D room scene', () => {
  it('builds walls, floor, openings and furniture meshes', () => {
    const design = createRoomDesign({ roomType: 'salon', withStarterLayout: true });
    const root = buildThreeRoom(design, 'isometric');
    expect(root.getObjectByName('floor')).toBeTruthy();
    expect(root.getObjectByName('wall-north')).toBeTruthy();
    expect(root.getObjectByName(`item-${design.items[0].id}`)).toBeTruthy();
    expect(root.getObjectByName(design.openings[0].id)).toBeTruthy();
  });

  it('updates the 3D scene after furniture is added or recolored', () => {
    let state = createEditorState(createRoomDesign({ roomType: 'biuro', withStarterLayout: false }));
    state = reduceEditor(state, { type: 'addItem', kind: 'desk' });
    const desk = currentDesign(state).items[0];
    state = reduceEditor(state, { type: 'recolorItem', id: desk.id, color: '#1E293B' });
    const root = buildThreeRoom(currentDesign(state), 'corner');
    expect(root.getObjectByName(`item-${desk.id}`)).toBeTruthy();
  });

  it('hides camera-facing walls except in the interior preset', () => {
    const design = createRoomDesign({ roomType: 'salon', withStarterLayout: false });
    const root = buildThreeRoom(design, 'isometric');
    const pose = cameraForPreset('isometric', design);
    updateWallCutaway(root, design, pose.position, 'isometric');
    const hidden = ['wall-north', 'wall-south', 'wall-east', 'wall-west'].filter(
      (name) => root.getObjectByName(name)?.visible === false
    );
    expect(hidden.length).toBeGreaterThan(0);

    updateWallCutaway(root, design, cameraForPreset('interior', design).position, 'interior');
    expect(root.getObjectByName('wall-north')?.visible).toBe(true);
    expect(root.getObjectByName('wall-south')?.visible).toBe(true);
  });
});
