import * as THREE from 'three';
import { itemAabb } from './geometry';
import { itemBaseYM, isCeilingKind } from './placement';
import { openingStart, roomShapeOf, wallSegments } from './room-shape';
import { TOP_PLAN_CUT_M } from './camera';
import type { CameraPresetId, RoomDesign, WallId } from '@/types/room-designer';

const WALL_T = 0.1;
const CUT_FILL = '#334155';
const DIM = '#1E293B';
const INNER = WALL_T / 2;

const labelCache = new Map<string, THREE.Texture>();

/** Polish plan label: 4,20 m. */
export function formatPlanMetres(value: number): string {
  return `${value.toFixed(2).replace('.', ',')} m`;
}

function deviceRatio(): number {
  if (typeof window === 'undefined') return 2;
  return Math.min(3, Math.max(2, window.devicePixelRatio || 1));
}

function drawLabelCanvas(text: string, ratio: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const fontPx = Math.round(42 * ratio);
  ctx.font = `600 ${fontPx}px Inter_600SemiBold, Inter, sans-serif`;
  const width = Math.ceil(ctx.measureText(text).width + 16 * ratio);
  const height = Math.ceil(fontPx + 16 * ratio);
  canvas.width = width;
  canvas.height = height;
  ctx.font = `600 ${fontPx}px Inter_600SemiBold, Inter, sans-serif`;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, width / 2, height / 2 + ratio);
  return canvas;
}

/** Distance field so the Inter label stays sharp when the plan is scaled. */
function sdfTexture(canvas: HTMLCanvasElement): THREE.DataTexture {
  const w = canvas.width;
  const h = canvas.height;
  const src = canvas.getContext('2d')!.getImageData(0, 0, w, h).data;
  const inside = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) inside[i] = src[i * 4 + 3] > 128 ? 1 : 0;
  const radius = 8;
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let best = radius;
      const self = inside[y * w + x];
      for (let oy = -radius; oy <= radius; oy++) {
        const yy = y + oy;
        if (yy < 0 || yy >= h) continue;
        for (let ox = -radius; ox <= radius; ox++) {
          const xx = x + ox;
          if (xx < 0 || xx >= w) continue;
          if (inside[yy * w + xx] === self) continue;
          const dist = Math.hypot(ox, oy);
          if (dist < best) best = dist;
        }
      }
      const signed = self ? best : -best;
      const alpha = Math.round(Math.max(0, Math.min(255, 128 + (signed / radius) * 127)));
      const i = (y * w + x) * 4;
      data[i] = 30;
      data[i + 1] = 41;
      data[i + 2] = 59;
      data[i + 3] = alpha;
    }
  }
  const texture = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
  texture.needsUpdate = true;
  texture.flipY = true;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.userData.shared = true;
  texture.userData.aspect = w / h;
  return texture;
}

function labelTexture(text: string): THREE.Texture {
  const ratio = deviceRatio();
  const key = `${text}|${ratio}`;
  const cached = labelCache.get(key);
  if (cached) return cached;
  const canvas = drawLabelCanvas(text, ratio);
  const texture = canvas
    ? sdfTexture(canvas)
    : new THREE.DataTexture(new Uint8Array([30, 41, 59, 255]), 1, 1, THREE.RGBAFormat);
  texture.userData.shared = true;
  if (!canvas) {
    texture.needsUpdate = true;
    texture.userData.aspect = 3.2;
  }
  labelCache.set(key, texture);
  return texture;
}

function labelSprite(text: string, x: number, z: number): THREE.Sprite {
  const texture = labelTexture(text);
  const height = 0.2;
  const width = height * (Number(texture.userData.aspect) || 3.2);
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthTest: false,
      alphaTest: 0.42,
    })
  );
  sprite.scale.set(width, height, 1);
  sprite.position.set(x, 0.08, z);
  sprite.renderOrder = 6;
  sprite.name = 'top-plan-dimension';
  sprite.userData.label = text;
  return sprite;
}

function stroke(
  ax: number,
  az: number,
  bx: number,
  bz: number,
  color: string,
  width: number,
  name: string
): THREE.Mesh {
  const dx = bx - ax;
  const dz = bz - az;
  const length = Math.max(0.01, Math.hypot(dx, dz));
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(length, 0.008, width),
    new THREE.MeshBasicMaterial({ color, depthTest: false })
  );
  mesh.position.set((ax + bx) / 2, 0.07, (az + bz) / 2);
  mesh.rotation.y = -Math.atan2(dz, dx);
  mesh.name = name;
  mesh.renderOrder = 5;
  return mesh;
}

