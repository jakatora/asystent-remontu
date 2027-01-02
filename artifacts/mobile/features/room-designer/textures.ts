import * as THREE from 'three';
import { GROUT, gridOrigin, rowOffset } from './tile-layout';
import { resolveFinishRender } from './finish-look';
import type { FloorFinish, WallFinish, TileGrid } from '@/types/room-designer';

export interface FinishVisual {
  readonly grid?: TileGrid;
  readonly tileWM: number;
  readonly tileHM: number;
  readonly look: string;
  readonly surface: string;
  readonly offset?: 'brak' | '1/2' | '1/3';
  readonly tileBandM?: number;
  readonly surfaceWM?: number;
  readonly surfaceHM?: number;
  /** Metres to slide the layout so a short sample still shows staggered plank ends. */
  readonly originYM?: number;
  readonly roll?: {widthM:number; lengthM:number; repeatCm:number; shiftCm:number};
  readonly searchKeywords?: string;
  readonly namePl?: string;
  readonly color?: string;
  readonly colorFamily?: string;
  readonly category?: string;
}

const textureCache = new Map<string, THREE.DataTexture>();
const CACHE_LIMIT = 48;

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const value = hex.replace('#', '');
  const n = parseInt(value.length === 3 ? value.split('').map((c) => c + c).join('') : value, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function shadeRgb(hex: string, delta: number): { r: number; g: number; b: number } {
  const { r, g, b } = hexToRgb(hex);
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v + delta)));
  return { r: clamp(r), g: clamp(g), b: clamp(b) };
}

