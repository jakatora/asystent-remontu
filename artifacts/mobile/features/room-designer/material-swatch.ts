import * as THREE from 'three';
import { createFloorTexture, createWallTexture, type FinishVisual } from './textures';
import type { FinishProduct } from './finish-catalog';
import type { FloorFinish, WallFinish } from '@/types/room-designer';

const cache = new Map<string, string>();
const CACHE_LIMIT = 64;

export interface SwatchRequest {
  readonly target: 'floor' | 'wall';
  readonly finish: FloorFinish | WallFinish;
  readonly color: string;
  readonly product?: FinishProduct;
  readonly size?: number;
}

function swatchSurface(product: FinishProduct | undefined): { w: number; h: number } {
  if (!product || product.tileWM <= 0 || product.tileHM <= 0) return { w: 1.2, h: 1.2 };
  // A plank is long and narrow. A square sample shows four boards across, with staggered ends.
  if (product.look === 'drewno' || product.floorFinish === 'oak-panels' || product.category === 'podlogi') {
    const span = Math.min(product.tileWM, product.tileHM) * 4;
    return { w: span, h: span };
  }
  // Large square formats show 3 tiles so the grout stays visible without letterboxing a 30×60 sample.
  const largeSquare = product.tileWM >= 0.45 && product.tileHM >= 0.45;
  const cols = largeSquare ? 3 : Math.max(2, Math.min(3, Math.round(0.9 / product.tileWM)));
  const rows = largeSquare ? 3 : Math.max(2, Math.min(4, Math.round(1.2 / product.tileHM)));
  return { w: cols * product.tileWM, h: rows * product.tileHM };
}

function visualOf(product: FinishProduct | undefined, surface: { w: number; h: number }): FinishVisual | undefined {
  if (!product) return undefined;
  return {
    ...product,
    surfaceWM: surface.w,
    surfaceHM: surface.h,
    offset: product.look === 'drewno' || product.floorFinish === 'oak-panels' ? '1/3' : undefined,
    // A square of four boards is shorter than one plank. Slide the layout so staggered ends land in the sample.
    originYM:
      product.look === 'drewno' || product.floorFinish === 'oak-panels'
        ? Math.max(0, product.tileHM - surface.h * 0.62)
        : undefined,
  };
}

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc ^= bytes[i];
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  const crcBytes = out.subarray(4, 8 + data.length);
  view.setUint32(8 + data.length, crc32(crcBytes));
  return out;
}

function deflateStore(data: Uint8Array): Uint8Array {
  const blocks: number[] = [0x78, 0x01];
  for (let offset = 0; offset < data.length; offset += 65535) {
    const slice = data.subarray(offset, Math.min(data.length, offset + 65535));
    const last = offset + 65535 >= data.length;
    blocks.push(last ? 1 : 0, slice.length & 255, slice.length >> 8, ~slice.length & 255, (~slice.length >> 8) & 255);
    for (let i = 0; i < slice.length; i++) blocks.push(slice[i]);
  }
  let a = 1;
  let b = 0;
  for (let i = 0; i < data.length; i++) {
    a = (a + data[i]) % 65521;
    b = (b + a) % 65521;
  }
  blocks.push((b >> 8) & 255, b & 255, (a >> 8) & 255, a & 255);
  return Uint8Array.from(blocks);
}

function bytesToBase64(bytes: Uint8Array): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i];
    const b = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const c = i + 2 < bytes.length ? bytes[i + 2] : 0;
    const triple = (a << 16) | (b << 8) | c;
    out += alphabet[(triple >> 18) & 63] + alphabet[(triple >> 12) & 63];
    out += i + 1 < bytes.length ? alphabet[(triple >> 6) & 63] : '=';
    out += i + 2 < bytes.length ? alphabet[triple & 63] : '=';
  }
  return out;
}

