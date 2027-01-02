import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { createArrangement } from './templates';
import { buildThreeRoom, disposeObject } from './three-builder';
import { getFinishProduct } from './finish-catalog';
import { resolveFinishRender } from './finish-look';
import { createPlacedItem } from './factory';
import { renderFinishSwatch } from './material-swatch';
import { createWallTexture } from './textures';
import { tilePeriod, tileSurface } from './tile-photo';
import { createRoomDesign } from './factory';

function screenOf(root: THREE.Object3D, id: string) {
  return root.getObjectByName(`item-${id}`)?.getObjectByName('tv-screen') as THREE.Mesh;
}

describe('stage 12 graphics', () => {
  it('keeps every television screen near-black and glossy in day, studio and evening', () => {
    const living = createArrangement('modern-living');
    const tv = living.items.find((item) => item.kind === 'wall-tv')!;
    const stand = living.items.find((item) => item.kind === 'tv-stand')!;
    for (const lightingMood of ['day', 'studio', 'evening'] as const) {
      const root = buildThreeRoom({ ...living, lightingMood }, 'isometric');
      const screen = screenOf(root, tv.id).material as THREE.MeshStandardMaterial;
      expect(screen.color.getHex()).toBeLessThan(0x181818);
      expect(screen.roughness).toBeLessThan(0.12);
      expect(screen.metalness).toBeGreaterThan(0.3);
      const standBody = root.getObjectByName(`item-${stand.id}`)!.children[0] as THREE.Mesh;
      const standMaterial = standBody.material as THREE.MeshStandardMaterial;
      expect(standMaterial.color.getHex()).toBeLessThan(0x404040);
      expect(standMaterial.roughness).toBeLessThan(0.5);
      disposeObject(root);
    }

    const bedroom = createArrangement('scandi-bedroom');
    const extra = createPlacedItem('wall-tv', 2.2, 0.08);
    const root = buildThreeRoom({ ...bedroom, items: [...bedroom.items, extra], lightingMood: 'day' }, 'interior');
    const screen = screenOf(root, extra.id).material as THREE.MeshStandardMaterial;
    expect(screen.color.getHex()).toBeLessThan(0x181818);
    expect(screen.roughness).toBeLessThan(0.12);
    disposeObject(root);
  });

  it('renders catalog finishes from their surface and look', () => {
    const gloss = resolveFinishRender(getFinishProduct('solace-black-60'));
    const matte = resolveFinishRender(getFinishProduct('maldo-anthracite-60'));
    const marble = resolveFinishRender(getFinishProduct('calacata-60x120'));
    const oak = resolveFinishRender(getFinishProduct('calgary-laminate'));
    const walnut = resolveFinishRender(getFinishProduct('classen-calma-vinyl'));
    const paint = resolveFinishRender(getFinishProduct('magnat-white-5l'));
    expect(gloss.surface).toBe('polysk');
    expect(gloss.roughness).toBeLessThan(matte.roughness);
    expect(gloss.grout).not.toBe('#C5CDD4');
    expect(gloss.grout.toLowerCase()).not.toBe('#ffffff');
    expect(gloss.metalness).toBe(0);
    expect(gloss.roughness).toBeGreaterThanOrEqual(0.15);
    expect(gloss.roughness).toBeLessThanOrEqual(0.25);
    expect(resolveFinishRender(getFinishProduct('brico-toronto-60')).metalness).toBeGreaterThan(0.3);
    expect(marble.look).toBe('marmur');
    expect(oak.look).toBe('drewno');
    expect(oak.wood).toBe('oak');
    expect(paint.surface).toBe('mat');
    expect(paint.roughness).toBeGreaterThan(0.8);
    expect(walnut.look).toBe('drewno');

    const derived = resolveFinishRender({
      namePl: 'Gres szkliwiony Carrara połysk',
      look: 'gladka',
      surface: 'inna',
      color: '#F4F1EA',
    });
    expect(derived.look).toBe('marmur');
    expect(derived.surface).toBe('polysk');
    expect(derived.derived).toEqual(['look', 'surface']);
  });

  it('applies glossy floor roughness in the bathroom and keeps dark grout lighter than the tile', () => {
    const bath = createArrangement('functional-bath');
    const product = getFinishProduct('solace-black-60')!;
    const root = buildThreeRoom(
      {
        ...bath,
        floorMaterialId: product.id,
        floorFinish: 'tiles',
        floorColor: product.color,
        wallMaterialId: product.id,
        wallFinish: 'tiles',
        wallColor: product.color,
        lightingMood: 'studio',
      },
      'isometric'
    );
    const tiles = root.getObjectByName('floor-tiles') as THREE.Mesh;
    const material = tiles.material as THREE.MeshStandardMaterial;
    expect(material.roughness).toBeGreaterThanOrEqual(0.15);
    expect(material.roughness).toBeLessThanOrEqual(0.25);
    expect(material.metalness).toBe(0);
    const solace = getFinishProduct('solace-black-60')!;
    const toronto = getFinishProduct('brico-toronto-60')!;
    const solaceSwatch = renderFinishSwatch({
      target: 'floor',
      finish: 'tiles',
      color: solace.color,
      product: solace,
      size: 96,
    });
    const torontoSwatch = renderFinishSwatch({
      target: 'floor',
      finish: 'tiles',
      color: toronto.color,
      product: toronto,
      size: 96,
    });
    expect(solaceSwatch).not.toBe(torontoSwatch);
    const shade = root.getObjectByName('ao-north') as THREE.Mesh;
    const shadeMaterial = shade.material as THREE.MeshBasicMaterial;
    expect(shadeMaterial.opacity).toBeLessThan(0.25);
    expect(shadeMaterial.color.getHex()).toBeLessThan(0x202020);
    disposeObject(root);
  }, 15000);

  it('keeps black tile grout wide enough to read on the wall and in a photo period', () => {
    const toronto = getFinishProduct('brico-toronto-60')!;
    const wall = createWallTexture('tiles', toronto.color, {
      ...toronto,
      surfaceWM: 2.4,
      surfaceHM: 2.6,
    });
    const data = wall.image.data as Uint8Array;
    const groutHex = resolveFinishRender(toronto).grout.replace('#', '');
    const groutR = parseInt(groutHex.slice(0, 2), 16);
    let joints = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (Math.abs(data[i] - groutR) <= 2 && data[i] > 24 && data[i] < 180) joints += 1;
    }
    expect(joints).toBeGreaterThan(wall.image.width * 2);

    const room = createRoomDesign({
      roomType: 'lazienka',
      lengthM: 2.6,
      widthM: 2.2,
      heightM: 2.5,
      withStarterLayout: false,
    });
    const surface = tileSurface({ ...room, floorMaterialId: toronto.id, floorFinish: 'tiles' }, toronto, 'floor', 2.6, 2.2);
    expect(surface?.grout).toBe(resolveFinishRender(toronto).grout);
    expect(surface!.dx - surface!.w).toBeCloseTo(0.0025, 4);
    const pixels = { width: 8, height: 8, data: new Uint8Array(8 * 8 * 4).fill(18) };
    const period = tilePeriod(surface!, pixels);
    const grout = surface!.grout.replace('#', '');
    const gr = parseInt(grout.slice(0, 2), 16);
    const gg = parseInt(grout.slice(2, 4), 16);
    const gb = parseInt(grout.slice(4, 6), 16);
    let groutPixels = 0;
    for (let i = 0; i < period.data.length; i += 4) {
      if (period.data[i] === gr && period.data[i + 1] === gg && period.data[i + 2] === gb) groutPixels += 1;
    }
    expect(groutPixels).toBeGreaterThan(period.width + period.height);
  });
});