function wallCut(x: number, z: number, length: number, alongX: boolean): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(alongX ? length : WALL_T, 0.04, alongX ? WALL_T : length),
    new THREE.MeshBasicMaterial({ color: CUT_FILL })
  );
  mesh.position.set(x, TOP_PLAN_CUT_M - 0.02, z);
  mesh.name = 'top-plan-wall-cut';
  mesh.renderOrder = 2;
  return mesh;
}

function dashedRect(width: number, depth: number, x: number, z: number): THREE.LineSegments {
  const hw = width / 2;
  const hd = depth / 2;
  const points = [
    new THREE.Vector3(-hw, 0, -hd),
    new THREE.Vector3(hw, 0, -hd),
    new THREE.Vector3(hw, 0, -hd),
    new THREE.Vector3(hw, 0, hd),
    new THREE.Vector3(hw, 0, hd),
    new THREE.Vector3(-hw, 0, hd),
    new THREE.Vector3(-hw, 0, hd),
    new THREE.Vector3(-hw, 0, -hd),
  ];
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const line = new THREE.LineSegments(
    geometry,
    new THREE.LineDashedMaterial({ color: '#475569', dashSize: 0.08, gapSize: 0.05, depthTest: false })
  );
  line.computeLineDistances();
  line.position.set(x, 0.08, z);
  line.name = 'top-plan-upper';
  line.renderOrder = 4;
  return line;
}

function lightSymbol(x: number, z: number): THREE.Group {
  const group = new THREE.Group();
  group.name = 'top-plan-light';
  group.position.set(x, 0.07, z);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.07, 0.09, 20),
    new THREE.MeshBasicMaterial({ color: '#B45309', side: THREE.DoubleSide, depthTest: false })
  );
  ring.rotation.x = -Math.PI / 2;
  group.add(ring);
  const bar = (sx: number, sz: number) => {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(sx, 0.008, sz),
      new THREE.MeshBasicMaterial({ color: '#B45309', depthTest: false })
    );
    group.add(mesh);
  };
  bar(0.16, 0.012);
  bar(0.012, 0.16);
  return group;
}

function installSymbol(kind: 'outlet' | 'light-switch' | 'wall-light-point', x: number, z: number): THREE.Group {
  const group = new THREE.Group();
  group.name = kind === 'outlet' ? 'top-plan-outlet' : kind === 'light-switch' ? 'top-plan-switch' : 'top-plan-light';
  group.position.set(x, 0.07, z);
  const color = kind === 'outlet' ? '#0F172A' : '#B45309';
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.035, 0.048, 16),
    new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, depthTest: false })
  );
  ring.rotation.x = -Math.PI / 2;
  group.add(ring);
  if (kind === 'outlet') {
    for (const dx of [-0.012, 0.012]) {
      const pin = new THREE.Mesh(
        new THREE.CircleGeometry(0.006, 8),
        new THREE.MeshBasicMaterial({ color, depthTest: false })
      );
      pin.rotation.x = -Math.PI / 2;
      pin.position.set(dx, 0.001, 0);
      group.add(pin);
    }
  } else if (kind === 'light-switch') {
    group.add(stroke(-0.01, 0.012, 0.016, -0.014, color, 0.01, 'top-plan-switch-lever'));
  } else {
    group.add(stroke(-0.05, 0, 0.05, 0, color, 0.01, 'top-plan-light-bar'));
    group.add(stroke(0, -0.05, 0, 0.05, color, 0.01, 'top-plan-light-bar'));
  }
  return group;
}

function openingGaps(design: RoomDesign, wall: WallId, start: number, end: number): Array<[number, number]> {
  const gaps = design.openings
    .filter((opening) => opening.wall === wall)
    .map((opening) => {
      const origin = openingStart(design, opening);
      const from = opening.wall === 'north' || opening.wall === 'south' ? origin.x : origin.y;
      return [from, from + opening.widthM] as [number, number];
    })
    .filter(([from, to]) => to > start && from < end)
    .sort((a, b) => a[0] - b[0]);
  const spans: Array<[number, number]> = [];
  let cursor = start;
  for (const [from, to] of gaps) {
    const gapFrom = Math.max(start, from);
    const gapTo = Math.min(end, to);
    if (gapFrom - cursor > 0.02) spans.push([cursor, gapFrom]);
    cursor = Math.max(cursor, gapTo);
  }
  if (end - cursor > 0.02) spans.push([cursor, end]);
  return spans;
}

