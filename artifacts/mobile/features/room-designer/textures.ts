import * as THREE from 'three';
import type { FloorFinish, WallFinish } from '@/types/room-designer';

function canDraw(): boolean {
  return typeof document !== 'undefined' && typeof document.createElement === 'function';
}

function canvas(size: number): HTMLCanvasElement | null {
  return canvasSize(size, size);
}

function canvasSize(width: number, height: number): HTMLCanvasElement | null {
  if (!canDraw()) return null;
  const el = document.createElement('canvas');
  el.width = width;
  el.height = height;
  return el;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const value = hex.replace('#', '');
  const n = parseInt(value.length === 3 ? value.split('').map((c) => c + c).join('') : value, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function shade(hex: string, delta: number): string {
  const { r, g, b } = hexToRgb(hex);
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v + delta)));
  return `rgb(${clamp(r)}, ${clamp(g)}, ${clamp(b)})`;
}

function textureFromCanvas(el: HTMLCanvasElement, repeatX: number, repeatY: number): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(el);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

export interface FinishVisual {
  readonly tileWM: number;
  readonly tileHM: number;
  readonly look: string;
  readonly surface: string;
  readonly offset?: 'brak' | '1/2' | '1/3';
  readonly tileBandM?: number;
  readonly surfaceWM?: number;
  readonly surfaceHM?: number;
}

