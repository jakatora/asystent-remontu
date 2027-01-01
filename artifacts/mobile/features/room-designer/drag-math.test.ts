import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import {
  clampMountBase,
  draggedPosition,
  grabOffset,
  nativeTouchToNdc,
  pointerAngleDeg,
  rotateStepsFromDrag,
  rotateStepsFromTwist,
  shortestAngleDelta,
  slideAlongWall,
  viewPointToNdc,
} from './drag-math';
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
import { cmText, initialMount } from './wall-mount';
import { isDevice } from './electric-kind';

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

  it('turns a modifier drag and a two-finger twist into 15 degree steps', () => {
    expect(rotateStepsFromDrag(7)).toBe(0);
    expect(rotateStepsFromDrag(16)).toBe(2);
    expect(rotateStepsFromDrag(-24)).toBe(-3);
    expect(rotateStepsFromTwist(14)).toBe(0);
    expect(rotateStepsFromTwist(32)).toBe(2);
    expect(shortestAngleDelta(350, 10)).toBeCloseTo(20);
    expect(pointerAngleDeg(0, 0, 1, 0)).toBeCloseTo(0);
    expect(clampMountBase(-1, 0.8, 2.7)).toBeCloseTo(0.04);
    expect(clampMountBase(9, 0.8, 2.7)).toBeCloseTo(2.7 - 0.8 - 0.02);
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
    const root = buildThreeRoom(design, 'isometric');
    const camera = cameraFor(design);
    const projected = new THREE.Vector3(tv.x, 1.4, tv.y).project(camera);
    const wallHit = wallPointFromNdc(camera, projected.x, projected.y, 'north', design);
    expect(wallHit).toBeTruthy();
    expect(Math.abs(wallHit!.y)).toBeLessThan(0.05);
    const drag = dragPointForItem(camera, projected.x, projected.y, tv, design);
    expect(drag).toBeTruthy();
    expect(Math.abs(drag!.x - tv.x)).toBeLessThan(0.35);
    expect(drag!.height).toBeGreaterThan(0.4);
    expect(pickItemId(root, camera, projected.x, projected.y)).toBe(tv.id);
  });

  it('records one undo step for a 3D drag and lifts a wall item through mountItem', () => {
    const design = createArrangement('modern-living');
    const sofa = design.items.find((item) => item.kind === 'sofa')!;
    const tv = design.items.find((item) => item.kind === 'wall-tv')!;
    let state = createEditorState(design);
    const start = { x: sofa.x, y: sofa.y };
    // First live step records the original pose; later steps do not. A final
    // recordHistory:true would push the last live pose and undo would miss the start.
    state = reduceEditor(state, { type: 'moveItem', id: sofa.id, x: sofa.x + 0.4, y: sofa.y - 0.2, recordHistory: true });
    state = reduceEditor(state, { type: 'moveItem', id: sofa.id, x: sofa.x + 0.8, y: sofa.y - 0.3, recordHistory: false });
    const moved = currentDesign(state).items.find((item) => item.id === sofa.id)!;
    expect(moved.x).not.toBe(start.x);
    state = reduceEditor(state, { type: 'undo' });
    const restored = currentDesign(state).items.find((item) => item.id === sofa.id)!;
    expect(restored.x).toBe(start.x);
    expect(restored.y).toBe(start.y);

    const beforeLift = itemBaseYM(tv, design.heightM);
    const draft = initialMount(design, tv);
    const nextBase = clampMountBase(beforeLift + 0.12, tv.heightM, design.heightM);
    const bottom = isDevice(tv.kind) ? nextBase + tv.heightM / 2 : nextBase;
    state = reduceEditor(state, { type: 'mountItem', id: tv.id, mount: { ...draft, bottom: cmText(bottom) } });
    const lifted = currentDesign(state).items.find((item) => item.id === tv.id)!;
    expect(itemBaseYM(lifted, design.heightM)).toBeGreaterThan(beforeLift);
    state = reduceEditor(state, { type: 'undo' });
    expect(itemBaseYM(currentDesign(state).items.find((item) => item.id === tv.id)!, design.heightM)).toBeCloseTo(beforeLift);
  });
});
