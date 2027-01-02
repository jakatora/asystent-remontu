import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { createArrangement } from './templates';
import { buildThreeRoom, disposeObject } from './three-builder';
import { renderFinishSwatch } from './material-swatch';
import { getFinishProduct } from './finish-catalog';
import { createFloorTexture, createWallTexture } from './textures';
import { fitTexturesToRenderer } from './render-quality';

describe('stage 9 graphics', () => {
  it('draws one pendant and leaves a bare ceiling point as a rose', () => {
    const living = createArrangement('modern-living');
    const lamp = living.items.find((item) => item.kind === 'ceiling-lamp')!;
    const point = living.items.find((item) => item.kind === 'ceiling-light-point')!;
    const root = buildThreeRoom({ ...living, lightingMood: 'evening' }, 'interior');
    const pendant = root.getObjectByName(`item-${lamp.id}`)!;
    expect(pendant.getObjectByName('lamp-shade')).toBeTruthy();
    expect(pendant.getObjectByName('lamp-cord')).toBeTruthy();
    const shade = pendant.getObjectByName('lamp-shade') as THREE.Mesh;
    const rim = pendant.getObjectByName('lamp-shade-rim') as THREE.Mesh;
    shade.geometry.computeBoundingBox();
    const half = (shade.geometry.boundingBox!.max.y - shade.geometry.boundingBox!.min.y) / 2;
    expect(rim).toBeFalsy();
    expect(half).toBeGreaterThan(0.1);
    const fitting = root.getObjectByName(`item-${point.id}`)!;
    expect(fitting.visible).toBe(true);
    expect(fitting.getObjectByName('light-point-rose')).toBeTruthy();
    expect(fitting.getObjectByName('lamp-cord')).toBeFalsy();
    expect(fitting.getObjectByName('lamp-shade')).toBeFalsy();
    disposeObject(root);

    const covered = buildThreeRoom(
      {
        ...living,
        items: living.items.map((item) => (item.id === point.id ? { ...item, x: lamp.x, y: lamp.y } : item)),
      },
      'interior'
    );
    expect(covered.getObjectByName(`item-${point.id}`)?.visible).toBe(false);
    expect(covered.getObjectByName(`item-${lamp.id}`)?.getObjectByName('lamp-shade')).toBeTruthy();
    disposeObject(covered);

    const off = buildThreeRoom(
      {
        ...living,
        lightingMood: 'evening',
        items: living.items.map((item) => (item.id === lamp.id ? { ...item, lightOff: true } : item)),
      },
      'interior'
    );
    expect(pendant.getObjectByName('lamp-shade-glow')).toBeFalsy();
    expect(off.getObjectByName(`item-${lamp.id}`)?.getObjectByName('lamp-shade-glow')).toBeFalsy();
    expect(off.getObjectByName(`item-${point.id}`)?.getObjectByName('light-point-rose')).toBeTruthy();
    disposeObject(off);
  });

  it('builds elongated curved plant leaves with stems', () => {
    const living = createArrangement('modern-living');
    const plant = living.items.find((item) => item.kind === 'plant')!;
    const root = buildThreeRoom(living, 'interior');
    const model = root.getObjectByName(`item-${plant.id}`)!;
    const leaf = model.getObjectByName('plant-leaf') as THREE.Mesh;
    expect(leaf).toBeTruthy();
    expect(model.getObjectByName('plant-stem')).toBeTruthy();
    expect(model.getObjectByName('plant-soil')).toBeTruthy();
    expect((leaf as THREE.InstancedMesh).count).toBeGreaterThanOrEqual(12);
    leaf.geometry.computeBoundingBox();
    const size = leaf.geometry.boundingBox!.getSize(new THREE.Vector3());
    expect(size.y).toBeGreaterThan(size.x * 1.2);
    expect(size.z).toBeGreaterThan(0.02);
    expect(leaf.geometry.getAttribute('color')).toBeTruthy();
    disposeObject(root);
  });

  it('renders material swatches with a soft sample light', () => {
    const product = getFinishProduct('viesta-white-30x60');
    const wall = renderFinishSwatch({ target: 'wall', finish: 'tiles', color: '#F8FAFC', product, size: 64 });
    const floor = renderFinishSwatch({ target: 'floor', finish: 'tiles', color: '#E7E5E4', size: 64 });
    expect(wall.startsWith('data:image/png;base64,')).toBe(true);
    expect(floor.startsWith('data:image/png;base64,')).toBe(true);
    expect(wall).not.toBe(floor);
  });

  it('keeps floor tile tones close and wall tile columns even', () => {
    const floor = createFloorTexture('tiles', '#E7E5E4', 1.2, 1.2);
    const data = floor.image.data as Uint8Array;
    const width = floor.image.width;
    const sample = (col: number, row: number) => {
      const x = col * 64 + 32;
      const y = row * 64 + 32;
      return data[(y * width + x) * 4];
    };
    let maxNeighbor = 0;
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 7; col++) {
        maxNeighbor = Math.max(maxNeighbor, Math.abs(sample(col, row) - sample(col + 1, row)));
        maxNeighbor = Math.max(maxNeighbor, Math.abs(sample(col, row) - sample(col, row + 1)));
      }
    }
    expect(maxNeighbor).toBeLessThanOrEqual(8);
    const grout = data[(0 * width + 0) * 4];
    expect(grout + 16).toBeLessThan(sample(0, 0));

    const product = getFinishProduct('viesta-white-30x60')!;
    const wall = createWallTexture('tiles', product.color, {
      ...product,
      surfaceWM: 2.4,
      surfaceHM: 2.6,
    });
    const wallData = wall.image.data as Uint8Array;
    const wallW = wall.image.width;
    const row = Math.floor(wall.image.height * 0.25);
    const joints: number[] = [];
    for (let x = 1; x < wallW - 1; x++) {
      const here = wallData[(row * wallW + x) * 4];
      const prev = wallData[(row * wallW + x - 1) * 4];
      if (here + 12 < prev) joints.push(x);
    }
    const gaps = joints.slice(1).map((x, i) => x - joints[i]).filter((gap) => gap > 8);
    expect(gaps.length).toBeGreaterThan(1);
    expect(Math.max(...gaps) - Math.min(...gaps)).toBeLessThanOrEqual(2);
  });

  it('drops WebGL1 mipmaps on a non-power-of-two texture', () => {
    const texture = new THREE.DataTexture(new Uint8Array(12 * 10 * 4), 12, 10, THREE.RGBAFormat);
    texture.generateMipmaps = true;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = 16;
    const material = new THREE.MeshStandardMaterial({ map: texture });
    const root = new THREE.Group();
    root.add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material));
    const renderer = {
      capabilities: { isWebGL2: false, getMaxAnisotropy: () => 1 },
      outputColorSpace: THREE.LinearSRGBColorSpace,
      getContext: () => ({ getExtension: () => null }),
    } as unknown as THREE.WebGLRenderer;
    fitTexturesToRenderer(root, renderer);
    expect(texture.anisotropy).toBe(1);
    expect(texture.generateMipmaps).toBe(false);
    expect(texture.minFilter).toBe(THREE.LinearFilter);
    expect(texture.wrapS).toBe(THREE.ClampToEdgeWrapping);
    expect(texture.colorSpace).toBe(THREE.NoColorSpace);
  });
});
