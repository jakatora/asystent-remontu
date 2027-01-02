import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { createArrangement } from './templates';
import { buildThreeRoom, disposeObject } from './three-builder';
import { beddingTexture, upholsteryTexture } from './fabric-textures';
import { createWallTexture } from './textures';
import { cameraForPreset } from './camera';
import { finishSwatchCacheSize, renderFinishSwatch } from './material-swatch';
import { getFinishProduct } from './finish-catalog';

describe('stage 8 graphics', () => {
  it('uses a fine mipmapped bedding weave and a panelled wardrobe', () => {
    const bedding = beddingTexture();
    expect(bedding.generateMipmaps).toBe(true);
    expect(bedding.anisotropy).toBeGreaterThanOrEqual(4);
    expect(bedding.repeat.x).toBeGreaterThan(upholsteryTexture().repeat.x);
    const bedroom = createArrangement('scandi-bedroom');
    const bed = bedroom.items.find((item) => item.kind === 'bed')!;
    const wardrobe = bedroom.items.find((item) => item.kind === 'wardrobe')!;
    const root = buildThreeRoom(bedroom, 'interior');
    const duvet = root.getObjectByName(`item-${bed.id}`)?.getObjectByName('duvet') as THREE.Mesh;
    expect((duvet.material as THREE.MeshStandardMaterial).map).toBe(bedding);
    const doors = root.getObjectByName(`item-${wardrobe.id}`);
    expect(doors?.getObjectByName('wardrobe-door')).toBeTruthy();
    expect(doors?.getObjectByName('wardrobe-handle')).toBeTruthy();
    expect(doors?.getObjectByName('wardrobe-rose')).toBeTruthy();
    expect(doors?.getObjectByName('wardrobe-side')).toBeTruthy();
    const door = bedroom.openings.find((opening) => opening.kind === 'door')!;
    expect(root.getObjectByName(door.id)?.getObjectByName('door-rose')).toBeTruthy();
    expect(root.getObjectByName(door.id)?.getObjectByName('leaf')).toBeTruthy();
    disposeObject(root);
  });

  it('filters wall tiles with mipmaps and keeps the window visible through the shower', () => {
    const bath = createArrangement('functional-bath');
    const tile = createWallTexture('tiles', bath.wallColor, {
      tileWM: 0.3,
      tileHM: 0.6,
      look: 'gladka',
      surface: 'mat',
      surfaceWM: 2.4,
      surfaceHM: 2.6,
    });
    expect(tile.generateMipmaps).toBe(true);
    expect(tile.anisotropy).toBeGreaterThanOrEqual(4);
    const root = buildThreeRoom(bath, 'interior');
    const window = bath.openings.find((opening) => opening.kind === 'window')!;
    expect(root.getObjectByName(window.id)?.getObjectByName('glazing')).toBeTruthy();
    const shower = bath.items.find((item) => item.kind === 'shower')!;
    const glass = root.getObjectByName(`item-${shower.id}`)?.getObjectByName('shower-glass-east') as THREE.Mesh;
    expect(glass?.visible).toBe(true);
    expect((glass.material as THREE.MeshStandardMaterial).transparent).toBe(true);
    disposeObject(root);
  });

  it('keeps the towel radiator in front of the bathroom wall', () => {
    const bath = createArrangement('functional-bath');
    const radiator = bath.items.find((item) => item.kind === 'towel-radiator')!;
    const root = buildThreeRoom(bath, 'interior');
    root.updateMatrixWorld(true);
    const bounds = new THREE.Box3().setFromObject(root.getObjectByName(`item-${radiator.id}`)!);
    expect(bounds.max.x).toBeLessThan(bath.lengthM - 0.05);
    disposeObject(root);
  });

  it('hangs the evening ceiling lamp from a rose and lights the ceiling', () => {
    const living = createArrangement('modern-living');
    const lamp = living.items.find((item) => item.kind === 'ceiling-lamp')!;
    const root = buildThreeRoom({ ...living, lightingMood: 'evening' }, 'interior');
    const group = root.getObjectByName(`item-${lamp.id}`)!;
    expect(group.getObjectByName('ceiling-rose')).toBeTruthy();
    expect(group.getObjectByName('lamp-cord')).toBeTruthy();
    const shade = group.getObjectByName('lamp-shade') as THREE.Mesh;
    shade.geometry.computeBoundingBox();
    expect(shade.geometry.boundingBox!.max.y - shade.geometry.boundingBox!.min.y).toBeGreaterThan(0.16);
    expect(root.getObjectByName(`lamp-ceiling-${lamp.id}`)).toBeTruthy();
    const pose = cameraForPreset('interior', living);
    expect(lamp.y).toBeLessThan(pose.position[2] - 0.4);
    disposeObject(root);
  });

  it('uses the slim chair model in the kitchen interior view', () => {
    const kitchen = createArrangement('l-kitchen');
    const root = buildThreeRoom(kitchen, 'interior');
    const chair = kitchen.items.find((item) => item.kind === 'chair')!;
    const model = root.getObjectByName(`item-${chair.id}`)!;
    expect(model.getObjectByName('chair-seat')).toBeTruthy();
    expect(model.getObjectByName('chair-back')).toBeTruthy();
    expect(model.getObjectByName('chair-leg')).toBeTruthy();
    disposeObject(root);
  });

  it('caches material swatches from the same finish textures', () => {
    const product = getFinishProduct('viesta-white-30x60');
    const first = renderFinishSwatch({
      target: 'wall',
      finish: 'tiles',
      color: '#F8FAFC',
      product,
      size: 48,
    });
    const second = renderFinishSwatch({
      target: 'wall',
      finish: 'tiles',
      color: '#F8FAFC',
      product,
      size: 48,
    });
    expect(first.startsWith('data:image/png;base64,')).toBe(true);
    expect(second).toBe(first);
    expect(finishSwatchCacheSize()).toBeGreaterThan(0);
    const floor = renderFinishSwatch({ target: 'floor', finish: 'oak-panels', color: '#C4A574', size: 48 });
    expect(floor.startsWith('data:image/png;base64,')).toBe(true);
    expect(floor).not.toBe(first);
  });
});
