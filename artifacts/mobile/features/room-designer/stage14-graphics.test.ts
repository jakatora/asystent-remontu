import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { createArrangement } from './templates';
import { getFinishProduct } from './finish-catalog';
import { resolveFinishRender } from './finish-look';
import { createWallTexture } from './textures';
import { buildThreeRoom, disposeObject } from './three-builder';

function sample(texture: THREE.DataTexture) {
  const data = texture.image.data as Uint8Array;
  const width = texture.image.width;
  const height = texture.image.height;
  const luma = (x: number, y: number) => {
    const i = (y * width + x) * 4;
    return data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
  };
  return { data, width, height, luma };
}

describe('stage 14 graphics', () => {
  it('keeps marble dielectric, with polish roughness and a matte Lomero face', () => {
    const calacata = resolveFinishRender(getFinishProduct('calacata-60x120'));
    const lomero = resolveFinishRender(getFinishProduct('lomero-white-60'));
    const solace = resolveFinishRender(getFinishProduct('solace-black-60'));
    expect(calacata.metalness).toBe(0);
    expect(lomero.metalness).toBe(0);
    expect(solace.metalness).toBe(0);
    expect(calacata.roughness).toBeGreaterThanOrEqual(0.15);
    expect(calacata.roughness).toBeLessThanOrEqual(0.25);
    expect(solace.roughness).toBeGreaterThanOrEqual(0.15);
    expect(solace.roughness).toBeLessThanOrEqual(0.25);
    expect(lomero.roughness).toBeGreaterThanOrEqual(0.6);
    expect(lomero.roughness).toBeLessThanOrEqual(0.8);

    const bath = createArrangement('functional-bath');
    const polished = buildThreeRoom(
      { ...bath, floorMaterialId: 'calacata-60x120', floorFinish: 'tiles', floorColor: '#F7F4EE' },
      'isometric'
    );
    const floor = polished.getObjectByName('floor-tiles') as THREE.Mesh;
    const physical = floor.material as THREE.MeshPhysicalMaterial;
    expect(physical.clearcoat).toBeGreaterThan(0.1);
    expect(physical.metalness).toBe(0);
    disposeObject(polished);

    const matte = buildThreeRoom(
      { ...bath, floorMaterialId: 'lomero-white-60', floorFinish: 'tiles', floorColor: '#F4F1EA' },
      'isometric'
    );
    const matteFloor = matte.getObjectByName('floor-tiles') as THREE.Mesh;
    const matteMat = matteFloor.material as THREE.MeshPhysicalMaterial;
    expect(matteMat.clearcoat ?? 0).toBe(0);
    disposeObject(matte);
  });

  it('draws thin Calacata veins on a warm near-white face, not wide smoke bands', () => {
    const marble = getFinishProduct('calacata-60x120')!;
    const texture = createWallTexture('tiles', marble.color, {
      ...marble,
      surfaceWM: 1.2,
      surfaceHM: 1.2,
    });
    const { width, height, luma } = sample(texture);
    let pale = 0;
    let dark = 0;
    let total = 0;
    let minL = 255;
    let maxL = 0;
    for (let y = 4; y < height - 4; y += 2) {
      for (let x = 4; x < width - 4; x += 2) {
        const value = luma(x, y);
        total += 1;
        if (value > 220) pale += 1;
        if (value < 190) dark += 1;
        if (value < minL) minL = value;
        if (value > maxL) maxL = value;
      }
    }
    expect(pale / total).toBeGreaterThan(0.72);
    expect(dark / total).toBeLessThan(0.12);
    expect(maxL - minL).toBeGreaterThan(24);
  });

  it('puts a soft contact blob under the sofa, bed, cabinet and toilet', () => {
    const living = createArrangement('modern-living');
    const bedroom = createArrangement('scandi-bedroom');
    const bath = createArrangement('functional-bath');
    const kitchen = createArrangement('l-kitchen');
    const livingRoot = buildThreeRoom(living, 'isometric');
    const bedroomRoot = buildThreeRoom(bedroom, 'isometric');
    const bathRoot = buildThreeRoom(bath, 'isometric');
    const kitchenRoot = buildThreeRoom(kitchen, 'isometric');

    const sofa = living.items.find((item) => item.kind === 'sofa')!;
    const bed = bedroom.items.find((item) => item.kind === 'bed')!;
    const toilet = bath.items.find((item) => item.kind === 'toilet')!;
    const cabinet = kitchen.items.find((item) => item.kind === 'kitchen-counter')!;

    for (const [root, item] of [
      [livingRoot, sofa],
      [bedroomRoot, bed],
      [bathRoot, toilet],
      [kitchenRoot, cabinet],
    ] as const) {
      const contact = root.getObjectByName(`contact-${item.id}`) as THREE.Mesh;
      expect(contact).toBeTruthy();
      const material = contact.material as THREE.MeshBasicMaterial;
      expect(material.map).toBeTruthy();
      expect(material.transparent).toBe(true);
      expect(material.blending).toBe(THREE.MultiplyBlending);
      expect(contact.scale.x).toBeLessThanOrEqual(item.widthM * 1.02);
      expect(contact.scale.y).toBeLessThanOrEqual(item.depthM * 1.02);
      expect(contact.position.y).toBeGreaterThan(0.017);
    }

    disposeObject(livingRoot);
    disposeObject(bedroomRoot);
    disposeObject(bathRoot);
    disposeObject(kitchenRoot);
  });
});
