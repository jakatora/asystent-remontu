import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { createArrangement } from './templates';
import { buildThreeRoom, disposeObject } from './three-builder';
import { cameraForPreset, isometricWidthFill, phoneIsoCanvasHeight } from './camera';
import { collisionLayer, itemAabb } from './geometry';
import { createFurnitureWoodTexture } from './textures';

const TEMPLATES = ['modern-living', 'functional-bath', 'l-kitchen', 'scandi-bedroom'] as const;

describe('stage 6 graphics', () => {
  it('keeps one evening lamp shade aligned with its inner glow', () => {
    const living = createArrangement('modern-living');
    const root = buildThreeRoom({ ...living, lightingMood: 'evening' }, 'interior');
    const floorLamp = living.items.find((item) => item.kind === 'floor-lamp')!;
    const lamp = root.getObjectByName(`item-${floorLamp.id}`)!;
    const shades: THREE.Mesh[] = [];
    lamp.traverse((obj) => {
      if (obj.name === 'lamp-shade') shades.push(obj as THREE.Mesh);
    });
    expect(shades).toHaveLength(1);
    const shade = shades[0];
    const glow = lamp.getObjectByName('lamp-shade-glow') as THREE.Mesh;
    expect((shade.material as THREE.MeshStandardMaterial).side).toBe(THREE.FrontSide);
    expect(glow.position.x).toBeCloseTo(shade.position.x, 5);
    expect(glow.position.z).toBeCloseTo(shade.position.z, 5);
    expect(glow.position.y).toBeCloseTo(shade.position.y, 5);
    disposeObject(root);
  });

  it('stands the interior camera in free floor space for every template', () => {
    for (const id of TEMPLATES) {
      const design = createArrangement(id);
      const pose = cameraForPreset('interior', design);
      expect(pose.position[1]).toBeGreaterThan(1.55);
      expect(pose.position[1]).toBeLessThan(1.65);
      expect(pose.position[0]).toBeGreaterThan(0.3);
      expect(pose.position[2]).toBeGreaterThan(0.3);
      expect(pose.position[0]).toBeLessThan(design.lengthM - 0.3);
      expect(pose.position[2]).toBeLessThan(design.widthM - 0.3);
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
      if (id === 'l-kitchen') {
        const table = design.items.find((item) => item.kind === 'dining-table')!;
        const box = itemAabb(table);
        const nearestX = Math.min(Math.max(pose.position[0], box.minX), box.maxX);
        const nearestZ = Math.min(Math.max(pose.position[2], box.minY), box.maxY);
        const gap = Math.hypot(pose.position[0] - nearestX, pose.position[2] - nearestZ);
        expect(gap).toBeGreaterThan(0.35);
      }
    }
  });

  it('runs the kitchen backsplash along the full prep counter', () => {
    const kitchen = createArrangement('l-kitchen');
    const prep = kitchen.items.find((item) => item.kind === 'kitchen-counter' && item.variant === 'prep')!;
    const root = buildThreeRoom(kitchen, 'isometric');
    const splashes: THREE.Mesh[] = [];
    root.traverse((obj) => {
      if (obj.name.startsWith(`backsplash-east-${prep.id}`)) splashes.push(obj as THREE.Mesh);
    });
    expect(splashes.length).toBeGreaterThan(0);
    const span = splashes.reduce((sum, mesh) => sum + Number(mesh.userData.spanM ?? 0), 0);
    expect(span).toBeGreaterThan(2.1);
    for (const mesh of splashes) {
      mesh.geometry.computeBoundingBox();
      const height = mesh.geometry.boundingBox!.max.y - mesh.geometry.boundingBox!.min.y;
      expect(height).toBeGreaterThan(0.5);
      expect(height).toBeLessThan(0.7);
    }
    disposeObject(root);
  });

  it('uses a fine furniture grain on table tops', () => {
    const kitchen = createArrangement('l-kitchen');
    const table = kitchen.items.find((item) => item.kind === 'dining-table')!;
    const root = buildThreeRoom(kitchen, 'interior');
    const top = root.getObjectByName(`item-${table.id}`)?.getObjectByName('table-top') as THREE.Mesh;
    const map = (top.material as THREE.MeshStandardMaterial).map;
    expect(map).toBe(createFurnitureWoodTexture('#C4A574'));
    expect(map?.userData.furnitureWood).toBe(true);
    disposeObject(root);
  });

  it('fits a phone isometric canvas to the projected room', () => {
    const living = createArrangement('modern-living');
    const width = 370;
    const height = phoneIsoCanvasHeight(living, width);
    expect(height).toBeLessThan(width * 1.05);
    expect(height).toBeGreaterThan(width * 0.48);
    const fill = isometricWidthFill(living, width / height);
    expect(fill).toBeGreaterThan(0.89);
    expect(fill).toBeLessThan(0.97);
  });
});