function tileHash(col: number, row: number): number {
  const n = Math.sin(col * 127.1 + row * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothTileNoise(col: number, row: number): number {
  const x = col * 0.34;
  const y = row * 0.38;
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const n00 = tileHash(x0, y0);
  const n10 = tileHash(x0 + 1, y0);
  const n01 = tileHash(x0, y0 + 1);
  const n11 = tileHash(x0 + 1, y0 + 1);
  const nx0 = n00 + (n10 - n00) * sx;
  const nx1 = n01 + (n11 - n01) * sx;
  return nx0 + (nx1 - nx0) * sy;
}

/** Per-tile lightness stays within about 3%, and neighbouring tiles stay close instead of alternating. */
function tileTone(col: number, row: number, color: string): number {
  const { r, g, b } = hexToRgb(color);
  const limit = Math.max(1, Math.round(((r + g + b) / 3) * 0.03));
  return Math.round((smoothTileNoise(col, row) * 2 - 1) * limit);
}

function isDark(hex: string): boolean {
  const { r, g, b } = hexToRgb(hex);
  return (r * 299 + g * 587 + b * 114) / 1000 < 90;
}

function fade(t: number): number {
  return t * t * (3 - 2 * t);
}

function hash2(x: number, y: number): number {
  let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function valueNoise(x: number, y: number): number {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = fade(x - x0);
  const fy = fade(y - y0);
  const n00 = hash2(x0, y0);
  const n10 = hash2(x0 + 1, y0);
  const n01 = hash2(x0, y0 + 1);
  const n11 = hash2(x0 + 1, y0 + 1);
  const nx0 = n00 + (n10 - n00) * fx;
  const nx1 = n01 + (n11 - n01) * fx;
  return nx0 + (nx1 - nx0) * fy;
}

function fbm(x: number, y: number): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 3; i++) {
    sum += valueNoise(x * freq, y * freq) * amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / 0.875;
}

function smoothstep(edge0: number, edge1: number, value: number): number {
  const t = Math.max(0, Math.min(1, (value - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

type MarbleKind = 'calacata' | 'lomero' | 'solace';

function marbleKind(name: string, dark: boolean): MarbleKind {
  const text = name.toLocaleLowerCase('pl-PL');
  if (/solace/.test(text) || dark) return 'solace';
  if (/lomero/.test(text)) return 'lomero';
  return 'calacata';
}

/** Distance to a wandering line, in metres. Width stays within a few millimetres. */
function lineVein(
  wx: number,
  wy: number,
  angle: number,
  offset: number,
  widthM: number,
  warpM: number,
  seed: number,
  halo = 1
): number {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const along = wx * c + wy * s;
  const across = -wx * s + wy * c;
  // Most of a stone face sits far from any vein. Skip the noise when the pixel cannot reach the stroke.
  const reach = warpM * 0.96 + widthM * 1.52 * (halo + 2.4) + 0.008;
  if (Math.abs(across - offset) > reach) return 0;
  // A slow meander plus a shorter kink. The old warp was too small, so the mark read as a ruled pen line.
  const bend =
    (fbm(along * 0.62 + seed, seed * 1.4) - 0.5) * warpM +
    (fbm(along * 1.85 + seed * 2.2, seed - 0.6) - 0.5) * warpM * 0.62 +
    (valueNoise(along * 4.6 + seed, seed) - 0.5) * warpM * 0.22 +
    (valueNoise(along * 11.4 + seed * 0.8, seed + 2.7) - 0.5) * warpM * 0.07 +
    // Millimetre-scale jag. A perfectly smooth S-curve still reads as a drawn stroke.
    (valueNoise(along * 28 + seed * 1.3, seed - 1.8) - 0.5) * 0.0034 +
    (valueNoise(along * 54 + seed, seed + 4.1) - 0.5) * 0.0016;
  const width = widthM * (0.34 + fbm(along * 3.6 + seed, seed + 2.4) * 1.18);
  const dist = Math.abs(across - offset - bend);
  // Long veins still thin and fade. A constant hairline from edge to edge looks drawn, not quarried.
  const presence = 0.22 + 0.78 * smoothstep(0.14, 0.56, fbm(along * 0.48 + seed * 0.4, seed + 1.7));
  const core = 1 - smoothstep(width * 0.04, width * halo, dist);
  // A faint mineral feather, only a few millimetres wider than the vein, not a smoke band.
  const feather = (1 - smoothstep(width * 0.7, width * (halo + 2.4), dist)) * 0.22;
  return Math.min(1, core * presence + feather * presence);
}

/** A short fork that leaves the parent vein and dies out, still in world space. */
function branchVein(
  wx: number,
  wy: number,
  angle: number,
  offset: number,
  startAlong: number,
  lengthM: number,
  widthM: number,
  warpM: number,
  seed: number
): number {
  const along = wx * Math.cos(angle) + wy * Math.sin(angle);
  const local = along - startAlong;
  if (local < -0.03 || local > lengthM + 0.03) return 0;
  const fadeIn = smoothstep(-0.02, 0.07, local);
  const fadeOut = 1 - smoothstep(lengthM - 0.09, lengthM, local);
  return lineVein(wx, wy, angle, offset + local * 0.2, widthM, warpM, seed) * fadeIn * fadeOut;
}

/** World-space stone veins: thin wandering lines that continue across tile joints. */
function marbleVeins(wx: number, wy: number, kind: MarbleKind): number {
  if (kind === 'lomero') {
    const angle = 0.64;
    const core =
      lineVein(wx, wy, angle, 0.12, 0.0026, 0.16, 1.1) * 0.78 +
      lineVein(wx, wy, angle + 0.16, 0.4, 0.002, 0.13, 3.3) * 0.58 +
      lineVein(wx, wy, angle - 0.22, 0.68, 0.0016, 0.11, 5.2) * 0.46 +
      branchVein(wx, wy, angle + 0.34, 0.22, 0.35, 0.42, 0.0014, 0.07, 7.4) * 0.38;
    const halo = lineVein(wx, wy, angle, 0.12, 0.0024, 0.16, 1.1, 2.8) * 0.16;
    return Math.min(1, core + halo);
  }
  if (kind === 'solace') {
    const angle = 0.46;
    const core =
      lineVein(wx, wy, angle, 0.16, 0.0028, 0.22, 2.1) * 0.94 +
      lineVein(wx, wy, angle - 0.14, 0.5, 0.0018, 0.18, 6.4) * 0.56 +
      lineVein(wx, wy, angle + 0.11, 0.8, 0.0022, 0.19, 8.2) * 0.66 +
      branchVein(wx, wy, angle + 0.38, 0.28, 0.22, 0.42, 0.0014, 0.08, 4.7) * 0.4;
    const halo = lineVein(wx, wy, angle, 0.16, 0.0026, 0.2, 2.1, 2.6) * 0.14;
    return Math.min(1, core + halo);
  }
  // Calacata: a few long grey-gold veins, mostly one diagonal, with a short branch.
  const angle = 0.58;
  const core =
    lineVein(wx, wy, angle, 0.16, 0.0034, 0.24, 0.6) * 1 +
    lineVein(wx, wy, angle + 0.11, 0.48, 0.0024, 0.2, 2.8) * 0.82 +
    lineVein(wx, wy, angle - 0.09, 0.78, 0.002, 0.17, 6.9) * 0.66 +
    branchVein(wx, wy, angle + 0.36, 0.22, 0.18, 0.5, 0.0015, 0.08, 4.5) * 0.5 +
    branchVein(wx, wy, angle - 0.28, 0.5, 0.62, 0.34, 0.0013, 0.06, 8.6) * 0.36 +
    lineVein(wx, wy, angle + 0.04, 0.32, 0.0011, 0.12, 9.1) * 0.26;
  const halo = lineVein(wx, wy, angle, 0.16, 0.0032, 0.24, 0.6, 3.1) * 0.18;
  return Math.min(1, core + halo);
}

function marbleVeinColor(kind: MarbleKind, wx = 0, wy = 0): { r: number; g: number; b: number } {
  if (kind === 'solace') return { r: 214, g: 210, b: 204 };
  if (kind === 'lomero') return { r: 118, g: 114, b: 108 };
  // Grey along most of the vein, with warmer gold where the mineral shifts.
  const gold = 0.18 + 0.62 * fbm(wx * 1.15 + 0.4, wy * 1.15 - 0.2);
  return {
    r: Math.round(104 + (158 - 104) * gold),
    g: Math.round(100 + (128 - 100) * gold),
    b: Math.round(94 + (82 - 94) * gold),
  };
}

function paintFace(
  canvas: PixelCanvas,
  left: number,
  startY: number,
  endX: number,
  endY: number,
  canvasW: number,
  canvasH: number,
  surfaceWM: number,
  surfaceHM: number,
  color: string,
  tone: number,
  look: string,
  name = ''
): void {
  const dark = isDark(color);
  const kind = look === 'marmur' ? marbleKind(name, dark) : 'calacata';
  // Calacata stays a warm near-white. Catalog colour is already in that range.
  const base = look === 'marmur' && kind === 'calacata' ? shadeRgb('#F3F0EA', tone) : shadeRgb(color, tone);
  for (let py = Math.max(0, startY); py < Math.min(canvasH, endY); py++) {
    const wy = ((py + 0.5) / canvasH) * surfaceHM;
    for (let px = Math.max(0, left); px < Math.min(canvasW, endX); px++) {
      const wx = ((px + 0.5) / canvasW) * surfaceWM;
      let delta = 0;
      if (look === 'marmur') {
        // Low-frequency cloud stays faint so the face reads as stone, not smoke.
        const cloud = (fbm(wx * 0.32, wy * 0.32) - 0.5) * (kind === 'lomero' ? 6 : 4);
        const grain = (valueNoise(wx * 38, wy * 38) - 0.5) * 3.2;
        const vein = marbleVeins(wx, wy, kind);
        const mix = Math.min(1, vein);
        const veinRgb = mix > 0.01 ? marbleVeinColor(kind, wx, wy) : base;
        const lift = Math.round(cloud + grain);
        canvas.setPixel(
          px,
          py,
          Math.max(0, Math.min(255, Math.round(base.r + lift + (veinRgb.r - base.r) * mix))),
          Math.max(0, Math.min(255, Math.round(base.g + lift + (veinRgb.g - base.g) * mix))),
          Math.max(0, Math.min(255, Math.round(base.b + lift + (veinRgb.b - base.b) * mix)))
        );
        continue;
      } else if (look === 'beton' || look === 'kamien') {
        // Large soft mottling, then fine grain. Per-pixel hash speckles read as stars.
        const mottle = fbm(wx * 0.68, wy * 0.68) * 0.52 + fbm(wx * 2.15, wy * 2.15) * 0.32 + fbm(wx * 5.4, wy * 5.4) * 0.16;
        const grain = valueNoise(wx * 46, wy * 46) - 0.5;
        const span = look === 'beton' ? (dark ? 98 : 118) : dark ? 36 : 32;
        delta = (mottle - 0.5) * span + grain * 6.2;
      } else {
        canvas.setPixel(px, py, base.r, base.g, base.b);
        continue;
      }
      const lift = Math.round(delta);
      canvas.setPixel(
        px,
        py,
        Math.max(0, Math.min(255, base.r + lift)),
        Math.max(0, Math.min(255, base.g + lift)),
        Math.max(0, Math.min(255, base.b + lift))
      );
    }
  }
}

class PixelCanvas {
  readonly width: number;
  readonly height: number;
  readonly data: Uint8Array;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.data = new Uint8Array(width * height * 4);
  }

  setPixel(x: number, y: number, r: number, g: number, b: number, a = 255): void {
    const px = Math.round(x);
    const py = Math.round(y);
    if (px < 0 || py < 0 || px >= this.width || py >= this.height) return;
    const i = (py * this.width + px) * 4;
    if (a >= 255) {
      this.data[i] = r;
      this.data[i + 1] = g;
      this.data[i + 2] = b;
      this.data[i + 3] = 255;
      return;
    }
    const srcA = a / 255;
    const dstA = this.data[i + 3] / 255;
    const outA = srcA + dstA * (1 - srcA);
    this.data[i] = Math.round((r * srcA + this.data[i] * dstA * (1 - srcA)) / Math.max(outA, 0.001));
    this.data[i + 1] = Math.round((g * srcA + this.data[i + 1] * dstA * (1 - srcA)) / Math.max(outA, 0.001));
    this.data[i + 2] = Math.round((b * srcA + this.data[i + 2] * dstA * (1 - srcA)) / Math.max(outA, 0.001));
    this.data[i + 3] = Math.round(outA * 255);
  }

  fill(color: string, alpha = 255): void {
    const { r, g, b } = hexToRgb(color.startsWith('#') ? color : '#000000');
    if (color.startsWith('#')) {
      for (let i = 0; i < this.data.length; i += 4) {
        this.data[i] = r;
        this.data[i + 1] = g;
        this.data[i + 2] = b;
        this.data[i + 3] = alpha;
      }
      return;
    }
    this.fillRect(0, 0, this.width, this.height, color, alpha);
  }

  fillRect(x: number, y: number, w: number, h: number, color: string | { r: number; g: number; b: number }, alpha = 255): void {
    const rgb = typeof color === 'string' ? parseColor(color) : color;
    const x0 = Math.max(0, Math.floor(x));
    const y0 = Math.max(0, Math.floor(y));
    const x1 = Math.min(this.width, Math.ceil(x + w));
    const y1 = Math.min(this.height, Math.ceil(y + h));
    for (let py = y0; py < y1; py++) {
      for (let px = x0; px < x1; px++) this.setPixel(px, py, rgb.r, rgb.g, rgb.b, alpha);
    }
  }

  strokeLine(x0: number, y0: number, x1: number, y1: number, color: string, width: number, alpha = 255): void {
    const rgb = parseColor(color);
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    // Width 1 used to step from -0.5 by 1, so every sample missed the 0.5 px disc and grout never landed.
    const radius = Math.max(0.5, width / 2);
    const extent = Math.ceil(radius);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      for (let oy = -extent; oy <= extent; oy++) {
        for (let ox = -extent; ox <= extent; ox++) {
          if (ox * ox + oy * oy <= radius * radius + 0.01) this.setPixel(x + ox, y + oy, rgb.r, rgb.g, rgb.b, alpha);
        }
      }
    }
  }

  strokeQuad(x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, color: string, width: number): void {
    const steps = 24;
    let px = x0;
    let py = y0;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const u = 1 - t;
      const x = u * u * x0 + 2 * u * t * cx + t * t * x1;
      const y = u * u * y0 + 2 * u * t * cy + t * t * y1;
      this.strokeLine(px, py, x, y, color, width);
      px = x;
      py = y;
    }
  }

  strokeCubic(x0: number, y0: number, c1x: number, c1y: number, c2x: number, c2y: number, x1: number, y1: number, color: string, width: number): void {
    const steps = 28;
    let px = x0;
    let py = y0;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const u = 1 - t;
      const x = u * u * u * x0 + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t * t * t * x1;
      const y = u * u * u * y0 + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * y1;
      this.strokeLine(px, py, x, y, color, width);
      px = x;
      py = y;
    }
  }

  fillCircle(cx: number, cy: number, radius: number, color: string): void {
    const rgb = parseColor(color);
    for (let y = -radius; y <= radius; y++) {
      for (let x = -radius; x <= radius; x++) {
        if (x * x + y * y <= radius * radius) this.setPixel(cx + x, cy + y, rgb.r, rgb.g, rgb.b);
      }
    }
  }

  fillRotatedRect(cx: number, cy: number, w: number, h: number, angle: number, color: string): void {
    const rgb = parseColor(color);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const extent = Math.ceil(Math.hypot(w, h) / 2) + 1;
    for (let y = -extent; y <= extent; y++) {
      for (let x = -extent; x <= extent; x++) {
        const lx = x * cos + y * sin;
        const ly = -x * sin + y * cos;
        if (Math.abs(lx) <= w / 2 && Math.abs(ly) <= h / 2) this.setPixel(cx + x, cy + y, rgb.r, rgb.g, rgb.b);
      }
    }
  }
}

function parseColor(color: string): { r: number; g: number; b: number; a: number } {
  if (color.startsWith('#')) return { ...hexToRgb(color), a: 255 };
  const rgba = color.match(/rgba?\(([^)]+)\)/);
  if (!rgba) return { r: 0, g: 0, b: 0, a: 255 };
  const parts = rgba[1].split(',').map((part) => Number(part.trim()));
  return { r: parts[0] ?? 0, g: parts[1] ?? 0, b: parts[2] ?? 0, a: Math.round((parts[3] ?? 1) * 255) };
}

function cacheKey(parts: Array<string | number | undefined>): string {
  return parts.map((part) => String(part ?? '')).join('|');
}

function textureFromPixels(canvas: PixelCanvas, repeatX: number, repeatY: number, key: string, finePattern = false): THREE.DataTexture {
  const cached = textureCache.get(key);
  if (cached) return cached;
  const flipped = new Uint8Array(canvas.data.length);
  const stride = canvas.width * 4;
  for (let y = 0; y < canvas.height; y++) {
    flipped.set(canvas.data.subarray(y * stride, y * stride + stride), (canvas.height - 1 - y) * stride);
  }
  const texture = new THREE.DataTexture(flipped, canvas.width, canvas.height, THREE.RGBAFormat);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.magFilter = THREE.LinearFilter;
  // Average distant tesserae and keep grout straight at grazing angles.
  texture.minFilter = finePattern ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
  texture.generateMipmaps = finePattern;
  if (finePattern) texture.anisotropy = 16;
  texture.userData.finePattern = finePattern;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  texture.userData.shared = true;
  texture.userData.cacheKey = key;
  if (textureCache.size >= CACHE_LIMIT) {
    const oldest = textureCache.keys().next().value;
    if (oldest) {
      textureCache.get(oldest)?.dispose();
      textureCache.delete(oldest);
    }
  }
  textureCache.set(key, texture);
  return texture;
}

export function createFloorTexture(
  finish: FloorFinish,
  color: string,
  lengthM: number,
  widthM: number,
  visual?: FinishVisual
): THREE.DataTexture {
  const tiled = Boolean(visual && visual.tileWM > 0 && visual.tileHM > 0 && (finish === 'tiles' || visual.look === 'drewno'));
  // The generic patterns below draw a complete 512 px repeat. Only the
  // to-scale layout of a specific product needs a room-sized texture.
  const canvasW = tiled ? 1024 : 512;
  const canvasH = tiled ? Math.min(1536,Math.max(256, Math.round(1024 * (widthM / Math.max(lengthM, 0.1))))) : 512;
  const key = cacheKey(['floor', finish, color, lengthM, widthM, visual?.tileWM, visual?.tileHM, visual?.look, visual?.surface, visual?.namePl, visual?.offset, visual?.tileBandM, visual?.originYM, gridKey(visual), canvasW, canvasH]);
  const cached = textureCache.get(key);
  if (cached) return cached;

  const canvas = new PixelCanvas(canvasW, canvasH);
  canvas.fill(color);

  if (tiled && visual) {
    drawSurfaceTiles(canvas, canvasW, canvasH, color, visual, lengthM, widthM);
    const texture = textureFromPixels(canvas, 1, 1, key, true);
    if (visual.look === 'drewno') {
      // High anisotropy kept the finest mip on a 2× still, so plank grain aliased into corduroy.
      texture.anisotropy = 4;
      texture.userData.woodFloor = true;
    }
    return texture;
  }

  if (finish === 'oak-panels') {
    const plankH = 64;
    for (let y = 0; y < 512; y += plankH) {
      canvas.fillRect(0, y, 512, plankH - 3, shadeRgb(color, (y / plankH) % 2 === 0 ? 10 : -8));
      canvas.strokeLine(0, y + plankH - 2, 512, y + plankH - 2, rgbCss(shadeRgb(color, -36)), 3);
      const stagger = Math.round(((y / plankH) % 3) * (160 / 3));
      for (let x = stagger; x < 512; x += 160) {
        canvas.strokeLine(x, y, x, y + plankH, rgbCss(shadeRgb(color, -36)), 3);
      }
      const grain = rgbCss(shadeRgb(color, 10));
      for (let i = 0; i < 4; i++) {
        canvas.strokeCubic(0, y + 12 + i * 14, 120, y + 13 + i * 14, 280, y + 10 + i * 14, 512, y + 12 + i * 14, grain, 1);
      }
    }
  } else if (finish === 'parquet') {
    canvas.fill(rgbCss(shadeRgb(color, -6)));
    for (let y = 0; y < 512; y += 64) {
      for (let x = 0; x < 512; x += 64) {
        const flip = ((x + y) / 64) % 2 === 0;
        canvas.fillRotatedRect(x + 32, y + 32, 56, 20, flip ? Math.PI / 4 : -Math.PI / 4, rgbCss(shadeRgb(color, flip ? 12 : -10)));
      }
    }
  } else if (finish === 'tiles') {
    const tile = 64;
    for (let y = 0; y < 512; y += tile) {
      for (let x = 0; x < 512; x += tile) {
        const col = x / tile;
        const row = y / tile;
        canvas.fillRect(x + 1, y + 1, tile - 2, tile - 2, shadeRgb(color, tileTone(col, row, color)));
      }
    }
    const grout = rgbCss(shadeRgb(color, -28));
    for (let i = 0; i <= 512; i += tile) {
      canvas.strokeLine(i, 0, i, 512, grout, 1);
      canvas.strokeLine(0, i, 512, i, grout, 1);
    }
  } else if (finish === 'concrete') {
    for (let i = 0; i < 1800; i++) {
      canvas.fillRect((i * 47) % 512, (i * 91) % 512, 2, 2, shadeRgb(color, (i % 7) - 3));
    }
    const line = rgbCss(shadeRgb(color, -12));
    for (let i = 0; i < 18; i++) {
      canvas.strokeQuad(0, i * 28, 180, i * 28 + 10, 512, i * 28 - 6, line, 1);
    }
  } else {
    for (let y = 0; y < 512; y += 4) {
      for (let x = 0; x < 512; x += 4) {
        canvas.fillRect(x, y, 3, 3, shadeRgb(color, (x + y) % 8 === 0 ? 10 : -6));
      }
    }
  }

  const texture = textureFromPixels(
    canvas,
    Math.max(1, lengthM / 1.6),
    Math.max(1, widthM / 1.6),
    key,
    finish === 'tiles' || finish === 'oak-panels' || finish === 'parquet'
  );
  if (finish === 'oak-panels' || finish === 'parquet') {
    texture.anisotropy = 4;
    texture.userData.woodFloor = true;
  }
  return texture;
}

/** Fine furniture grain, distinct from the wide floor-plank pattern. */
export function createFurnitureWoodTexture(color: string): THREE.DataTexture {
  const key = cacheKey(['furniture-wood', color]);
  const cached = textureCache.get(key);
  if (cached) return cached;
  const canvas = new PixelCanvas(256, 256);
  canvas.fill(color);
  const grain = rgbCss(shadeRgb(color, -36));
  const light = rgbCss(shadeRgb(color, 22));
  for (let i = 0; i < 64; i++) {
    const y = 2 + i * 4;
    canvas.strokeCubic(0, y, 64, y + (i % 2 === 0 ? 1.3 : -1.1), 150, y + ((i % 3) - 1) * 0.7, 256, y + 0.4, i % 3 === 0 ? light : grain, 1.4);
  }
  for (let i = 0; i < 140; i++) {
    canvas.fillRect((i * 37) % 256, (i * 53) % 256, 1, 2, shadeRgb(color, (i % 5) - 2));
  }
  // Low repeat keeps the grain fine on a table top; floor planks stay on the larger floor texture.
  const texture = textureFromPixels(canvas, 1.8, 1.3, key, false);
  texture.userData.furnitureWood = true;
  return texture;
}

export function createWallTexture(finish: WallFinish, color: string, visual?: FinishVisual): THREE.DataTexture {
  const surfaceWM = visual?.surfaceWM && visual.surfaceWM > 0 ? visual.surfaceWM : 2.4;
  const surfaceHM = visual?.surfaceHM && visual.surfaceHM > 0 ? visual.surfaceHM : 2.6;
  const measured = Boolean(
    (finish === 'wallpaper' && visual?.roll) ||
      (visual && visual.tileWM > 0 && visual.tileHM > 0 &&
        (finish === 'tiles' || finish === 'panels' || finish === 'architectural-concrete'))
  );
  // Generic wall patterns are 256 px square repeats, independent of wall size.
  // 1024 px keeps a 2.5 mm joint near one pixel on a normal wall, so the grid stays thin.
  const canvasW = measured ? 1024 : 256;
  // Narrow returns in a niche can be only a few centimetres wide.
  const canvasH = measured ? Math.min(1536,Math.max(128, Math.round(canvasW * (surfaceHM / surfaceWM)))) : 256;
  const key = cacheKey(['wall', finish, color, surfaceWM, surfaceHM, visual?.tileWM, visual?.tileHM, visual?.look, visual?.surface, visual?.namePl, visual?.offset, visual?.tileBandM, gridKey(visual), visual?.roll?.repeatCm,visual?.roll?.shiftCm,visual?.roll?.widthM,visual?.roll?visual.searchKeywords:'',canvasW,canvasH]);
  const cached = textureCache.get(key);
  if (cached) return cached;

  const canvas = new PixelCanvas(canvasW, canvasH);
  canvas.fill(color);

  if(finish==='wallpaper' && visual?.roll) {
    const {widthM,repeatCm,shiftCm}=visual.roll;
    const stepX=Math.max(8,canvasW*widthM/surfaceWM);
    const stepY=Math.max(10,canvasH*(repeatCm/100||widthM)/surfaceHM);
    const ink=rgbCss(shadeRgb(color,isDark(color)?58:-46));
    const accent=rgbCss(shadeRgb(color,isDark(color)?25:-20));
    const rad=Math.max(1,Math.min(16,Math.min(stepX,stepY)*.11));
    const floral=/kwiat|natura/.test(visual.searchKeywords??'');
    for(let i=0;i*stepX<canvasW;i++){
      const start=repeatCm?((i*shiftCm)%repeatCm)/repeatCm:0;
      const center=(i+.5)*stepX;
      canvas.strokeLine(i*stepX,0,i*stepX,canvasH,accent,1,55);
      for(let y=(start-.5)*stepY;y<canvasH+rad*3;y+=stepY){
        if(floral){
          for(let petal=0;petal<6;petal++){
            const angle=petal*Math.PI/3;
            canvas.fillCircle(center+Math.cos(angle)*rad*1.35,y+Math.sin(angle)*rad*1.35,rad,petal%2?ink:accent);
          }
          canvas.fillCircle(center,y,rad*.86,rgbCss(shadeRgb(color,12)));
        }else{
          canvas.fillRotatedRect(center,y,rad*2,rad*2,Math.PI/4,accent);
          canvas.fillCircle(center,y,rad*.5,ink);
        }
      }
    }
    return textureFromPixels(canvas,1,1,key);
  }
  if (visual && visual.tileWM > 0 && visual.tileHM > 0 && (finish === 'tiles' || finish === 'panels' || finish === 'architectural-concrete')) {
    drawSurfaceTiles(canvas, canvasW, canvasH, color, visual, surfaceWM, surfaceHM);
    return textureFromPixels(canvas, 1, 1, key, true);
  }

  if (finish === 'tiles') {
    const tile = 32;
    canvas.fill(rgbCss(shadeRgb(color, -28)));
    for (let y = 0; y < 256; y += tile) {
      for (let x = 0; x < 256; x += tile) {
        canvas.fillRect(x + 1, y + 1, tile - 2, tile - 2, shadeRgb(color, tileTone(x / tile, y / tile, color)));
      }
    }
    return textureFromPixels(canvas, 2, 2, key, true);
  } else if (finish === 'panels' || finish === 'slats') {
    const step = finish === 'slats' ? 14 : 28;
    for (let x = 0; x < 256; x += step) {
      canvas.fillRect(x, 0, step - 2, 256, shadeRgb(color, x % (step * 2) === 0 ? 10 : -8));
    }
  } else if (finish === 'brick') {
    const bw = 42;
    const bh = 18;
    for (let y = 0; y < 256; y += bh) {
      const shift = (y / bh) % 2 === 0 ? 0 : bw / 2;
      for (let x = -bw; x < 256; x += bw) {
        canvas.fillRect(x + shift + 1, y + 1, bw - 3, bh - 3, shadeRgb(color, ((x + y) % 3) * 4 - 6));
      }
    }
  } else if (finish === 'architectural-concrete') {
    for (let i = 0; i < 700; i++) {
      canvas.fillRect((i * 29) % 256, (i * 47) % 256, 3, 2, shadeRgb(color, (i % 9) - 4));
    }
  } else if (finish === 'wallpaper') {
    const dot = rgbCss(shadeRgb(color, -10));
    for (let y = 8; y < 256; y += 24) {
      for (let x = 8; x < 256; x += 24) canvas.fillCircle(x, y, 3, dot);
    }
  } else if (finish === 'paint') {
    // Fine roller noise only. Stronger contrast reads as dirt rather than paint.
    for (let i = 0; i < 2200; i++) {
      canvas.fillRect((i * 37) % canvasW, (i * 53) % canvasH, 1, 1, shadeRgb(color, (i % 7) - 3));
    }
    for (let i = 0; i < 260; i++) {
      canvas.fillRect((i * 19) % canvasW, (i * 29) % canvasH, 2, 1, shadeRgb(color, (i % 5) - 2));
    }
    const paint = resolveFinishRender(visual, color);
    if (paint.surface === 'satyna' || paint.surface === 'polysk') {
      canvas.fillRect(0, 0, canvasW, Math.max(8, Math.round(canvasH * 0.18)), 'rgba(255,255,255,0.10)', 18);
    }
  } else {
    for (let i = 0; i < 400; i++) {
      canvas.fillRect((i * 37) % 256, (i * 53) % 256, 2, 2, shadeRgb(color, (i % 5) - 2));
    }
  }

  return textureFromPixels(canvas, 2, 2, key);
}

function gridKey(visual?: FinishVisual) {
  const g=visual?.grid;
  return g ? [g.centered,g.jointMm,g.grout].join(':') : '';
}

// Schematic tesserae within the sheet. No quantities are derived from this pattern.
function drawMosaic(
  canvas: PixelCanvas, left: number, top: number, bottom: number, w: number, h: number,
  color: string, visual: FinishVisual, seed: number, bandTop: number
) {
  const count = (px:number,m:number)=>Math.max(1,Math.min(16,Math.floor(px/5),Math.round(m/.05)));
  const cols=count(w,visual.tileWM), rows=count(h,visual.tileHM);
  const sx=w/cols, sy=h/rows;
  for(let r=0;r<rows;r++) {
    const y = Math.max(Math.round(bandTop),Math.round(top+r*sy));
    const end = Math.min(Math.round(bottom),Math.round(top+(r+1)*sy)-1);
    if(end<=y)continue;
    for(let c=0;c<cols;c++){
      const x=Math.round(left+c*sx);
      const right=Math.round(left+(c+1)*sx)-1;
      const tone=Math.round(9*Math.sin((seed+r*27+c*13)*12.41));
      canvas.fillRect(x,y,Math.max(0,right-x),end-y,shadeRgb(color,tone));
    }
  }
}

function drawSurfaceTiles(
  canvas: PixelCanvas,
  canvasW: number,
  canvasH: number,
  color: string,
  visual: FinishVisual,
  surfaceWM: number,
  surfaceHM: number
): void {
  const pxW = Math.max(4, (visual.tileWM / surfaceWM) * canvasW);
  const pxH = Math.max(4, (visual.tileHM / surfaceHM) * canvasH);
  const render = resolveFinishRender({ ...visual, color }, color);
  const dark = isDark(color);
  const wood = render.look==='drewno';
  const grid=visual.grid;
  const requested = (grid?.jointMm??0)/1000;
  // Default joints stay at real scale: 2.5 mm on dark tile, 2 mm otherwise.
  const gap = wood ? 0 : requested > 0 ? requested : dark ? 0.0025 : 0;
  // Light tiles keep the previous hairline. Dark tiles use a 2.5 mm joint so the grid stays readable without turning white.
  const groutPx = gap ? 0 : wood ? 1.8 : Math.max(2, Math.round(Math.min(canvasW, canvasH) / 220));
  const bandPx = visual.tileBandM != null ? Math.min(canvasH, (visual.tileBandM / surfaceHM) * canvasH) : canvasH;
  // A 2.5 mm joint can fall under one texel on a long wall. Keep at least two pixels so mipmaps do not erase it.
  const gapX = gap ? Math.max(gap * canvasW / surfaceWM, dark ? 2 : 1) : 0;
  const gapY = gap ? Math.max(gap * canvasH / surfaceHM, dark ? 2 : 1) : 0;
  const originX = gridOrigin(canvasW,pxW,gapX,!!grid?.centered);
  const originShiftY = ((visual.originYM ?? 0) / Math.max(surfaceHM, 0.1)) * canvasH;
  const originY = canvasH - bandPx + gridOrigin(bandPx,pxH,gapY,!!grid?.centered) - originShiftY;
  // Planks stagger their ends along the long side. A sideways row shift leaves every end on the same line.
  const woodAlongY = wood && pxH >= pxW;
  canvas.fill(color);
  canvas.fillRect(0,canvasH-bandPx,canvasW,bandPx,render.look==='mozaika' ? GROUT[grid?.grout ?? 'grey'].color : grid && gap ? GROUT[grid.grout].color : render.grout);
  let row = 0;
  const rowStep = pxH + gapY;
  const colStep = pxW + gapX;
  const rowStart = woodAlongY ? originY - rowStep : originY;
  for (let y = rowStart; y < canvasH; y += rowStep) {
    const shift = woodAlongY ? 0 : -rowOffset(row,visual.offset)*colStep;
    let col = 0;
    for (let x = originX; x + shift < canvasW; x += colStep) {
      const plankY = woodAlongY ? y - rowOffset(col, visual.offset) * pxH : y;
      if (plankY + pxH < canvasH - bandPx || plankY > canvasH) {
        col++;
        continue;
      }
      if (render.look === 'mozaika') {
        drawMosaic(canvas,x+shift,y,y+pxH,pxW,pxH,color,visual,col*37+row*83,canvasH-bandPx);
        col++;
        continue;
      }
      const tone = wood
        ? Math.round((smoothTileNoise(col, row) * 2 - 1) * (render.wood === 'walnut' ? 16 : 12))
        : tileTone(col, row, color);
      const top = Math.max(plankY, canvasH - bandPx);
      // Round both edges to the same grid and keep thin joints visible even
      // when the texture has fewer pixels than the surface has millimetres.
      const left = gap ? Math.round(x+shift) : Math.round(x + shift) + groutPx;
      const startY = gap ? Math.round(top) : Math.round(top) + groutPx;
      const endX = gap ? Math.round(x+shift+pxW+gapX)-Math.max(1,Math.round(gapX)) : Math.round(x + shift + pxW) - groutPx;
      const endY = gap ? Math.round(plankY+pxH+gapY)-Math.max(1,Math.round(gapY)) : Math.round(Math.min(plankY+pxH, canvasH)) - groutPx;
      if (render.look === 'marmur' || render.look === 'beton' || render.look === 'kamien') {
        paintFace(
          canvas,
          left,
          startY,
          endX,
          endY,
          canvasW,
          canvasH,
          surfaceWM,
          surfaceHM,
          color,
          tone,
          render.look,
          visual.namePl ?? visual.searchKeywords ?? ''
        );
      } else {
        canvas.fillRect(
          left, startY, Math.max(0,endX-left), Math.max(0,endY-startY),
          shadeRgb(color, tone)
        );
      }
      if (wood) {
        const horizontal=pxW>=pxH;
        const short=Math.min(pxW,pxH);
        // Wider spacing and weaker contrast so a 2× still does not turn the grain into corduroy.
        const density = render.wood === 'walnut' ? 7.4 : render.wood === 'ash' ? 8.2 : render.wood === 'pine' ? 8.6 : 7.6;
        const contrast = render.wood === 'walnut' ? 14 : render.wood === 'ash' ? 11 : render.wood === 'pine' ? 10 : 12;
        const count=Math.max(3, Math.min(8, Math.floor(short / density)));
        if(x+shift<canvasW && x+shift+pxW>0 && plankY<canvasH && plankY+pxH>0 && Math.max(pxW,pxH)<canvasW*3){
          for(let k=1;k<=count;k++){
            const phase=k*13+row*27+col*41;
            const u=short*(k+.23*Math.sin(phase))/(count+1);
            const bend=Math.sin(phase*1.7)*Math.min(3,short*.05);
            const grain=rgbCss(shadeRgb(color,tone+(k%2===0?contrast:-contrast)));
            if(horizontal) canvas.strokeQuad(x+shift+1,plankY+u,x+shift+pxW*.45,plankY+u+bend,x+shift+pxW-1,plankY+u-bend*.42,grain,1.15);
            else canvas.strokeQuad(x+shift+u,plankY+1,x+shift+u+bend,plankY+pxH*.45,x+shift+u-bend*.42,plankY+pxH-1,grain,1.15);
          }
        }
        // Seams stay darker and thicker than the grain so a 2× still still shows separate boards.
        const seam = shadeRgb(color, tone - 54);
        const seamPx = Math.max(3, Math.round(Math.min(canvasW, canvasH) / 280));
        canvas.fillRect(left, startY, Math.max(0, endX - left), seamPx, seam);
        canvas.fillRect(left, Math.max(startY, endY - seamPx), Math.max(0, endX - left), seamPx, seam);
        canvas.fillRect(left, startY, seamPx, Math.max(0, endY - startY), seam);
        canvas.fillRect(Math.max(left, endX - seamPx), startY, seamPx, Math.max(0, endY - startY), seam);
      }
      col += 1;
    }
    row += 1;
  }
  if (render.surface === 'polysk' && !dark) canvas.fillRect(0, 0, canvasW, canvasH, 'rgba(255,255,255,0.06)', 16);
  else if (render.glazed && render.surface === 'satyna' && !dark) canvas.fillRect(0, 0, canvasW, canvasH, 'rgba(255,255,255,0.04)', 10);
}

function rgbCss(rgb: { r: number; g: number; b: number }): string {
  return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
}

export function floorRoughness(finish: FloorFinish, surface?: string, product?: FinishVisual): number {
  if (product) return resolveFinishRender({ ...product, surface: product.surface || surface }).roughness;
  if (surface === 'polysk') return 0.1;
  if (surface === 'satyna') return 0.26;
  if (surface === 'struktura') return 0.7;
  if (surface === 'mat') return 0.62;
  if (finish === 'tiles') return 0.42;
  if (finish === 'concrete') return 0.92;
  if (finish === 'carpet') return 0.98;
  if (finish === 'oak-panels' || finish === 'parquet') return 0.52;
  return 0.58;
}

export function textureCacheSize(): number {
  return textureCache.size;
}
