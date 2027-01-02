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
  const cols = Math.max(2, Math.round(0.9 / product.tileWM));
  const rows = Math.max(2, Math.round(0.9 / product.tileHM));
  return { w: cols * product.tileWM, h: rows * product.tileHM };
}

function visualOf(product: FinishProduct | undefined, surface: { w: number; h: number }): FinishVisual | undefined {
  if (!product) return undefined;
  return {
    ...product,
    surfaceWM: surface.w,
    surfaceHM: surface.h,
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

/** PNG data URL from the same DataTexture the 3D view uses. */
export function textureSwatchDataUrl(texture: THREE.DataTexture, size = 96, aspect = 1): string {
  const source = texture.image.data as Uint8Array;
  const srcW = texture.image.width;
  const srcH = texture.image.height;
  const raw = new Uint8Array((size * 4 + 1) * size);
  const fitW = aspect >= 1 ? size : Math.max(1, Math.round(size * aspect));
  const fitH = aspect >= 1 ? Math.max(1, Math.round(size / aspect)) : size;
  const padX = Math.floor((size - fitW) / 2);
  const padY = Math.floor((size - fitH) / 2);
  for (let y = 0; y < size; y++) {
    const row = y * (size * 4 + 1);
    raw[row] = 0;
    const localY = y - padY;
    const sy = Math.min(srcH - 1, Math.max(0, Math.floor(((fitH - 1 - localY) / fitH) * srcH)));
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
      const sx = Math.min(srcW - 1, Math.floor((localX / fitW) * srcW));
      const si = (sy * srcW + sx) * 4;
      const di = row + 1 + x * 4;
      const u = x / Math.max(1, size - 1);
      const v = y / Math.max(1, size - 1);
      const edge = Math.min(u, v, 1 - u, 1 - v);
      const vignette = 0.9 + 0.1 * Math.min(1, edge / 0.24);
      const lamp = 0.97 + 0.05 * (1 - v) * (0.45 + 0.55 * (1 - u));
      const light = vignette * lamp;
      raw[di] = Math.max(0, Math.min(255, Math.round(source[si] * light)));
      raw[di + 1] = Math.max(0, Math.min(255, Math.round(source[si + 1] * light)));
      raw[di + 2] = Math.max(0, Math.min(255, Math.round(source[si + 2] * light)));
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
    size,
  ].join('|');
  const cached = cache.get(key);
  if (cached) return cached;
  const surface = swatchSurface(request.product);
  const texture =
    request.target === 'floor'
      ? createFloorTexture(request.finish as FloorFinish, request.color, surface.w, surface.h, visualOf(request.product, surface))
      : createWallTexture(request.finish as WallFinish, request.color, visualOf(request.product, surface));
  const url = textureSwatchDataUrl(texture, size, surface.w / surface.h);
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
