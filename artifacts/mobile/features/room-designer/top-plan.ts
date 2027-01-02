import * as THREE from 'three';
import { itemAabb } from './geometry';
import { itemBaseYM, isCeilingKind } from './placement';
import { openingStart, wallSegments } from './room-shape';
import { TOP_PLAN_CUT_M } from './camera';
import type { CameraPresetId, RoomDesign, WallId } from '@/types/room-designer';

const WALL_T = 0.1;
const CUT_FILL = '#334155';

const DIGITS: Record<string, readonly string[]> = {
  '0': ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['01110', '10000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00001', '01110'],
  '.': ['00000', '00000', '00000', '00000', '00000', '00100', '00100'],
  m: ['00000', '00000', '11010', '10101', '10101', '10101', '10101'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
};

function labelTexture(text: string): THREE.DataTexture {
  const glyphW = 5;
  const glyphH = 7;
  const scale = 4;
  const pad = 4;
  const width = pad * 2 + text.length * (glyphW + 1) * scale;
  const height = pad * 2 + glyphH * scale;
  const data = new Uint8Array(width * height * 4);
  const paint = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const i = (y * width + x) * 4;
    data[i] = 30;
    data[i + 1] = 41;
    data[i + 2] = 59;
    data[i + 3] = 255;
  };
  let cursor = pad;
  for (const char of text) {
    const glyph = DIGITS[char] ?? DIGITS[' '];
    for (let row = 0; row < glyphH; row++) {
      for (let col = 0; col < glyphW; col++) {
        if (glyph[row][col] !== '1') continue;
        for (let dy = 0; dy < scale; dy++) {
          for (let dx = 0; dx < scale; dx++) paint(cursor + col * scale + dx, pad + row * scale + dy);
        }
      }
    }
    cursor += (glyphW + 1) * scale;
  }
  const texture = new THREE.DataTexture(data, width, height, THREE.RGBAFormat);
  texture.needsUpdate = true;
  texture.flipY = true;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function labelMesh(text: string, x: number, z: number): THREE.Mesh {
  const texture = labelTexture(text);
  const width = Math.max(0.72, text.length * 0.16);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, width * 0.38),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthTest: false })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, 0.07, z);
  mesh.renderOrder = 5;
  mesh.name = 'top-plan-dimension';
  return mesh;
}

function wallCut(
  x: number,
  z: number,
  length: number,
  alongX: boolean
): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(alongX ? length : WALL_T, 0.04, alongX ? WALL_T : length),
    new THREE.MeshBasicMaterial({ color: CUT_FILL })
  );
  mesh.position.set(x, TOP_PLAN_CUT_M - 0.02, z);
  mesh.name = 'top-plan-wall-cut';
  mesh.renderOrder = 2;
  return mesh;
}

function dashedRect(width: number, depth: number, x: number, z: number, rotationY: number): THREE.LineSegments {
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
  line.rotation.y = rotationY;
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
    for (const [from, to] of openingGaps(design, segment.wall, start, end)) {
      const mid = (from + to) / 2;
      drawing.add(alongX ? wallCut(mid, fixed, to - from, true) : wallCut(fixed, mid, to - from, false));
    }
  }

  for (const item of design.items) {
    if (item.kind === 'wall-cabinet' || item.kind === 'range-hood') {
      const box = itemAabb(item);
      drawing.add(
        dashedRect(box.maxX - box.minX, box.maxY - box.minY, item.x, item.y, 0)
      );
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
      const outline = dashedRect(box.maxX - box.minX, box.maxY - box.minY, item.x, item.y, 0);
      outline.name = 'top-plan-fridge-outline';
      drawing.add(outline);
    }
    if (isCeilingKind(item.kind)) drawing.add(lightSymbol(item.x, item.y));
  }

  const lengthLabel = `${design.lengthM.toFixed(2)} m`;
  const widthLabel = `${design.widthM.toFixed(2)} m`;
  drawing.add(labelMesh(lengthLabel, design.lengthM / 2, design.widthM + 0.38));
  drawing.add(labelMesh(widthLabel, design.lengthM + 0.52, design.widthM / 2));
  group.add(drawing);
}

export function applyTopPlanDrawing(root: THREE.Object3D, design: RoomDesign, preset: CameraPresetId): void {
  const top = preset === 'top';
  const drawing = root.getObjectByName('top-plan-drawing');
  if (drawing) drawing.visible = top;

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
    if (isCeilingKind(item.kind) || item.kind === 'wall-cabinet' || item.kind === 'range-hood' || item.kind === 'fridge') {
      node.visible = false;
      continue;
    }
    if (itemBaseYM(item, design.heightM) >= TOP_PLAN_CUT_M - 0.02) node.visible = false;
  }
}

export function topPlanClipPlane(): THREE.Plane {
  return new THREE.Plane(new THREE.Vector3(0, -1, 0), TOP_PLAN_CUT_M);
}
