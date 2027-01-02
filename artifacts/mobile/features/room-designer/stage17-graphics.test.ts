import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { createArrangement } from './templates';
import { buildThreeRoom, disposeObject } from './three-builder';
import { getFinishProduct } from './finish-catalog';
import { createFloorTexture, createWallTexture } from './textures';
import { resolveFinishRender } from './finish-look';
import { prepareRoomStill } from './room-still';

function luma(data: Uint8Array, width: number, x: number, y: number) {
  const i = (y * width + x) * 4;
  return data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
}

describe('stage 17 graphics', () => {
  it('keeps wood seams thin and only slightly darker than the board', () => {
    const oak = getFinishProduct('andante-laminate')!;
    const texture = createFloorTexture('oak-panels', oak.color, 2.4, 2.4, {
      ...oak,
      surfaceWM: 2.4,
      surfaceHM: 2.4,
    });
    const data = texture.image.data as Uint8Array;
    const width = texture.image.width;
    const height = texture.image.height;
    let seamCols = 0;
    let maxDrop = 0;
    for (let x = 2; x < width - 2; x++) {
      let dark = 0;
      for (let y = 8; y < height - 8; y += 3) {
        const drop = luma(data, width, x - 2, y) - luma(data, width, x, y);
        if (drop > 8) dark += 1;
        maxDrop = Math.max(maxDrop, drop);
      }
      if (dark > height / 14) seamCols += 1;
    }
    expect(seamCols).toBeGreaterThan(2);
    expect(maxDrop).toBeGreaterThan(8);

    const living = createArrangement('modern-living');
    const root = buildThreeRoom(living, 'interior');
    const floor = root.getObjectByName('floor') as THREE.Mesh;
    const map = (floor.material as THREE.MeshStandardMaterial).map!;
    const restore = prepareRoomStill(root);
    expect(map.anisotropy).toBe(4);
    restore();
    disposeObject(root);
  });

  it('draws light wall tile with a pale joint', () => {
    const viesta = getFinishProduct('viesta-white-30x60')!;
    expect(resolveFinishRender(viesta).grout.toLowerCase()).toBe('#d5d1cb');
    const texture = createWallTexture('tiles', viesta.color, {
      ...viesta,
      surfaceWM: 2.8,
      surfaceHM: 2.6,
    });
    const data = texture.image.data as Uint8Array;
    const width = texture.image.width;
    let joint = 255;
    let face = 0;
    for (let y = 4; y < texture.image.height - 4; y += 2) {
      for (let x = 4; x < width - 4; x += 2) {
        const value = luma(data, width, x, y);
        joint = Math.min(joint, value);
        face = Math.max(face, value);
      }
    }
    expect(face - joint).toBeLessThan(48);
    expect(joint).toBeGreaterThan(170);
  });

  it('builds a chrome towel radiator and keeps kitchen splashes on their counters', () => {
    const bath = createArrangement('functional-bath');
    const radiator = bath.items.find((item) => item.kind === 'towel-radiator')!;
    const bathRoot = buildThreeRoom(bath, 'interior');
    const bar = bathRoot.getObjectByName(`item-${radiator.id}`)?.getObjectByName('towel-bar') as THREE.Mesh;
    expect(bar).toBeTruthy();
    const material = bar.material as THREE.MeshStandardMaterial;
    expect(material.metalness).toBeGreaterThan(0.8);
    expect(material.color.r).toBeGreaterThan(0.85);
    bar.geometry.computeBoundingBox();
    const thickness = Math.min(
      bar.geometry.boundingBox!.max.x - bar.geometry.boundingBox!.min.x,
      bar.geometry.boundingBox!.max.y - bar.geometry.boundingBox!.min.y,
      bar.geometry.boundingBox!.max.z - bar.geometry.boundingBox!.min.z
    );
    expect(thickness).toBeLessThan(0.02);
    disposeObject(bathRoot);

    const kitchen = createArrangement('l-kitchen');
    const root = buildThreeRoom(kitchen, 'interior');
    const splashes: THREE.Object3D[] = [];
    root.traverse((obj) => {
      if (obj.name.startsWith('backsplash-')) splashes.push(obj);
    });
    expect(splashes.length).toBeGreaterThan(0);
    for (const splash of splashes) {
      const wall = String(splash.userData.wall);
      const counter = kitchen.items.find(
        (item) =>
          (item.kind === 'kitchen-counter' || item.kind === 'sink') &&
          splash.name.includes(item.id) &&
          (wall === 'east' ? item.x > kitchen.lengthM - 0.8 : wall === 'north' ? item.y < 0.8 : true)
      );
      expect(counter).toBeTruthy();
    }
    disposeObject(root);
  });

  it('shows door swings and window marks only in the top view', () => {
    const living = createArrangement('modern-living');
    const top = buildThreeRoom(living, 'top');
    const iso = buildThreeRoom(living, 'isometric');
    expect(top.getObjectByName('top-plan-marks')?.visible).toBe(true);
    expect(top.getObjectByName('top-plan-marks')!.children.length).toBeGreaterThan(12);
    expect(top.getObjectByName('top-plan-window')).toBeTruthy();
    expect(iso.getObjectByName('top-plan-marks')?.visible).toBe(false);
    disposeObject(top);
    disposeObject(iso);
  });
});
