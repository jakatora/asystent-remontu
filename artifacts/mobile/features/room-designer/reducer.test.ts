import { describe, expect, it } from 'vitest';
import { createRoomDesign } from './factory';
import {
  createEditorState,
  currentDesign,
  editorCanRedo,
  editorCanUndo,
  reduceEditor,
} from './reducer';
import { buildSceneGraph, sceneItemIds } from './scene3d';
import { cameraForPreset, wallsHiddenForCamera } from './camera';

describe('room designer editor state', () => {
  it('adds, moves, rotates, resizes, duplicates and removes furniture', () => {
    let state = createEditorState(createRoomDesign({ roomType: 'salon', withStarterLayout: false }));
    state = reduceEditor(state, { type: 'addItem', kind: 'sofa' });
    const sofaId = currentDesign(state).items[0].id;
    expect(currentDesign(state).items).toHaveLength(1);

    state = reduceEditor(state, { type: 'addItem', kind: 'armchair' });
    expect(currentDesign(state).items).toHaveLength(2);
    const [first, second] = currentDesign(state).items;
    expect(Math.hypot(first.x - second.x, first.y - second.y)).toBeGreaterThan(0.4);

    state = reduceEditor(state, { type: 'moveItem', id: sofaId, x: 1.4, y: 1.2 });
    expect(currentDesign(state).items[0].x).toBeGreaterThan(0);

    state = reduceEditor(state, { type: 'rotateItem', id: sofaId });
    expect(currentDesign(state).items[0].rotationDeg).toBe(90);
    state = reduceEditor(state, { type: 'rotateItem', id: sofaId, stepDeg: 15 });
    expect(currentDesign(state).items[0].rotationDeg).toBe(105);

    state = reduceEditor(state, { type: 'resizeItem', id: sofaId, widthM: 2.4, depthM: 1 });
    expect(currentDesign(state).items[0].widthM).toBe(2.4);

    state = reduceEditor(state, { type: 'recolorItem', id: sofaId, color: '#334155' });
    expect(currentDesign(state).items[0].color).toBe('#334155');

    state = reduceEditor(state, { type: 'duplicateItem', id: sofaId });
    expect(currentDesign(state).items).toHaveLength(3);

    state = reduceEditor(state, { type: 'removeItem', id: sofaId });
    expect(currentDesign(state).items).toHaveLength(2);
  });

  it('supports undo and redo', () => {
    let state = createEditorState(createRoomDesign({ roomType: 'kuchnia', withStarterLayout: false }));
    state = reduceEditor(state, { type: 'addItem', kind: 'fridge' });
    expect(editorCanUndo(state)).toBe(true);
    state = reduceEditor(state, { type: 'undo' });
    expect(currentDesign(state).items).toHaveLength(0);
    expect(editorCanRedo(state)).toBe(true);
    state = reduceEditor(state, { type: 'redo' });
    expect(currentDesign(state).items).toHaveLength(1);
  });

  it('applies finishes and keeps 3D scene items in sync', () => {
    let state = createEditorState(createRoomDesign({ roomType: 'sypialnia', withStarterLayout: false }));
    state = reduceEditor(state, { type: 'addItem', kind: 'bed' });
    state = reduceEditor(state, { type: 'applyStyle', stylePreset: 'industrial' });
    state = reduceEditor(state, { type: 'setFloorFinish', floorFinish: 'concrete', floorColor: '#64748B' });
    const design = currentDesign(state);
    expect(design.stylePreset).toBe('industrial');
    expect(design.floorFinish).toBe('concrete');

    const graph = buildSceneGraph(design, 'isometric');
    expect(sceneItemIds(graph)).toEqual(design.items.map((item) => item.id));
    expect(graph.meshes.some((mesh) => mesh.role === 'floor' && mesh.color === '#64748B')).toBe(true);
  });

  it('switches view mode and camera presets', () => {
    let state = createEditorState(createRoomDesign({ roomType: 'salon', withStarterLayout: false }));
    state = reduceEditor(state, { type: 'setViewMode', viewMode: '3d' });
    state = reduceEditor(state, { type: 'setCameraPreset', cameraPreset: 'interior' });
    expect(state.viewMode).toBe('3d');
    expect(state.cameraPreset).toBe('interior');
    const pose = cameraForPreset('interior', currentDesign(state));
    expect(pose.position[1]).toBeGreaterThan(1);
    expect(wallsHiddenForCamera(pose.position, currentDesign(state), 'interior')).toEqual([]);
  });
});
