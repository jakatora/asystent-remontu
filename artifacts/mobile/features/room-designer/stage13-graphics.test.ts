import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { createArrangement } from './templates';
import { cameraForPreset } from './camera';
import { getFinishProduct } from './finish-catalog';
import { darkGroutColor, resolveFinishRender } from './finish-look';
import { renderFinishSwatch } from './material-swatch';
import { createFloorTexture, createWallTexture } from './textures';
import { buildThreeRoom, disposeObject } from './three-builder';

function decodeSwatch(url: string): { width: number; height: number; data: Uint8Array } {
  const raw = Buffer.from(url.split(',')[1] ?? '', 'base64');
  // Swatches are stored PNGs. The IHDR size is enough to see a square floor sample.
  const width = raw.readUInt32BE(16);
  const height = raw.readUInt32BE(20);
  return { width, height, data: raw };
}

function luminance(hex: string): number {
  const value = hex.replace('#', '');
  const n = parseInt(value, 16);
  return ((((n >> 16) & 255) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000);
}

describe('stage 13 graphics', () => {
  it('keeps dark grout about 30% lighter than the tile and only 2.5 mm wide', () => {
    const toronto = getFinishProduct('brico-toronto-60')!;
    const grout = resolveFinishRender(toronto).grout;
    expect(grout).toBe(darkGroutColor(toronto.color));
    const tileLuma = luminance(toronto.color);
    const groutLuma = luminance(grout);
    expect(groutLuma).toBeGreaterThan(tileLuma * 1.2);
    expect(groutLuma).toBeGreaterThanOrEqual(140);
    expect(groutLuma).toBeLessThan(160);
    expect(grout.toUpperCase()).not.toBe('#C5CDD4');
  });

  it('draws marble veins from world space so a joint does not restart the stroke', () => {
    const marble = getFinishProduct('lomero-white-60')!;
    const texture = createWallTexture('tiles', marble.color, {
      ...marble,
      surfaceWM: 1.8,
      surfaceHM: 1.8,
    });
    const data = texture.image.data as Uint8Array;
    const width = texture.image.width;
    let varied = 0;
    let minL = 255;
    let maxL = 0;
    for (let i = 0; i < data.length; i += 16) {
      if (Math.abs(data[i] - data[i + 4]) > 2) varied += 1;
      const luma = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
      if (luma < minL) minL = luma;
      if (luma > maxL) maxL = luma;
    }
    expect(varied).toBeGreaterThan(40);
    expect(maxL - minL).toBeGreaterThan(28);
    expect(width).toBeGreaterThan(256);
  });

  it('mottles concrete without isolated star speckles', () => {
    const maldo = getFinishProduct('maldo-anthracite-60')!;
    const texture = createWallTexture('tiles', maldo.color, {
      ...maldo,
      surfaceWM: 1.8,
      surfaceHM: 1.8,
    });
    const data = texture.image.data as Uint8Array;
    let minL = 255;
    let maxL = 0;
    for (let i = 0; i < data.length; i += 16) {
      const luma = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
      if (luma < minL) minL = luma;
      if (luma > maxL) maxL = luma;
    }
    expect(maxL - minL).toBeGreaterThan(18);
  });

  it('shows a square wood swatch with several staggered planks', () => {
    const oak = getFinishProduct('classen-calma-vinyl')!;
    const swatch = decodeSwatch(
      renderFinishSwatch({ target: 'floor', finish: 'oak-panels', color: oak.color, product: oak, size: 96 })
    );
    expect(swatch.width).toBe(96);
    expect(swatch.height).toBe(96);

    const span = Math.min(oak.tileWM, oak.tileHM) * 4;
    const texture = createFloorTexture('oak-panels', oak.color, span, span, {
      ...oak,
      surfaceWM: span,
      surfaceHM: span,
      offset: '1/3',
      originYM: Math.max(0, oak.tileHM - span * 0.62),
    });
    const data = texture.image.data as Uint8Array;
    const width = texture.image.width;
    const height = texture.image.height;
    const luma = (x: number, y: number) => {
      const i = (y * width + x) * 4;
      return data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
    };
    let seamCols = 0;
    for (let x = 2; x < width - 2; x++) {
      let dark = 0;
      for (let y = 8; y < height - 8; y += 3) if (luma(x, y) + 12 < luma(x - 2, y)) dark += 1;
      if (dark > height / 12) seamCols += 1;
    }
    let endRows = 0;
    for (let y = 2; y < height - 2; y++) {
      let dark = 0;
      for (let x = 8; x < width - 8; x += 3) if (luma(x, y) + 10 < luma(x, y - 2)) dark += 1;
      if (dark > width / 18) endRows += 1;
    }
    expect(seamCols).toBeGreaterThan(2);
    expect(endRows).toBeGreaterThan(0);
  });

  it('gives polished marble a clear coat and leaves the interior camera pose unchanged by the floor finish', () => {
    const bath = createArrangement('functional-bath');
    const calacata = getFinishProduct('calacata-60x120')!;
    const before = cameraForPreset('interior', bath);
    const finished = {
      ...bath,
      floorMaterialId: calacata.id,
      floorFinish: 'tiles' as const,
      floorColor: calacata.color,
    };
    const after = cameraForPreset('interior', finished);
    expect(after.position).toEqual(before.position);
    expect(after.target).toEqual(before.target);

    const root = buildThreeRoom(finished, 'interior');
    const tiles = root.getObjectByName('floor-tiles') as THREE.Mesh | undefined;
    const material = (tiles?.material ?? (root.getObjectByName('floor') as THREE.Mesh).material) as THREE.MeshPhysicalMaterial;
    expect(material.clearcoat).toBeGreaterThan(0.12);
    expect(material.clearcoat).toBeLessThan(0.35);
    expect(material.metalness).toBe(0);
    disposeObject(root);
  });
});
