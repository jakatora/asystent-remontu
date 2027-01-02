import * as THREE from 'three';
import { itemAabb } from './geometry';
import { itemBaseYM, isCeilingKind, kitchenCounterVariant } from './placement';
import { openingStart, roomShapeOf, wallSegments } from './room-shape';
import { TOP_PLAN_CUT_M, topOrthoHalfExtents, topPlanContentShift } from './camera';
import type { CameraPresetId, RoomDesign, WallId } from '@/types/room-designer';

const WALL_T = 0.1;
const CUT_FILL = '#334155';
const DIM = '#1E293B';
const INNER = WALL_T / 2;
const LABEL_WORLD_H = 0.2;
/** Sprite quad is taller than the Inter glyphs because the canvas is padded. 24 px keeps the drawn text at least 12 px. */
const LABEL_MIN_PX = 24;
const STROKE_MIN_PX = 2;
const DIM_STROKE_M = 0.012;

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
  sprite.name = nameForLabel(text);
  sprite.userData.label = text;
  sprite.userData.baseHeight = height;
  sprite.userData.baseWidth = width;
  sprite.userData.baseX = x;
  sprite.userData.baseZ = z;
  return sprite;
}

function nameForLabel(text: string): string {
  return text === 'LOD' ? 'top-plan-fridge-label' : 'top-plan-dimension';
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
  mesh.userData.baseStroke = width;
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

function insetInsideWall(design: RoomDesign, x: number, z: number, radius: number): { x: number; z: number } {
  const pad = INNER + radius + 0.04;
  return {
    x: Math.min(design.lengthM - pad, Math.max(pad, x)),
    z: Math.min(design.widthM - pad, Math.max(pad, z)),
  };
}

function planFill(
  width: number,
  depth: number,
  x: number,
  z: number,
  color: string,
  name: string
): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(Math.max(width, 0.04), Math.max(depth, 0.04)),
    new THREE.MeshBasicMaterial({ color, depthTest: false })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, 0.076, z);
  mesh.name = name;
  mesh.renderOrder = 3;
  return mesh;
}

function planOutline(width: number, depth: number, x: number, z: number, name: string): THREE.Group {
  const group = new THREE.Group();
  group.name = name;
  const hw = width / 2;
  const hd = depth / 2;
  group.add(stroke(x - hw, z - hd, x + hw, z - hd, CUT_FILL, 0.018, `${name}-edge`));
  group.add(stroke(x + hw, z - hd, x + hw, z + hd, CUT_FILL, 0.018, `${name}-edge`));
  group.add(stroke(x + hw, z + hd, x - hw, z + hd, CUT_FILL, 0.018, `${name}-edge`));
  group.add(stroke(x - hw, z + hd, x - hw, z - hd, CUT_FILL, 0.018, `${name}-edge`));
  return group;
}

function addCounterPlan(drawing: THREE.Group, design: RoomDesign, item: RoomDesign['items'][number]): void {
  const box = itemAabb(item);
  const width = box.maxX - box.minX;
  const depth = box.maxY - box.minY;
  drawing.add(planFill(width, depth, item.x, item.y, '#E7E5E4', 'top-plan-counter'));
  drawing.add(planOutline(width, depth, item.x, item.y, 'top-plan-counter-outline'));
  const cook = item.kind === 'kitchen-counter' && kitchenCounterVariant(item, design.items) === 'cook';
  if (item.kind !== 'sink' && !cook) return;
  const rad = (item.rotationDeg * Math.PI) / 180;
  const local = (lx: number, lz: number) => ({
    x: item.x + lx * Math.cos(rad) + lz * Math.sin(rad),
    z: item.y - lx * Math.sin(rad) + lz * Math.cos(rad),
  });
  const sink = local(item.kind === 'sink' ? 0 : -item.widthM * 0.28, 0.02);
  drawing.add(planFill(Math.min(item.widthM * 0.26, 0.52), Math.min(item.depthM * 0.4, 0.36), sink.x, sink.z, '#94A3B8', 'top-plan-sink'));
  if (!cook) return;
  const hob = local(0.08, 0.01);
  drawing.add(planFill(item.widthM * 0.3, item.depthM * 0.46, hob.x, hob.z, '#0F172A', 'top-plan-hob'));
  for (const [hx, hz] of [
    [-0.07, -0.08],
    [0.07, -0.08],
    [-0.07, 0.08],
    [0.07, 0.08],
  ] as const) {
    const burner = local(0.08 + hx, 0.01 + hz);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.035, 0.05, 16),
      new THREE.MeshBasicMaterial({ color: '#1E293B', side: THREE.DoubleSide, depthTest: false })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(burner.x, 0.078, burner.z);
    ring.name = 'top-plan-burner';
    ring.renderOrder = 4;
    drawing.add(ring);
  }
}