interface SwatchCrop {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

/** PNG data URL from the same DataTexture the 3D view uses. */
export function textureSwatchDataUrl(
  texture: THREE.DataTexture,
  size = 96,
  aspect = 1,
  crop?: SwatchCrop,
  average = false
): string {
  const source = texture.image.data as Uint8Array;
  const srcW = texture.image.width;
  const srcH = texture.image.height;
  const cropX = crop ? Math.max(0, Math.min(srcW - 1, Math.floor(crop.x))) : 0;
  const cropY = crop ? Math.max(0, Math.min(srcH - 1, Math.floor(crop.y))) : 0;
  const cropW = crop ? Math.max(1, Math.min(srcW - cropX, Math.floor(crop.w))) : srcW;
  const cropH = crop ? Math.max(1, Math.min(srcH - cropY, Math.floor(crop.h))) : srcH;
  const raw = new Uint8Array((size * 4 + 1) * size);
  const fitW = aspect >= 1 ? size : Math.max(1, Math.round(size * aspect));
  const fitH = aspect >= 1 ? Math.max(1, Math.round(size / aspect)) : size;
  const padX = Math.floor((size - fitW) / 2);
  const padY = Math.floor((size - fitH) / 2);
  let cropSum = 0;
  let cropCount = 0;
  for (let py = cropY; py < cropY + cropH; py++) {
    for (let px = cropX; px < cropX + cropW; px++) {
      const pi = (py * srcW + px) * 4;
      cropSum += source[pi] + source[pi + 1] + source[pi + 2];
      cropCount += 1;
    }
  }
  // Light marble keeps dark veins. Dark marble keeps the pale veins and the lighter grout.
  const keepLightDetail = cropCount > 0 && cropSum / cropCount < 270;
  for (let y = 0; y < size; y++) {
    const row = y * (size * 4 + 1);
    raw[row] = 0;
    const localY = y - padY;
    const sy = Math.min(srcH - 1, Math.max(0, cropY + Math.floor(((fitH - localY - 0.5) / fitH) * cropH)));
    for (let x = 0; x < size; x++) {
      const localX = x - padX;
      if (localX < 0 || localY < 0 || localX >= fitW || localY >= fitH) {
        const di = row + 1 + x * 4;
        raw[di] = 214;
        raw[di + 1] = 211;
        raw[di + 2] = 206;
        raw[di + 3] = 255;
        continue;
      }
      // Keep a grout or vein pixel if the source footprint contains one, otherwise take the nearest texel.
      const sx = Math.min(srcW - 1, cropX + Math.floor(((localX + 0.5) / fitW) * cropW));
      const x0 = Math.min(srcW - 1, cropX + Math.floor((localX / fitW) * cropW));
      const x1 = Math.min(srcW - 1, cropX + Math.max(0, Math.floor(((localX + 1) / fitW) * cropW) - 1));
      const y0 = Math.min(srcH - 1, cropY + Math.floor(((fitH - localY - 1) / fitH) * cropH));
      const y1 = Math.min(srcH - 1, cropY + Math.max(0, Math.floor(((fitH - localY) / fitH) * cropH) - 1));
      let si = (sy * srcW + sx) * 4;
      let extreme = source[si] + source[si + 1] + source[si + 2];
      let sumR = 0;
      let sumG = 0;
      let sumB = 0;
      let samples = 0;
      for (let py = y0; py <= y1; py++) {
        for (let px = x0; px <= x1; px++) {
          const pi = (py * srcW + px) * 4;
          const sum = source[pi] + source[pi + 1] + source[pi + 2];
          sumR += source[pi];
          sumG += source[pi + 1];
          sumB += source[pi + 2];
          samples += 1;
          if (keepLightDetail ? sum > extreme + 18 : sum + 18 < extreme) {
            extreme = sum;
            si = pi;
          }
        }
      }
      const di = row + 1 + x * 4;
      const u = x / Math.max(1, size - 1);
      const v = y / Math.max(1, size - 1);
      const edge = Math.min(u, v, 1 - u, 1 - v);
      const light = edge < 0.045 ? 0.96 : 1;
      // Soft marble and concrete lose their mottling if the swatch keeps only the extreme texel.
      const r = average && samples ? sumR / samples : source[si];
      const g = average && samples ? sumG / samples : source[si + 1];
      const b = average && samples ? sumB / samples : source[si + 2];
      raw[di] = Math.max(0, Math.min(255, Math.round(r * light)));
      raw[di + 1] = Math.max(0, Math.min(255, Math.round(g * light)));
      raw[di + 2] = Math.max(0, Math.min(255, Math.round(b * light)));
      raw[di + 3] = 255;
    }
  }
  const ihdr = new Uint8Array(13);
  const view = new DataView(ihdr.buffer);
  view.setUint32(0, size);
  view.setUint32(4, size);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const parts = [
    Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', deflateStore(raw)),
    pngChunk('IEND', new Uint8Array()),
  ];
  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const png = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    png.set(part, offset);
    offset += part.length;
  }
  return `data:image/png;base64,${bytesToBase64(png)}`;
}

/** Cached preview of a floor or wall finish, using the same texture as the room view. */
export function renderFinishSwatch(request: SwatchRequest): string {
  const size = request.size ?? 96;
  const key = [
    request.target,
    request.finish,
    request.color,
    request.product?.id ?? '',
    request.product?.tileWM ?? '',
    request.product?.tileHM ?? '',
    request.product?.look ?? '',
    request.product?.surface ?? '',
    request.product?.namePl ?? '',
    size,
  ].join('|');
  const cached = cache.get(key);
  if (cached) return cached;
  const surface = swatchSurface(request.product);
  const texture =
    request.target === 'floor'
      ? createFloorTexture(request.finish as FloorFinish, request.color, surface.w, surface.h, visualOf(request.product, surface))
      : createWallTexture(request.finish as WallFinish, request.color, visualOf(request.product, surface));
  // Generic floor tiles repeat eight times across 512 px. Crop to three tiles so grout stays sharp.
  const crop =
    request.target === 'floor' && request.finish === 'tiles' && !request.product
      ? { x: 160, y: 160, w: 192, h: 192 }
      : undefined;
  const look = request.product?.look;
  const average = look === 'marmur' || look === 'beton' || look === 'kamien';
  const url = textureSwatchDataUrl(texture, size, crop ? 1 : surface.w / surface.h, crop, average);
  if (cache.size >= CACHE_LIMIT) {
    const oldest = cache.keys().next().value;
    if (oldest) cache.delete(oldest);
  }
  cache.set(key, url);
  return url;
}

export function finishSwatchCacheSize(): number {
  return cache.size;
}