export function createFloorTexture(
  finish: FloorFinish,
  color: string,
  lengthM: number,
  widthM: number,
  visual?: FinishVisual
): THREE.CanvasTexture | null {
  const tiled = Boolean(visual && visual.tileWM > 0 && visual.tileHM > 0 && (finish === 'tiles' || visual.look === 'drewno'));
  const canvasW = 1024;
  const canvasH = tiled ? Math.max(256, Math.round(1024 * (widthM / Math.max(lengthM, 0.1)))) : 512;
  const el = canvasSize(canvasW, canvasH);
  if (!el) return null;
  const ctx = el.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = color;
  ctx.fillRect(0, 0, canvasW, canvasH);

  if (tiled && visual) {
    drawSurfaceTiles(ctx, canvasW, canvasH, color, visual, lengthM, widthM);
    return textureFromCanvas(el, 1, 1);
  }

  if (finish === 'oak-panels') {
    const plankH = 64;
    for (let y = 0; y < 512; y += plankH) {
      ctx.fillStyle = shade(color, (y / plankH) % 2 === 0 ? 10 : -8);
      ctx.fillRect(0, y, 512, plankH - 2);
      ctx.strokeStyle = shade(color, -28);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, y + plankH - 1);
      ctx.lineTo(512, y + plankH - 1);
      ctx.stroke();
      for (let x = (y / plankH) % 2 === 0 ? 0 : 80; x < 512; x += 160) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + plankH);
        ctx.stroke();
      }
      ctx.strokeStyle = shade(color, 18);
      ctx.lineWidth = 1;
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.moveTo(0, y + 8 + i * 7);
        ctx.bezierCurveTo(120, y + 10 + i * 7, 280, y + 4 + i * 7, 512, y + 9 + i * 7);
        ctx.stroke();
      }
    }
  } else if (finish === 'parquet') {
    ctx.fillStyle = shade(color, -6);
    ctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 64) {
      for (let x = 0; x < 512; x += 64) {
        const flip = ((x + y) / 64) % 2 === 0;
        ctx.fillStyle = shade(color, flip ? 12 : -10);
        ctx.save();
        ctx.translate(x + 32, y + 32);
        ctx.rotate(flip ? Math.PI / 4 : -Math.PI / 4);
        ctx.fillRect(-28, -10, 56, 20);
        ctx.restore();
      }
    }
  } else if (finish === 'tiles') {
    const tile = 64;
    for (let y = 0; y < 512; y += tile) {
      for (let x = 0; x < 512; x += tile) {
        ctx.fillStyle = shade(color, ((x + y) / tile) % 2 === 0 ? 8 : -4);
        ctx.fillRect(x + 3, y + 3, tile - 6, tile - 6);
      }
    }
    ctx.strokeStyle = shade(color, -36);
    ctx.lineWidth = 3;
    for (let i = 0; i <= 512; i += tile) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }
  } else if (finish === 'concrete') {
    for (let i = 0; i < 1800; i++) {
      const x = (i * 47) % 512;
      const y = (i * 91) % 512;
      ctx.fillStyle = shade(color, (i % 7) - 3);
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.strokeStyle = shade(color, -12);
    ctx.globalAlpha = 0.25;
    for (let i = 0; i < 18; i++) {
      ctx.beginPath();
      ctx.moveTo(0, i * 28);
      ctx.quadraticCurveTo(180, i * 28 + 10, 512, i * 28 - 6);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else {
    for (let y = 0; y < 512; y += 4) {
      for (let x = 0; x < 512; x += 4) {
        ctx.fillStyle = shade(color, ((x + y) % 8 === 0 ? 10 : -6));
        ctx.fillRect(x, y, 3, 3);
      }
    }
  }

  return textureFromCanvas(el, Math.max(1, lengthM / 1.6), Math.max(1, widthM / 1.6));
}

export function createWallTexture(finish: WallFinish, color: string, visual?: FinishVisual): THREE.CanvasTexture | null {
  const surfaceWM = visual?.surfaceWM && visual.surfaceWM > 0 ? visual.surfaceWM : 2.4;
  const surfaceHM = visual?.surfaceHM && visual.surfaceHM > 0 ? visual.surfaceHM : 2.6;
  const canvasW = 512;
  const canvasH = Math.max(128, Math.round(512 * (surfaceHM / surfaceWM)));
  const el = canvasSize(canvasW, canvasH);
  if (!el) return null;
  const ctx = el.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, canvasW, canvasH);

  if (visual && visual.tileWM > 0 && visual.tileHM > 0 && (finish === 'tiles' || finish === 'architectural-concrete')) {
    drawSurfaceTiles(ctx, canvasW, canvasH, color, visual, surfaceWM, surfaceHM);
    return textureFromCanvas(el, 1, 1);
  }

  if (finish === 'tiles') {
    for (let y = 0; y < 256; y += 32) {
      for (let x = 0; x < 256; x += 32) {
        ctx.fillStyle = shade(color, 6);
        ctx.fillRect(x + 2, y + 2, 28, 28);
      }
    }
  } else if (finish === 'panels' || finish === 'slats') {
    const step = finish === 'slats' ? 14 : 28;
    for (let x = 0; x < 256; x += step) {
      ctx.fillStyle = shade(color, x % (step * 2) === 0 ? 10 : -8);
      ctx.fillRect(x, 0, step - 2, 256);
    }
  } else if (finish === 'brick') {
    const bw = 42;
    const bh = 18;
    for (let y = 0; y < 256; y += bh) {
      const shift = (y / bh) % 2 === 0 ? 0 : bw / 2;
      for (let x = -bw; x < 256; x += bw) {
        ctx.fillStyle = shade(color, ((x + y) % 3) * 4 - 6);
        ctx.fillRect(x + shift + 1, y + 1, bw - 3, bh - 3);
      }
    }
  } else if (finish === 'architectural-concrete') {
    for (let i = 0; i < 700; i++) {
      ctx.fillStyle = shade(color, (i % 9) - 4);
      ctx.fillRect((i * 29) % 256, (i * 47) % 256, 3, 2);
    }
  } else if (finish === 'wallpaper') {
    ctx.fillStyle = shade(color, -10);
    for (let y = 8; y < 256; y += 24) {
      for (let x = 8; x < 256; x += 24) {
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    for (let i = 0; i < 400; i++) {
      ctx.fillStyle = shade(color, (i % 5) - 2);
      ctx.fillRect((i * 37) % 256, (i * 53) % 256, 2, 2);
    }
  }

  return textureFromCanvas(el, 2, 2);
}

function drawSurfaceTiles(
  ctx: CanvasRenderingContext2D,
  canvasW: number,
  canvasH: number,
  color: string,
  visual: FinishVisual,
  surfaceWM: number,
  surfaceHM: number
): void {
  const pxW = Math.max(4, (visual.tileWM / surfaceWM) * canvasW);
  const pxH = Math.max(4, (visual.tileHM / surfaceHM) * canvasH);
  const dark = isDark(color);
  const groutPx = Math.max(2, Math.round(Math.min(canvasW, canvasH) / 140));
  const bandPx = visual.tileBandM != null ? Math.min(canvasH, (visual.tileBandM / surfaceHM) * canvasH) : canvasH;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, canvasW, canvasH);
  ctx.fillStyle = dark ? '#C5CED6' : shade(color, -28);
  ctx.fillRect(0, canvasH - bandPx, canvasW, bandPx);
  const shiftFrac = visual.offset === '1/2' ? 0.5 : visual.offset === '1/3' ? 1 / 3 : visual.look === 'cegielka' ? 0.5 : 0;
  let row = 0;
  for (let y = canvasH - bandPx; y < canvasH + pxH; y += pxH) {
    const shift = (row * shiftFrac * pxW) % Math.max(pxW, 1);
    let col = 0;
    for (let x = -pxW; x < canvasW + pxW; x += pxW) {
      const tone = visual.look === 'mozaika'
        ? ((col + row) % 2 === 0 ? 36 : -22)
        : visual.look === 'marmur'
          ? ((col + row) % 3) * 10 - 8
          : ((col + row) % 2 === 0 ? (dark ? 8 : 6) : (dark ? -6 : -5));
      ctx.fillStyle = shade(color, tone);
      const top = Math.max(y, canvasH - bandPx);
      ctx.fillRect(x + shift + groutPx, top + groutPx, Math.max(2, pxW - groutPx * 2), Math.max(2, Math.min(pxH, canvasH - top) - groutPx * 2));
      if (visual.look === 'marmur' || visual.look === 'drewno') {
        ctx.strokeStyle = dark ? 'rgba(226,232,240,0.45)' : shade(color, visual.look === 'drewno' ? -22 : 18);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x + shift + 4, y + pxH * 0.35);
        ctx.quadraticCurveTo(x + shift + pxW * 0.5, y + pxH * 0.2, x + shift + pxW - 4, y + pxH * 0.55);
        ctx.stroke();
      }
      col += 1;
    }
    row += 1;
  }
  if (visual.surface === 'polysk') {
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(0, 0, canvasW, canvasH);
  }
}

function isDark(hex: string): boolean {
  const { r, g, b } = hexToRgb(hex);
  return (r * 299 + g * 587 + b * 114) / 1000 < 90;
}

export function floorRoughness(finish: FloorFinish, surface?: string): number {
  if (surface === 'polysk') return 0.12;
  if (surface === 'struktura') return 0.55;
  if (finish === 'tiles') return 0.28;
  if (finish === 'concrete') return 0.92;
  if (finish === 'carpet') return 0.98;
  return 0.58;
}
