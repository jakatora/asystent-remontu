import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { createArrangement } from './templates';
import { buildThreeRoom, disposeObject } from './three-builder';
import { getFinishProduct } from './finish-catalog';
import { createFloorTexture } from './textures';
import { applyStillGrade, prepareRoomStill, ROOM_STILL_SHADOW_MAP, ROOM_STILL_SHADOW_RADIUS } from './room-still';

describe('stage 16 graphics', () => {
  it('bounces warm floor light onto the ceiling in day and studio', () => {
    const living = createArrangement('modern-living');
    for (const lightingMood of ['day', 'studio'] as const) {
      const root = buildThreeRoom({ ...living, lightingMood }, 'interior');
      const hemi = root.getObjectByName('hemi') as THREE.HemisphereLight;
      expect(hemi.groundColor.r).toBeGreaterThan(hemi.groundColor.b);
      const ceiling = root.getObjectByName('ceiling') as THREE.Mesh;
      const paint = ceiling.material as THREE.MeshStandardMaterial;
      expect(paint.color.r).toBeGreaterThan(paint.color.b);
      expect(paint.emissiveIntensity).toBeGreaterThan(0.28);
      disposeObject(root);
    }
    const evening = buildThreeRoom({ ...living, lightingMood: 'evening' }, 'interior');
    const eveningCeiling = evening.getObjectByName('ceiling') as THREE.Mesh;
    const eveningPaint = eveningCeiling.material as THREE.MeshStandardMaterial;
    expect(eveningPaint.color.r).toBeGreaterThan(eveningPaint.color.b);
    disposeObject(evening);
  });

  it('draws wider wood seams and a lower still mip bias', () => {
    const oak = getFinishProduct('andante-laminate')!;
    const texture = createFloorTexture('oak-panels', oak.color, 2.4, 2.4, {
      ...oak,
      surfaceWM: 2.4,
      surfaceHM: 2.4,
    });
    expect(texture.userData.woodFloor).toBe(true);
    expect(texture.anisotropy).toBeLessThanOrEqual(4);
    expect(texture.generateMipmaps).toBe(true);

    const living = createArrangement('modern-living');
    const root = buildThreeRoom(living, 'interior');
    const floor = root.getObjectByName('floor') as THREE.Mesh;
    const map = (floor.material as THREE.MeshStandardMaterial).map;
    expect(map?.userData.woodFloor).toBe(true);
    const restore = prepareRoomStill(root);
    expect(map!.anisotropy).toBe(4);
    const sun = root.getObjectByName('sun') as THREE.DirectionalLight;
    expect(sun.shadow.mapSize.x).toBe(ROOM_STILL_SHADOW_MAP);
    expect(sun.shadow.radius).toBe(ROOM_STILL_SHADOW_RADIUS);
    restore();
    expect(map!.anisotropy).toBe(4);
    expect(sun.shadow.mapSize.x).toBe(2048);
    disposeObject(root);
  });

  it('keeps the television satin and adds a screen sheen', () => {
    const living = createArrangement('modern-living');
    const tv = living.items.find((item) => item.kind === 'wall-tv')!;
    const stand = living.items.find((item) => item.kind === 'tv-stand')!;
    const root = buildThreeRoom({ ...living, lightingMood: 'day' }, 'interior');
    const standBody = root.getObjectByName(`item-${stand.id}`)!.children[0] as THREE.Mesh;
    const standMaterial = standBody.material as THREE.MeshStandardMaterial;
    expect(standMaterial.color.getHex()).toBeLessThan(0x404040);
    expect(standMaterial.emissiveIntensity).toBeGreaterThan(0.2);
    expect(root.getObjectByName(`item-${tv.id}`)?.getObjectByName('tv-screen-sheen')).toBeTruthy();
    disposeObject(root);
  });

  it('samples wall corner shade across the wall instead of a hard inset strip', () => {
    const living = createArrangement('modern-living');
    const root = buildThreeRoom(living, 'interior');
    const shade = root.getObjectByName('ao-north') as THREE.Mesh;
    const position = shade.geometry.getAttribute('position');
    expect(position.count).toBeGreaterThan(40);
    const colors = shade.geometry.getAttribute('color');
    let min = 1;
    let max = 0;
    for (let i = 0; i < colors.count; i++) {
      min = Math.min(min, colors.getX(i));
      max = Math.max(max, colors.getX(i));
    }
    expect(max - min).toBeLessThan(0.42);
    disposeObject(root);
  });

  it('grades still pixels with a centre lift and darker corners', () => {
    const width = 9;
    const height = 9;
    const pixels = new Uint8Array(width * height * 4);
    pixels.fill(180);
    applyStillGrade(width, height, pixels);
    const centre = ((4 * width + 4) * 4);
    const corner = 0;
    expect(pixels[centre]).toBeGreaterThan(180);
    expect(pixels[corner]).toBeLessThan(pixels[centre]);
  });
});