function addWindowSymbol(drawing: THREE.Group, design: RoomDesign, wall: WallId, from: number, to: number): void {
  const alongX = wall === 'north' || wall === 'south';
  const fixed = wall === 'north' ? 0 : wall === 'south' ? design.widthM : wall === 'west' ? 0 : design.lengthM;
  for (const shift of [-0.032, 0, 0.032]) {
    if (alongX) drawing.add(stroke(from, fixed + shift, to, fixed + shift, '#0F172A', 0.012, 'top-plan-window'));
    else drawing.add(stroke(fixed + shift, from, fixed + shift, to, '#0F172A', 0.012, 'top-plan-window'));
  }
}

function addDimension(
  drawing: THREE.Group,
  text: string,
  ax: number,
  az: number,
  bx: number,
  bz: number,
  labelX: number,
  labelZ: number
): void {
  drawing.add(stroke(ax, az, bx, bz, DIM, 0.012, 'top-plan-dim-line'));
  const horizontal = Math.abs(bx - ax) >= Math.abs(bz - az);
  const tick = 0.07;
  if (horizontal) {
    drawing.add(stroke(ax, az - tick, ax, az + tick, DIM, 0.012, 'top-plan-dim-tick'));
    drawing.add(stroke(bx, bz - tick, bx, bz + tick, DIM, 0.012, 'top-plan-dim-tick'));
  } else {
    drawing.add(stroke(ax - tick, az, ax + tick, az, DIM, 0.012, 'top-plan-dim-tick'));
    drawing.add(stroke(bx - tick, bz, bx + tick, bz, DIM, 0.012, 'top-plan-dim-tick'));
  }
  drawing.add(labelSprite(text, labelX, labelZ));
}

function roomClipPlanes(design: RoomDesign): THREE.Plane[] {
  return [
    new THREE.Plane(new THREE.Vector3(1, 0, 0), -INNER),
    new THREE.Plane(new THREE.Vector3(-1, 0, 0), design.lengthM - INNER),
    new THREE.Plane(new THREE.Vector3(0, 0, 1), -INNER),
    new THREE.Plane(new THREE.Vector3(0, 0, -1), design.widthM - INNER),
  ];
}

function setItemClip(node: THREE.Object3D, planes: THREE.Plane[] | null): void {
  node.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.material) return;
    if (Array.isArray(mesh.material)) return;
    const material = mesh.material;
    if (planes) {
      if (!mesh.userData.planBase) mesh.userData.planBase = material;
      const base = mesh.userData.planBase as THREE.Material;
      const clipped = (mesh.userData.planClip as THREE.Material | undefined) ?? base.clone();
      clipped.clippingPlanes = planes;
      clipped.clipShadows = false;
      mesh.userData.planClip = clipped;
      mesh.material = clipped;
    } else if (mesh.userData.planBase) {
      mesh.material = mesh.userData.planBase as THREE.Material;
    }
  });
}

