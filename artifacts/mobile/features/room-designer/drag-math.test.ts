import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { draggedPosition, grabOffset, nativeTouchToNdc, slideAlongWall, viewPointToNdc } from './drag-math';
import {
  buildThreeRoom,
  dragPointForItem,
  floorPointFromNdc,
  pickItemFromScene,
  pickItemId,
  wallPointFromNdc,
} from './three-builder';
import { cameraForPreset } from './camera';
import { createArrangement } from './templates';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { itemBaseYM } from './placement';

function cameraFor(design: ReturnType<typeof createArrangement>) {
  const pose = cameraForPreset('isometric', design);
  const camera = new THREE.PerspectiveCamera(pose.fov, 1.6, 0.1, 80);
  camera.position.set(...pose.position);
  camera.lookAt(...pose.target);
  camera.updateMatrixWorld(true);
  camera.updateProjectionMatrix();
  return camera;
}

describe('3D drag math', () => {
  it('keeps the grab point under the finger instead of jumping the item center', () => {
    const offset = grabOffset({ x: 2.4, y: 1.8 }, { x: 2.1, y: 1.6 });
    const dragged = draggedPosition({ x: 2.5, y: 1.9 }, offset);
    expect(dragged.x).toBeCloseTo(2.8);
    expect(dragged.y).toBeCloseTo(2.1);
  });

  it('maps layout touches through the native pixel ratio onto the same NDC', () => {
    expect(viewPointToNdc(160, 90, 320, 180).x).toBeCloseTo(0);
    expect(viewPointToNdc(160, 90, 320, 180).y).toBeCloseTo(0);
    expect(nativeTouchToNdc(160, 90, 320, 180, 640, 360, 2).x).toBeCloseTo(0);
    expect(nativeTouchToNdc(160, 90, 320, 180, 640, 360, 2).y).toBeCloseTo(0);
    expect(nativeTouchToNdc(0, 0, 320, 180, 640, 360, 2)).toEqual({ x: -1, y: 1 });
    expect(nativeTouchToNdc(640, 0, 320, 180, 640, 360, 2)).toEqual({ x: 1, y: 1 });
    expect(nativeTouchToNdc(160, 90, 320, 180, 0, 0, 2).x).toBeCloseTo(0);
    expect(nativeTouchToNdc(160, 90, 320, 180, 0, 0, 2).y).toBeCloseTo(0);
  });

  it('slides a wall item along its wall and keeps the inset', () => {
    expect(slideAlongWall('north', { x: 9, y: 1.2 }, { lengthM: 4, widthM: 3 }, 0.2)).toEqual({ x: 3.8, y: 0.2 });
    expect(slideAlongWall('west', { x: 1.4, y: -1 }, { lengthM: 4, widthM: 3 }, 0.15)).toEqual({ x: 0.15, y: 0.15 });
  });

  it('picks a furniture item and projects the pointer onto the floor', () => {
    const design = createArrangement('modern-living');
    const sofa = design.items.find((item) => item.kind === 'sofa')!;
    const root = buildThreeRoom(design, 'isometric');
    const camera = cameraFor(design);
    const projected = new THREE.Vector3(sofa.x, 0.4, sofa.y).project(camera);
    expect(pickItemId(root, camera, projected.x, projected.y)).toBe(sofa.id);
    expect(pickItemFromScene(root, camera, projected.x, projected.y, design)).toBe(sofa.id);
    const floor = floorPointFromNdc(camera, projected.x, projected.y);
    expect(floor).toBeTruthy();
    expect(Math.hypot(floor!.x - sofa.x, floor!.y - sofa.y)).toBeLessThan(0.8);
  });

  it('projects a wall-mounted drag onto the attached wall', () => {
    const design = createArrangement('modern-living');
    const tv = design.items.find((item) => item.kind === 'wall-tv')!;
    const camera = cameraFor(design);
    const projected = new THREE.Vector3(tv.x, 1.4, tv.y).project(camera);
    const wallHit = wallPointFromNdc(camera, projected.x, projected.y, 'north', design);
    expect(wallHit).toBeTruthy();
    expect(Math.abs(wallHit!.y)).toBeLessThan(0.05);
    const drag = dragPointForItem(camera, projected.x, projected.y, tv, design);
    expect(drag).toBeTruthy();
    expect(Math.abs(drag!.x - tv.x)).toBeLessThan(0.35);
  });

  it('records one undo step for a 3D drag and lifts only wall items', () => {
    const design = createArrangement('modern-living');
    const sofa = design.items.find((item) => item.kind === 'sofa')!;
    const tv = design.items.find((item) => item.kind === 'wall-tv')!;
    let state = createEditorState(design);
    const start = { x: sofa.x, y: sofa.y };
    state = reduceEditor(state, { type: 'moveItem', id: sofa.id, x: sofa.x + 0.4, y: sofa.y - 0.2, recordHistory: false });
    state = reduceEditor(state, { type: 'moveItem', id: sofa.id, x: sofa.x + 0.8, y: sofa.y - 0.3, recordHistory: true });
    const moved = currentDesign(state).items.find((item) => item.id === sofa.id)!;
    expect(moved.x).not.toBe(start.x);
    state = reduceEditor(state, { type: 'undo' });
    const restored = currentDesign(state).items.find((item) => item.id === sofa.id)!;
    expect(restored.x).toBe(start.x);
    expect(restored.y).toBe(start.y);

    const beforeLift = itemBaseYM(tv, design.heightM);
    state = reduceEditor(state, { type: 'liftItem', id: sofa.id, deltaM: 0.2 });
    expect(currentDesign(state).items.find((item) => item.id === sofa.id)?.elevationM).toBeUndefined();
    state = reduceEditor(state, { type: 'liftItem', id: tv.id, deltaM: 0.2 });
    const lifted = currentDesign(state).items.find((item) => item.id === tv.id)!;
    expect(lifted.elevationM).toBe(0.2);
    expect(itemBaseYM(lifted, design.heightM)).toBeGreaterThan(beforeLift);
  });
});
