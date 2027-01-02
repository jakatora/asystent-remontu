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

function visualOf(product: FinishProduct | undefined, surfaceM: number): FinishVisual | undefined {
  if (!product) return undefined;
  return {
    ...product,
    surfaceWM: surfaceM,
    surfaceHM: surfaceM,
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
export function textureSwatchDataUrl(texture: THREE.DataTexture, size = 96): string {
  const source = texture.image.data as Uint8Array;
  const srcW = texture.image.width;
  const srcH = texture.image.height;
  const raw = new Uint8Array((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    const row = y * (size * 4 + 1);
    raw[row] = 0;
    const sy = Math.min(srcH - 1, Math.floor(((size - 1 - y) / size) * srcH));
    for (let x = 0; x < size; x++) {
      const sx = Math.min(srcW - 1, Math.floor((x / size) * srcW));
      const si = (sy * srcW + sx) * 4;
      const di = row + 1 + x * 4;
      raw[di] = source[si];
      raw[di + 1] = source[si + 1];
      raw[di + 2] = source[si + 2];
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
  const texture =
    request.target === 'floor'
      ? createFloorTexture(request.finish as FloorFinish, request.color, 1.2, 1.2, visualOf(request.product, 1.2))
      : createWallTexture(request.finish as WallFinish, request.color, visualOf(request.product, 1.2));
  const url = textureSwatchDataUrl(texture, size);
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