function addFridgePlan(drawing: THREE.Group, item: RoomDesign['items'][number]): void {
  const box = itemAabb(item);
  const width = box.maxX - box.minX;
  const depth = box.maxY - box.minY;
  drawing.add(planFill(width, depth, item.x, item.y, '#F8FAFC', 'top-plan-fridge'));
  drawing.add(planOutline(width, depth, item.x, item.y, 'top-plan-fridge-outline'));
  const rad = (item.rotationDeg * Math.PI) / 180;
  const frontX = item.x + Math.sin(rad) * (item.depthM / 2);
  const frontZ = item.y + Math.cos(rad) * (item.depthM / 2);
  const hingeX = frontX - Math.cos(rad) * (item.widthM / 2);
  const hingeZ = frontZ + Math.sin(rad) * (item.widthM / 2);
  const radius = Math.min(item.widthM, 0.55);
  let prevX = hingeX + Math.sin(rad) * radius;
  let prevZ = hingeZ + Math.cos(rad) * radius;
  for (let i = 1; i <= 10; i++) {
    const t = (i / 10) * (Math.PI / 2);
    const nextX = hingeX + Math.sin(rad + t) * radius;
    const nextZ = hingeZ + Math.cos(rad + t) * radius;
    drawing.add(stroke(prevX, prevZ, nextX, nextZ, '#64748B', 0.012, 'top-plan-fridge-swing'));
    prevX = nextX;
    prevZ = nextZ;
  }
  drawing.add(stroke(hingeX, hingeZ, hingeX + Math.sin(rad) * radius, hingeZ + Math.cos(rad) * radius, '#334155', 0.016, 'top-plan-fridge-leaf'));
  const label = labelSprite('LOD', item.x, item.y);
  label.scale.set(label.scale.x * 0.7, label.scale.y * 0.7, 1);
  label.userData.baseHeight = label.scale.y;
  label.userData.baseWidth = label.scale.x;
  drawing.add(label);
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
  const label = labelSprite(text, labelX, labelZ);
  label.userData.planSide = Math.abs(bx - ax) >= Math.abs(bz - az) ? 'south' : 'east';
  drawing.add(label);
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
    if (item.kind === 'kitchen-counter' || item.kind === 'sink') addCounterPlan(drawing, design, item);
    if (item.kind === 'fridge') addFridgePlan(drawing, item);
    if (isCeilingKind(item.kind)) {
      const point = insetInsideWall(design, item.x, item.y, 0.09);
      drawing.add(lightSymbol(point.x, point.z));
    }
    if (item.kind === 'outlet' || item.kind === 'light-switch' || item.kind === 'wall-light-point') {
      const point = insetInsideWall(design, item.x, item.y, 0.05);
      drawing.add(installSymbol(item.kind, point.x, point.z));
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
  applyTopPlanShadows(root, top);
  applyTopPlanJoints(root, design, top);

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
      item.kind === 'kitchen-counter' ||
      item.kind === 'sink' ||
      item.kind === 'outlet' ||
      item.kind === 'light-switch' ||
      item.kind === 'wall-light-point'
    ) {
      node.visible = false;
      continue;
    }
    if (itemBaseYM(item, design.heightM) >= TOP_PLAN_CUT_M - 0.02) node.visible = false;
  }

  applyTopPlanShadows(root, true);
  applyTopPlanJoints(root, design, true);
}

/**
 * 60 cm floor tiles are boxes with a gap. From straight above, the shaded sides of
 * those boxes read as rules through the chairs, which sit on the 1,80 m and 2,40 m joints.
 * The top plan hides the tile boxes and paints the floor with the room colour.
 */
function applyTopPlanJoints(root: THREE.Object3D, design: RoomDesign, top: boolean): void {
  const tiles = root.getObjectByName('floor-tiles');
  if (tiles) tiles.visible = !top;
  const floor = root.getObjectByName('floor') as THREE.Mesh | undefined;
  if (!floor || Array.isArray(floor.material)) return;
  const material = floor.material as THREE.MeshStandardMaterial;
  if (!material.color) return;
  if (top) {
    if (floor.userData.jointBeforeTop === undefined) floor.userData.jointBeforeTop = material.color.getHex();
    material.color.set(design.floorColor || '#D6D3D1');
  } else if (floor.userData.jointBeforeTop !== undefined) {
    material.color.setHex(Number(floor.userData.jointBeforeTop));
  }
}