/** Dark cut walls, dashed uppers, light symbols and room dimensions for the top plan. */
export function addTopPlanDrawing(group: THREE.Group, design: RoomDesign, cameraPreset: CameraPresetId): void {
  const drawing = new THREE.Group();
  drawing.name = 'top-plan-drawing';
  drawing.visible = cameraPreset === 'top';

  for (const segment of wallSegments(design)) {
    const alongX = segment.wall === 'north' || segment.wall === 'south';
    const start = alongX ? Math.min(segment.x1, segment.x2) : Math.min(segment.y1, segment.y2);
    const end = alongX ? Math.max(segment.x1, segment.x2) : Math.max(segment.y1, segment.y2);
    const fixed = alongX ? segment.y1 : segment.x1;
    const wallStart = start <= 0.001 ? start - WALL_T / 2 : start;
    const wallEnd = end >= (alongX ? design.lengthM : design.widthM) - 0.001 ? end + WALL_T / 2 : end;
    for (const [from, to] of openingGaps(design, segment.wall, wallStart, wallEnd)) {
      const mid = (from + to) / 2;
      drawing.add(alongX ? wallCut(mid, fixed, to - from, true) : wallCut(fixed, mid, to - from, false));
    }
  }

  for (const opening of design.openings) {
    if (opening.kind !== 'window') continue;
    const origin = openingStart(design, opening);
    const from = opening.wall === 'north' || opening.wall === 'south' ? origin.x : origin.y;
    addWindowSymbol(drawing, design, opening.wall, from, from + opening.widthM);
  }

  for (const item of design.items) {
    if (item.kind === 'wall-cabinet' || item.kind === 'range-hood') {
      const box = itemAabb(item);
      drawing.add(dashedRect(box.maxX - box.minX, box.maxY - box.minY, item.x, item.y));
    }
    if (item.kind === 'fridge') {
      const box = itemAabb(item);
      const footprint = new THREE.Mesh(
        new THREE.PlaneGeometry(box.maxX - box.minX, box.maxY - box.minY),
        new THREE.MeshBasicMaterial({ color: '#E2E8F0', depthTest: false })
      );
      footprint.rotation.x = -Math.PI / 2;
      footprint.position.set(item.x, 0.075, item.y);
      footprint.name = 'top-plan-fridge';
      footprint.renderOrder = 3;
      drawing.add(footprint);
      const outline = dashedRect(box.maxX - box.minX, box.maxY - box.minY, item.x, item.y);
      outline.name = 'top-plan-fridge-outline';
      drawing.add(outline);
    }
    if (isCeilingKind(item.kind)) drawing.add(lightSymbol(item.x, item.y));
    if (item.kind === 'outlet' || item.kind === 'light-switch' || item.kind === 'wall-light-point') {
      const x = Math.min(design.lengthM - INNER - 0.06, Math.max(INNER + 0.06, item.x));
      const z = Math.min(design.widthM - INNER - 0.06, Math.max(INNER + 0.06, item.y));
      drawing.add(installSymbol(item.kind, x, z));
    }
  }

  const dim = WALL_T / 2 + 0.24;
  const widthText = formatPlanMetres(design.widthM);
  const widthHalf = (0.2 * (Number(labelTexture(widthText).userData.aspect) || 3.2)) / 2;
  addDimension(
    drawing,
    formatPlanMetres(design.lengthM),
    0,
    design.widthM + dim,
    design.lengthM,
    design.widthM + dim,
    design.lengthM / 2,
    design.widthM + dim + 0.16
  );
  addDimension(
    drawing,
    widthText,
    design.lengthM + dim,
    0,
    design.lengthM + dim,
    design.widthM,
    design.lengthM + dim + 0.1 + widthHalf,
    design.widthM / 2
  );
  group.add(drawing);
}

export function applyTopPlanDrawing(root: THREE.Object3D, design: RoomDesign, preset: CameraPresetId): void {
  const top = preset === 'top';
  const drawing = root.getObjectByName('top-plan-drawing');
  if (drawing) drawing.visible = top;

  const planes = top && roomShapeOf(design) === 'rect' ? roomClipPlanes(design) : null;
  for (const item of design.items) {
    const node = root.getObjectByName(`item-${item.id}`);
    if (!node) continue;
    setItemClip(node, planes);
  }

  if (!top) return;
  root.traverse((obj) => {
    if (obj.name.startsWith('baseboard-') || obj.name.startsWith('crown-') || obj.name.startsWith('ao-')) obj.visible = false;
  });
  (['north', 'south', 'west', 'east'] as WallId[]).forEach((wall) => {
    const wallNode = root.getObjectByName(`wall-${wall}`);
    if (wallNode) wallNode.visible = false;
  });
  for (const segment of wallSegments(design)) {
    const node = root.getObjectByName(`wall-${segment.wall}-${segment.id}`);
    if (node) node.visible = false;
  }
  for (const opening of design.openings) {
    const node = root.getObjectByName(opening.id);
    if (node) node.visible = false;
  }
  for (const item of design.items) {
    const node = root.getObjectByName(`item-${item.id}`);
    if (!node) continue;
    if (
      isCeilingKind(item.kind) ||
      item.kind === 'wall-cabinet' ||
      item.kind === 'range-hood' ||
      item.kind === 'fridge' ||
      item.kind === 'outlet' ||
      item.kind === 'light-switch' ||
      item.kind === 'wall-light-point'
    ) {
      node.visible = false;
      continue;
    }
    if (itemBaseYM(item, design.heightM) >= TOP_PLAN_CUT_M - 0.02) node.visible = false;
  }
}

export function topPlanClipPlane(): THREE.Plane {
  return new THREE.Plane(new THREE.Vector3(0, -1, 0), TOP_PLAN_CUT_M);
}
