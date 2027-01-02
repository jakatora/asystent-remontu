import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { createArrangement } from './templates';
import { buildThreeRoom, disposeObject } from './three-builder';
import { cameraForPreset } from './camera';
import { collisionLayer, itemAabb } from './geometry';
import { createWallTexture } from './textures';

const TEMPLATES = ['modern-living', 'functional-bath', 'l-kitchen', 'scandi-bedroom'] as const;

describe('stage 7 graphics', () => {
  it('shows a matte ceiling in interior and corner views and hides it in isometric', () => {
    const living = createArrangement('modern-living');
    for (const preset of ['interior', 'corner'] as const) {
      const root = buildThreeRoom(living, preset);
      const ceiling = root.getObjectByName('ceiling') as THREE.Mesh;
      expect(ceiling?.visible).toBe(true);
      expect((ceiling.material as THREE.MeshStandardMaterial).roughness).toBeGreaterThan(0.9);
      disposeObject(root);
    }
    const iso = buildThreeRoom(living, 'isometric');
    expect(iso.getObjectByName('ceiling')?.visible).toBe(false);
    disposeObject(iso);

    const evening = buildThreeRoom({ ...living, lightingMood: 'evening' }, 'interior');
    const eveningCeiling = evening.getObjectByName('ceiling') as THREE.Mesh;
    const day = buildThreeRoom(living, 'interior');
    const dayCeiling = day.getObjectByName('ceiling') as THREE.Mesh;
    const eveningColor = (eveningCeiling.material as THREE.MeshStandardMaterial).color;
    const dayColor = (dayCeiling.material as THREE.MeshStandardMaterial).color;
    expect(eveningColor.r + eveningColor.g + eveningColor.b).toBeLessThan(dayColor.r + dayColor.g + dayColor.b);
    disposeObject(evening);
    disposeObject(day);
  });

  it('hangs ceiling lamps and cords from the ceiling plane', () => {
    const living = createArrangement('modern-living');
    const lamp = living.items.find((item) => item.kind === 'ceiling-lamp')!;
    const root = buildThreeRoom(living, 'interior');
    const group = root.getObjectByName(`item-${lamp.id}`)!;
    expect(group.position.y).toBeCloseTo(living.heightM, 5);
    const cord = group.getObjectByName('lamp-cord') as THREE.Mesh;
    expect(cord).toBeTruthy();
    expect(cord.position.y).toBeLessThan(0);
    disposeObject(root);
  });

  it('keeps the interior camera back from furniture with a wide field of view', () => {
    for (const id of TEMPLATES) {
      const design = createArrangement(id);
      const pose = cameraForPreset('interior', design);
      expect(pose.fov).toBeGreaterThanOrEqual(68);
      expect(pose.fov).toBeLessThanOrEqual(70);
      expect(pose.position[1]).toBeGreaterThan(1.55);
      for (const item of design.items) {
        if (collisionLayer(item.kind) !== 'floor') continue;
        const box = itemAabb(item);
        const inside =
          pose.position[0] > box.minX &&
          pose.position[0] < box.maxX &&
          pose.position[2] > box.minY &&
          pose.position[2] < box.maxY;
        expect(inside, `${id} camera inside ${item.kind}`).toBe(false);
      }
    }
    const kitchen = createArrangement('l-kitchen');
    const pose = cameraForPreset('interior', kitchen);
    const table = kitchen.items.find((item) => item.kind === 'dining-table')!;
    const box = itemAabb(table);
    const nearestX = Math.min(Math.max(pose.position[0], box.minX), box.maxX);
    const nearestZ = Math.min(Math.max(pose.position[2], box.minY), box.maxY);
    expect(Math.hypot(pose.position[0] - nearestX, pose.position[2] - nearestZ)).toBeGreaterThan(0.35);
    expect(pose.position[2]).toBeGreaterThan(2.4);
  });

  it('keeps the evening television near-black and the stand on a dark satin finish', () => {
    const living = createArrangement('modern-living');
    const root = buildThreeRoom({ ...living, lightingMood: 'evening' }, 'interior');
    const tv = living.items.find((item) => item.kind === 'wall-tv')!;
    const stand = living.items.find((item) => item.kind === 'tv-stand')!;
    const screen = root.getObjectByName(`item-${tv.id}`)?.getObjectByName('tv-screen') as THREE.Mesh;
    const screenMaterial = screen.material as THREE.MeshStandardMaterial;
    expect(screenMaterial.color.getHex()).toBeLessThan(0x202020);
    expect(screenMaterial.roughness).toBeLessThan(0.12);
    expect(screenMaterial.metalness).toBeGreaterThan(0.3);
    const standMesh = root.getObjectByName(`item-${stand.id}`)!;
    let satin = false;
    standMesh.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      const material = mesh.material as THREE.MeshStandardMaterial;
      if (material.color.getHex() < 0x505050 && material.roughness < 0.5) satin = true;
    });
    expect(satin).toBe(true);
    disposeObject(root);
  });

  it('models a soft bed and bedside drawer hardware', () => {
    const bedroom = createArrangement('scandi-bedroom');
    const bed = bedroom.items.find((item) => item.kind === 'bed')!;
    const nightstand = bedroom.items.find((item) => item.kind === 'nightstand')!;
    const root = buildThreeRoom(bedroom, 'interior');
    const bedMesh = root.getObjectByName(`item-${bed.id}`)!;
    expect(bedMesh.getObjectByName('duvet')).toBeTruthy();
    expect(bedMesh.getObjectByName('duvet-fold')).toBeTruthy();
    expect(bedMesh.getObjectByName('headboard')).toBeTruthy();
    expect(bedMesh.getObjectByName('pillow')).toBeTruthy();
    const stand = root.getObjectByName(`item-${nightstand.id}`)!;
    expect(stand.getObjectByName('drawer-line')).toBeTruthy();
    expect(stand.getObjectByName('drawer-knob')).toBeTruthy();
    disposeObject(root);
  });

  it('overlaps rectangular wall runs so the inner corner stays closed', () => {
    const living = createArrangement('modern-living');
    const root = buildThreeRoom({ ...living, lightingMood: 'evening' }, 'interior');
    root.updateMatrixWorld(true);
    const north = root.getObjectByName('wall-north')?.getObjectByName('zone-main') as THREE.Mesh;
    const west = root.getObjectByName('wall-west')?.getObjectByName('zone-main') as THREE.Mesh;
    const northBox = new THREE.Box3().setFromObject(north);
    const westBox = new THREE.Box3().setFromObject(west);
    expect(northBox.min.x).toBeLessThan(-0.04);
    expect(westBox.min.z).toBeLessThan(-0.04);
    expect(northBox.max.z).toBeGreaterThan(0.04);
    expect(westBox.max.x).toBeGreaterThan(0.04);
    disposeObject(root);
  });

  it('adds fine paint grain and a window light wash', () => {
    const bedroom = createArrangement('scandi-bedroom');
    const paint = createWallTexture('paint', bedroom.wallColor);
    expect(paint.image.width).toBe(256);
    const root = buildThreeRoom(bedroom, 'interior');
    const wash = bedroom.openings.find((opening) => opening.kind === 'window')!;
    expect(root.getObjectByName(`window-falloff-${wash.id}`)).toBeTruthy();
    disposeObject(root);
  });
});