function applyTopPlanShadows(root: THREE.Object3D, top: boolean): void {
  root.traverse((obj) => {
    const light = obj as THREE.Light;
    if (!light.isLight) return;
    if (top) {
      if (light.userData.castShadowBeforeTop === undefined) light.userData.castShadowBeforeTop = light.castShadow;
      light.castShadow = false;
    } else if (light.userData.castShadowBeforeTop !== undefined) {
      light.castShadow = Boolean(light.userData.castShadowBeforeTop);
    }
  });
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    if (mesh.name.startsWith('floor') || mesh.name === 'ground' || mesh.userData.floor) {
      if (top) {
        if (mesh.userData.receiveShadowBeforeTop === undefined) mesh.userData.receiveShadowBeforeTop = mesh.receiveShadow;
        mesh.receiveShadow = false;
      } else if (mesh.userData.receiveShadowBeforeTop !== undefined) {
        mesh.receiveShadow = Boolean(mesh.userData.receiveShadowBeforeTop);
      }
    }
  });
}

/** Grow the top frame when a short canvas needs larger dimension labels. */
export function topPlanFrame(
  design: Pick<RoomDesign, 'lengthM' | 'widthM'>,
  aspect: number,
  zoom: number,
  canvasHeight: number
): { halfW: number; halfH: number } {
  let frame = topOrthoHalfExtents(design, aspect, zoom);
  let pad = 0;
  const shiftX = topPlanContentShift(design).x;
  for (let i = 0; i < 8; i++) {
    const ppm = canvasHeight / Math.max(0.001, 2 * frame.halfH);
    const labelH = Math.max(LABEL_WORLD_H, LABEL_MIN_PX / Math.max(ppm, 1));
    const labelW = labelH * 3.4;
    const dim = 0.05 + 0.24;
    // fitTopPlanMarks shifts the east label out by half the extra width, so the right edge is the full scaled width.
    const labelRight = design.lengthM + dim + 0.1 + labelW;
    const cameraRight = design.lengthM / 2 + shiftX + frame.halfW;
    const overflow = labelRight + 0.08 - cameraRight;
    if (overflow <= 0.002) return frame;
    pad += overflow + 0.04;
    const next = topOrthoHalfExtents(design, aspect, zoom, pad);
    if (Math.abs(next.halfW - frame.halfW) < 0.002 && Math.abs(next.halfH - frame.halfH) < 0.002) return next;
    frame = next;
  }
  return frame;
}

/** Keep dimension glyphs at least 12 CSS px and strokes readable on a narrow canvas. */
export function fitTopPlanMarks(root: THREE.Object3D, canvasHeight: number, halfH: number): void {
  const drawing = root.getObjectByName('top-plan-drawing');
  if (!drawing?.visible) return;
  const ppm = canvasHeight / Math.max(0.001, 2 * halfH);
  const labelH = Math.max(LABEL_WORLD_H, LABEL_MIN_PX / Math.max(ppm, 1));
  const strokeW = Math.max(DIM_STROKE_M, STROKE_MIN_PX / Math.max(ppm, 1));
  drawing.traverse((obj) => {
    if (obj.name === 'top-plan-dimension' || obj.name === 'top-plan-fridge-label') {
      const sprite = obj as THREE.Sprite;
      const baseH = Number(sprite.userData.baseHeight) || LABEL_WORLD_H;
      const baseW = Number(sprite.userData.baseWidth) || baseH * 3.2;
      const scale = labelH / LABEL_WORLD_H;
      sprite.scale.set(baseW * scale, baseH * scale, 1);
      const baseX = Number(sprite.userData.baseX);
      const baseZ = Number(sprite.userData.baseZ);
      if (Number.isFinite(baseX) && Number.isFinite(baseZ)) {
        sprite.position.x = baseX;
        sprite.position.z = baseZ;
        // Keep the larger glyphs outside the dimension line instead of growing back over it.
        if (sprite.userData.planSide === 'east') sprite.position.x = baseX + (sprite.scale.x - baseW) / 2;
        if (sprite.userData.planSide === 'south') sprite.position.z = baseZ + (sprite.scale.y - baseH) / 2;
      }
    }
    if (obj.name === 'top-plan-dim-line' || obj.name === 'top-plan-dim-tick') {
      const mesh = obj as THREE.Mesh;
      const base = Number(mesh.userData.baseStroke) || DIM_STROKE_M;
      mesh.scale.z = strokeW / base;
    }
  });
}

export function topPlanClipPlane(): THREE.Plane {
  return new THREE.Plane(new THREE.Vector3(0, -1, 0), TOP_PLAN_CUT_M);
}
