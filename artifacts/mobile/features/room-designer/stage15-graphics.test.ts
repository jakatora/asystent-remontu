import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { createArrangement } from './templates';
import { cameraForPreset, wallsHiddenForCamera } from './camera';
import { CAMERA_TRANSITION_MS, easeInOut, lerpAngle, lerpVec3 } from './camera-transition';
import { buildThreeRoom, disposeObject, highlightSelectedItem } from './three-builder';
import { ROOM_STILL_SCALE, prepareRoomStill, rgbaToPngDataUri } from './room-still';

describe('stage 15 graphics', () => {
  it('eases a camera preset change over about 400 ms and takes the short turn', () => {
    expect(CAMERA_TRANSITION_MS).toBe(400);
    expect(easeInOut(0)).toBe(0);
    expect(easeInOut(1)).toBe(1);
    expect(easeInOut(0.5)).toBeCloseTo(0.5, 5);
    expect(easeInOut(0.25)).toBeLessThan(0.25);
    expect(lerpAngle(3, -3, 1)).toBeCloseTo(-3, 5);
    expect(Math.abs(lerpAngle(3, -3, 0.5) - 3)).toBeLessThan(0.4);
    expect(lerpVec3([0, 0, 0], [2, 4, 6], 0.5)).toEqual([1, 2, 3]);
  });

  it('keeps facing walls hidden while an interior flight is still outside the room', () => {
    const living = createArrangement('modern-living');
    const outside = cameraForPreset('isometric', living).position;
    const inside = cameraForPreset('interior', living).position;
    expect(wallsHiddenForCamera(inside, living, 'interior')).toEqual([]);
    expect(wallsHiddenForCamera(outside, living, 'interior').length).toBeGreaterThan(0);
  });

  it('keeps contact shadows neutral and puts small dots under chair legs', () => {
    const kitchen = createArrangement('l-kitchen');
    const iso = buildThreeRoom(kitchen, 'isometric');
    const interior = buildThreeRoom(kitchen, 'interior');
    const chair = kitchen.items.find((item) => item.kind === 'chair')!;
    const table = kitchen.items.find((item) => item.kind === 'dining-table')!;

    const chairShadow = iso.getObjectByName(`contact-${chair.id}`)!;
    const legs = chairShadow.children.filter((child) => child.name === 'contact-leg') as THREE.Mesh[];
    expect(legs).toHaveLength(4);
    expect(legs.every((leg) => leg.scale.x <= 0.07 && leg.scale.y <= 0.07)).toBe(true);
    const tableShadow = iso.getObjectByName(`contact-${table.id}`) as THREE.Mesh;
    expect(tableShadow.scale.x).toBeLessThanOrEqual(table.widthM);
    expect(tableShadow.scale.y).toBeLessThanOrEqual(table.depthM);

    const sample = (root: THREE.Object3D, id: string) => {
      const mesh = root.getObjectByName(`contact-${id}`) as THREE.Mesh;
      const material = mesh.material as THREE.MeshBasicMaterial;
      const data = (material.map as THREE.DataTexture).image.data as Uint8Array;
      const mid = ((32 * 64 + 32) * 4);
      return { r: data[mid], g: data[mid + 1], b: data[mid + 2], blending: material.blending };
    };
    const isoSample = sample(iso, table.id);
    const interiorSample = sample(interior, table.id);
    expect(isoSample.r).toBe(isoSample.g);
    expect(isoSample.g).toBe(isoSample.b);
    expect(isoSample.blending).toBe(THREE.MultiplyBlending);
    expect(interiorSample.r).toBeLessThan(isoSample.r);

    disposeObject(iso);
    disposeObject(interior);
  });

  it('draws a light selection core with a dark glow that can sit on either floor', () => {
    const living = createArrangement('modern-living');
    const sofa = living.items.find((item) => item.kind === 'sofa')!;
    const root = buildThreeRoom(living, 'isometric');
    highlightSelectedItem(root, sofa.id);
    const outline = root.getObjectByName('selection-outline')!;
    const line = outline.getObjectByName('selection-line') as THREE.Mesh;
    const glow = outline.getObjectByName('selection-glow') as THREE.Mesh;
    expect((line.material as THREE.MeshBasicMaterial).color.getHex()).toBe(0xf8fafc);
    expect((glow.material as THREE.MeshBasicMaterial).color.getHex()).toBe(0x111827);
    expect((glow.material as THREE.MeshBasicMaterial).opacity).toBeLessThan(0.7);
    expect((glow.material as THREE.MeshBasicMaterial).side).toBe(THREE.BackSide);
    expect(outline.getObjectByName('selection-glow-part')).toBeTruthy();
    expect(outline.children.length).toBeGreaterThan(4);
    disposeObject(root);
  });

  it('hides the selection outline while a still is prepared', () => {
    const living = createArrangement('modern-living');
    const sofa = living.items.find((item) => item.kind === 'sofa')!;
    const root = buildThreeRoom(living, 'isometric');
    highlightSelectedItem(root, sofa.id);
    const restore = prepareRoomStill(root);
    expect(root.getObjectByName('selection-outline')?.visible).toBe(false);
    restore();
    expect(root.getObjectByName('selection-outline')?.visible).toBe(true);
    expect(ROOM_STILL_SCALE).toBe(2);
    disposeObject(root);
  });

  it('encodes a PNG data URI from raw pixels for the Android still path', () => {
    const uri = rgbaToPngDataUri(1, 1, new Uint8Array([12, 24, 36, 255]));
    expect(uri.startsWith('data:image/png;base64,')).toBe(true);
    expect(uri.length).toBeGreaterThan(40);
  });
});
