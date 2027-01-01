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
import { cameraForPreset, roomFov } from './camera';
import { createArrangement } from './templates';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { itemBaseYM } from './placement';

function cameraFor(design: ReturnType<typeof createArrangement>) {
  const aspect = 1.6;
  const pose = cameraForPreset('isometric', design, aspect);
  const camera = new THREE.PerspectiveCamera(roomFov(pose.fov, aspect, 'isometric', design), aspect, 0.1, 80);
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
    const projected = new THREE.Vector3(sofa.x, 0.05, sofa.y).project(camera);
    expect(pickItemId(root, camera, projected.x, projected.y)).toBe(sofa.id);
    expect(pickItemFromScene(root, camera, projected.x, projected.y, design)).toBe(sofa.id);
    const floor = floorPointFromNdc(camera, projected.x, projected.y);
    expect(floor).toBeTruthy();
    expect(Math.hypot(floor!.x - sofa.x, floor!.y - sofa.y)).toBeLessThan(0.2);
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

  it('records one undo step for a 3D drag and keeps a diagonal TV move together', () => {
    const design = createArrangement('modern-living');
    const sofa = design.items.find((item) => item.kind === 'sofa')!;
    const tv = design.items.find((item) => item.kind === 'wall-tv')!;
    const lamp = design.items.find((item) => item.kind === 'wall-light-point')!;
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
    const nextBase = clampMountBase(beforeLift + 0.12, tv.heightM, design.heightM);
    state = createEditorState(design);
    state = reduceEditor(state, {
      type: 'moveItem',
      id: tv.id,
      x: tv.x + 0.35,
      y: tv.y,
      baseM: nextBase,
      recordHistory: false,
    });
    state = reduceEditor(state, {
      type: 'moveItem',
      id: tv.id,
      x: tv.x + 0.7,
      y: tv.y,
      baseM: nextBase,
      recordHistory: true,
    });
    const lifted = currentDesign(state).items.find((item) => item.id === tv.id)!;
    expect(lifted.x).not.toBe(tv.x);
    expect(itemBaseYM(lifted, design.heightM)).toBeGreaterThan(beforeLift);
    state = reduceEditor(state, { type: 'undo' });
    const tvBack = currentDesign(state).items.find((item) => item.id === tv.id)!;
    expect(tvBack.x).toBe(tv.x);
    expect(itemBaseYM(tvBack, design.heightM)).toBeCloseTo(beforeLift);
    state = reduceEditor(state, { type: 'redo' });
    const tvAgain = currentDesign(state).items.find((item) => item.id === tv.id)!;
    expect(tvAgain.x).toBe(lifted.x);
    expect(itemBaseYM(tvAgain, design.heightM)).toBeCloseTo(itemBaseYM(lifted, design.heightM));

    const lampBase = itemBaseYM(lamp, design.heightM);
    state = createEditorState(design);
    state = reduceEditor(state, { type: 'moveItem', id: lamp.id, x: lamp.x, y: lamp.y - 0.25, recordHistory: false });
    state = reduceEditor(state, { type: 'moveItem', id: lamp.id, x: lamp.x, y: lamp.y - 0.4, recordHistory: true });
    const lampMoved = currentDesign(state).items.find((item) => item.id === lamp.id)!;
    expect(lampMoved.y).not.toBe(lamp.y);
    expect(itemBaseYM(lampMoved, design.heightM)).toBeCloseTo(lampBase);
  });
});
