import { collisionLayer, itemAabb } from './geometry';
import { pointInRoom, roomOutline } from './room-shape';
import type { CameraPose, CameraPresetId, FurnitureKind, PlacedItem, RoomDesign, WallId } from '@/types/room-designer';

type CameraDesign = Pick<RoomDesign, 'lengthM' | 'widthM' | 'heightM'> &
  Partial<Pick<RoomDesign, 'shape' | 'cutout' | 'niche' | 'items'>>;

const FEATURE_WALL_SCORE: Partial<Record<FurnitureKind, number>> = {
  'wall-tv': 6,
  'range-hood': 6,
  shower: 5,
  bed: 5,
  bathtub: 4,
  'kitchen-counter': 3,
  'wall-cabinet': 2,
  mirror: 2,
  wardrobe: 2,
  washbasin: 2,
  'tv-stand': 2,
};

export const CAMERA_PRESETS: readonly { id: CameraPresetId; labelPl: string }[] = [
  { id: 'isometric', labelPl: 'Izometryczny 3D' },
  { id: 'top', labelPl: 'Z góry 2D' },
  { id: 'corner', labelPl: 'Z narożnika' },
  { id: 'interior', labelPl: 'Z wnętrza' },
];

/** Keep the whole cutaway visible in a narrow split pane while preserving manual zoom. */
export function roomFov(
  fov: number,
  aspect: number,
  preset: CameraPresetId,
  design?: Pick<RoomDesign, 'lengthM' | 'widthM' | 'heightM'>
) {
  if (preset === 'ceiling' || preset === 'interior' || preset === 'corner') return fov;
  if (preset === 'isometric' && design && aspect > 0) {
    // Project the eight corners at the initial pose only. Re-fitting after a gesture would cancel zoom.
    const { position, target } = cameraForPreset(preset, design, aspect);
    const forward = [
      target[0] - position[0],
      target[1] - position[1],
      target[2] - position[2],
    ];
    const fl = Math.hypot(...forward) || 1;
    const f = forward.map((v) => v / fl);
    const worldUp = [0, 1, 0];
    let right = [
      f[1] * worldUp[2] - f[2] * worldUp[1],
      f[2] * worldUp[0] - f[0] * worldUp[2],
      f[0] * worldUp[1] - f[1] * worldUp[0],
    ];
    const rl = Math.hypot(...right) || 1;
    right = right.map((v) => v / rl);
    const up = [
      right[1] * f[2] - right[2] * f[1],
      right[2] * f[0] - right[0] * f[2],
      right[0] * f[1] - right[1] * f[0],
    ];
    let tangent = 0;
    for (const x of [0, design.lengthM])
      for (const y of [0, design.heightM])
        for (const z of [0, design.widthM]) {
          const dx = x - position[0], dy = y - position[1], dz = z - position[2];
          const depth = dx * f[0] + dy * f[1] + dz * f[2];
          if (depth <= 0.05) continue;
          const hx = Math.abs(dx * right[0] + dy * right[1] + dz * right[2]);
          const vy = Math.abs(dx * up[0] + dy * up[1] + dz * up[2]);
          tangent = Math.max(tangent, vy / depth, hx / (aspect * depth));
        }
    // Phone canvases are closer to square, so a tighter margin lets the room fill about 90% of the width.
    // Desktop iso keeps a small margin so the cutaway fills about 85% of the canvas height.
    const margin = aspect < 1.7 ? 1.05 : 1.055;
    return Math.min(140, (Math.atan(tangent * margin) * 360) / Math.PI);
  }
  const min = preset === 'top' ? 42 : 57;
  return Math.min(
    114,
    (Math.atan(Math.tan((Math.max(min, fov) * Math.PI) / 360) / Math.max(0.22, Math.min(1, aspect))) * 360) / Math.PI
  );
}

export function cameraForPreset(
  preset: CameraPresetId,
  design: CameraDesign,
  aspect = 1.45
): CameraPose {
  const cx = design.lengthM / 2;
  const cz = design.widthM / 2;
  const span = Math.max(design.lengthM, design.widthM, design.heightM);

  switch (preset) {
    case 'top':
      return {
        position: [cx, span * 1.8, cz],
        target: [cx, 0, cz],
        fov: 40,
      };
    case 'corner':
      return {
        position: [design.lengthM * 1.15, design.heightM * 1.15, design.widthM * 1.2],
        target: [cx, design.heightM * 0.35, cz],
        fov: 50,
      };
    case 'ceiling': {
      // Keep the entire sight line in the continuous arm of an L-shaped room.
      const cut = design.shape === 'l' ? design.cutout : undefined;
      const arm = cut ? Math.max(.8, design.lengthM - Math.max(.6,cut.lengthM)) : design.lengthM;
      const x = cut?.corner.endsWith('w') ? design.lengthM - arm/2 : arm/2;
      return {
        position: [x - arm * .30, Math.min(1.3, design.heightM * .46), design.widthM * .16],
        target: [x + arm * .13, design.heightM * .87, design.widthM * .66],
        fov: 77,
      };
    }
    case 'interior':
      return interiorCamera(design);
    default:
      const diag = Math.hypot(design.lengthM, design.widthM);
      const wide = aspect >= 0.9;
      return {
        position: [
          cx + diag * (wide ? 0.95 : 0.55),
          design.heightM + diag * (wide ? 0.16 : 0.2),
          cz + diag * (wide ? 0.95 : 0.72),
        ],
        target: [cx, design.heightM * 0.28, cz],
        fov: wide ? 40 : 46,
      };
  }
}

function nearestWallOf(design: Pick<RoomDesign, 'lengthM' | 'widthM'>, x: number, y: number): WallId {
  const distances: Array<{ wall: WallId; dist: number }> = [
    { wall: 'north', dist: y },
    { wall: 'south', dist: design.widthM - y },
    { wall: 'west', dist: x },
    { wall: 'east', dist: design.lengthM - x },
  ];
  distances.sort((a, b) => a.dist - b.dist);
  return distances[0].wall;
}

function featureWall(design: CameraDesign): WallId {
  const scores: Record<WallId, number> = { north: 0, south: 0, east: 0, west: 0 };
  for (const item of design.items ?? []) {
    const weight = FEATURE_WALL_SCORE[item.kind] ?? 0;
    if (!weight) continue;
    scores[nearestWallOf(design, item.x, item.y)] += weight;
  }
  const ranked = (Object.entries(scores) as Array<[WallId, number]>).sort((a, b) => b[1] - a[1]);
  return ranked[0][1] > 0 ? ranked[0][0] : 'north';
}

function featureTarget(design: CameraDesign, wall: WallId): [number, number, number] {
  const y = Math.min(1.46, design.heightM * 0.54);
  if (wall === 'north') return [design.lengthM / 2, y, 0.18];
  if (wall === 'south') return [design.lengthM / 2, y, design.widthM - 0.18];
  if (wall === 'west') return [0.18, y, design.widthM / 2];
  return [design.lengthM - 0.18, y, design.widthM / 2];
}

function floorClearance(design: CameraDesign, x: number, z: number, boxes: ReturnType<typeof itemAabb>[]): number {
  const outline = roomOutline({
    lengthM: design.lengthM,
    widthM: design.widthM,
    shape: design.shape,
    cutout: design.cutout,
    niche: design.niche,
  });
  if (!pointInRoom(x, z, outline, 0)) return -1;
  let clear = Math.min(x, z, design.lengthM - x, design.widthM - z);
  for (const box of boxes) {
    const dx = x < box.minX ? box.minX - x : x > box.maxX ? x - box.maxX : 0;
    const dz = z < box.minY ? box.minY - z : z > box.maxY ? z - box.maxY : 0;
    if (dx === 0 && dz === 0) return -1;
    clear = Math.min(clear, Math.hypot(dx, dz));
  }
  return clear;
}

function sightBlocked(
  design: CameraDesign,
  x: number,
  z: number,
  focus: readonly [number, number, number],
  wall: WallId
): boolean {
  for (const item of design.items ?? []) {
    if (collisionLayer(item.kind) !== 'floor') continue;
    if (item.heightM < 0.55) continue;
    if ((FEATURE_WALL_SCORE[item.kind] ?? 0) >= 3) continue;
    const box = itemAabb(item);
    const pad = 0.12;
    if (segmentHitsBox(x, z, focus[0], focus[2], box.minX - pad, box.maxX + pad, box.minY - pad, box.maxY + pad)) return true;
    const nearX = Math.min(Math.max(x, box.minX), box.maxX);
    const nearZ = Math.min(Math.max(z, box.minY), box.maxY);
    const gap = Math.hypot(x - nearX, z - nearZ);
    const ahead = wallDistance(design, wall, x, z);
    const itemAhead =
      wall === 'north' ? (box.minY + box.maxY) / 2 : wall === 'south' ? design.widthM - (box.minY + box.maxY) / 2 : wall === 'west' ? (box.minX + box.maxX) / 2 : design.lengthM - (box.minX + box.maxX) / 2;
    // A table or chair may sit to the side of the view, but not immediately in front of the lens.
    if (gap < 0.4 && ahead > itemAhead) return true;
  }
  return false;
}

function segmentHitsBox(
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  minX: number,
  maxX: number,
  minZ: number,
  maxZ: number
): boolean {
  const dx = x1 - x0;
  const dz = z1 - z0;
  let t0 = 0;
  let t1 = 1;
  const clip = (p: number, q: number) => {
    if (Math.abs(p) < 1e-8) return q >= 0;
    const t = q / p;
    if (p < 0) {
      if (t > t1) return false;
      if (t > t0) t0 = t;
    } else {
      if (t < t0) return false;
      if (t < t1) t1 = t;
    }
    return true;
  };
  return clip(-dx, x0 - minX) && clip(dx, maxX - x0) && clip(-dz, z0 - minZ) && clip(dz, maxZ - z0) && t1 - t0 > 0.04;
}

function wallDistance(design: CameraDesign, wall: WallId, x: number, z: number): number {
  if (wall === 'north') return z;
  if (wall === 'south') return design.widthM - z;
  if (wall === 'west') return x;
  return design.lengthM - x;
}

function featureFocus(design: CameraDesign, wall: WallId): [number, number, number] {
  const base = featureTarget(design, wall);
  const features = (design.items ?? []).filter((item) => (FEATURE_WALL_SCORE[item.kind] ?? 0) >= 3);
  const onWall = features.filter((item) => nearestWallOf(design, item.x, item.y) === wall);
  if (!onWall.length) return base;
  const along = onWall.reduce((sum, item) => sum + (wall === 'north' || wall === 'south' ? item.x : item.y), 0) / onWall.length;
  // Pull the look point toward an adjoining counter run so an L-shaped splash stays in frame.
  const adjoining = (design.items ?? []).filter((item) => item.kind === 'kitchen-counter' && nearestWallOf(design, item.x, item.y) !== wall);
  let focus = along;
  if (adjoining.length && (wall === 'north' || wall === 'south')) {
    const side = adjoining.reduce((sum, item) => sum + item.x, 0) / adjoining.length;
    focus = along * 0.62 + side * 0.38;
  }
  if (wall === 'north' || wall === 'south') return [focus, base[1], base[2]];
  return [base[0], base[1], along];
}

/** Stand at eye height in the freest floor patch and look at the main feature wall. */
function interiorCamera(design: CameraDesign): CameraPose {
  const eye = Math.min(1.6, Math.max(1.35, design.heightM - 0.45));
  const wall = featureWall(design);
  const focus = featureFocus(design, wall);
  const boxes = (design.items ?? [])
    .filter((item: PlacedItem) => collisionLayer(item.kind) === 'floor')
    .map((item) => itemAabb(item));
  const step = Math.max(0.07, Math.min(design.lengthM, design.widthM) / 32);

  const pick = (minAhead: number, minClear: number) => {
    let best = { x: design.lengthM / 2, z: design.widthM / 2, score: -1, clear: -1 };
    for (let x = 0.32; x <= design.lengthM - 0.32; x += step) {
      for (let z = 0.32; z <= design.widthM - 0.32; z += step) {
        const clear = floorClearance(design, x, z, boxes);
        if (clear < minClear) continue;
        const ahead = wallDistance(design, wall, x, z);
        if (ahead < minAhead) continue;
        if (sightBlocked(design, x, z, focus, wall)) continue;
        const lateral =
          wall === 'north' || wall === 'south'
            ? Math.abs(x - focus[0]) / Math.max(design.lengthM, 0.1)
            : Math.abs(z - focus[2]) / Math.max(design.widthM, 0.1);
        if (lateral > 0.22) continue;
        const depth = wall === 'north' || wall === 'south' ? design.widthM : design.lengthM;
        // Stand back toward the opposite wall, but stay in front of the feature rather than in a side corner.
        const score = clear * 2.2 + Math.min(ahead, depth - 0.36) * 2.8 - lateral * 3.2;
        if (score > best.score) best = { x, z, score, clear };
      }
    }
    return best;
  };

  let best = pick(1.55, 0.34);
  if (best.score < 0) best = pick(1.2, 0.28);
  if (best.score < 0) best = pick(0.9, 0.22);
  if (best.score < 0) best = pick(0.55, 0.16);
  if (best.score < 0) best = { x: design.lengthM * 0.5, z: design.widthM * 0.72, score: 0, clear: 0 };

  // A pendant behind the lens only shows the underside of the shade. Step aside
  // when the centred stance cannot stand behind the lamp.
  const lamps = (design.items ?? []).filter((item) => item.kind === 'ceiling-lamp');
  const lampAhead = (x: number, z: number) =>
    lamps.every((lamp) => {
      if (wall === 'north') return lamp.y <= z - 0.42;
      if (wall === 'south') return lamp.y >= z + 0.42;
      if (wall === 'west') return lamp.x <= x - 0.42;
      return lamp.x >= x + 0.42;
    });
  if (lamps.length && !lampAhead(best.x, best.z)) {
    let aside = { x: best.x, z: best.z, score: -1 };
    for (let x = 0.36; x <= design.lengthM - 0.36; x += step) {
      for (let z = 0.36; z <= design.widthM - 0.36; z += step) {
        const clear = floorClearance(design, x, z, boxes);
        if (clear < 0.22) continue;
        if (!lampAhead(x, z)) continue;
        if (sightBlocked(design, x, z, focus, wall)) continue;
        const ahead = wallDistance(design, wall, x, z);
        if (ahead < 1.1) continue;
        const lampGap = Math.min(...lamps.map((lamp) => Math.hypot(x - lamp.x, z - lamp.y)));
        // Standing just behind the pendant puts the shade against the lens.
        if (lampGap < 1.25) continue;
        const lateral =
          wall === 'north' || wall === 'south'
            ? Math.abs(x - focus[0]) / Math.max(design.lengthM, 0.1)
            : Math.abs(z - focus[2]) / Math.max(design.widthM, 0.1);
        const score = clear * 2.4 + Math.min(ahead, 3.2) * 1.6 + Math.min(lampGap, 2.2) * 1.8 - lateral * 1.4;
        if (score > aside.score) aside = { x, z, score };
      }
    }
    if (aside.score >= 0) best = { ...best, x: aside.x, z: aside.z };
  }

  // Look at the feature from the chosen stance, slightly below eye height.
  const table = (design.items ?? []).find((item) => item.kind === 'dining-table');
  const lookX = table && (wall === 'north' || wall === 'south') ? focus[0] * 0.42 + table.x * 0.58 : focus[0];
  const lookZ = table && (wall === 'east' || wall === 'west') ? focus[2] * 0.42 + table.y * 0.58 : focus[2];
  // Look a little higher so the ceiling lamp, rose and cord stay in the interior frame.
  const target: [number, number, number] = [lookX, Math.min(1.7, design.heightM * 0.63), lookZ];
  const compact = Math.min(design.lengthM, design.widthM) < 3.4;
  return {
    position: [best.x, eye, best.z],
    target,
    fov: compact ? 70 : 68,
  };
}

function isoBasis(design: CameraDesign, aspect: number) {
  const { position, target } = cameraForPreset('isometric', design, aspect);
  const forward = [target[0] - position[0], target[1] - position[1], target[2] - position[2]];
  const fl = Math.hypot(...forward) || 1;
  const f = forward.map((v) => v / fl);
  let right = [-f[2], 0, f[0]];
  const rl = Math.hypot(...right) || 1;
  right = right.map((v) => v / rl);
  const up = [
    right[1] * f[2] - right[2] * f[1],
    right[2] * f[0] - right[0] * f[2],
    right[0] * f[1] - right[1] * f[0],
  ];
  return { position, f, right, up };
}

function projectIsoBounds(design: CameraDesign, aspect: number): { widthFrac: number; heightFrac: number } {
  const { position, f, right, up } = isoBasis(design, aspect);
  const fitted = roomFov(cameraForPreset('isometric', design, aspect).fov, aspect, 'isometric', design);
  const tan = Math.tan((fitted * Math.PI) / 360);
  let minX = 1, maxX = -1, minY = 1, maxY = -1;
  for (const x of [0, design.lengthM])
    for (const y of [0, design.heightM])
      for (const z of [0, design.widthM]) {
        const dx = x - position[0], dy = y - position[1], dz = z - position[2];
        const depth = dx * f[0] + dy * f[1] + dz * f[2];
        if (depth <= 0.05) continue;
        const ndcX = (dx * right[0] + dy * right[1] + dz * right[2]) / (depth * tan * aspect);
        const ndcY = (dx * up[0] + dy * up[1] + dz * up[2]) / (depth * tan);
        minX = Math.min(minX, ndcX);
        maxX = Math.max(maxX, ndcX);
        minY = Math.min(minY, ndcY);
        maxY = Math.max(maxY, ndcY);
      }
  return { widthFrac: (maxX - minX) / 2, heightFrac: (maxY - minY) / 2 };
}

/** Phone portrait canvas height that hugs the projected isometric room. */
export function phoneIsoCanvasHeight(design: CameraDesign, canvasWidth: number): number {
  const width = Math.max(160, canvasWidth);
  let height = Math.round(width * 0.74);
  for (let i = 0; i < 8; i++) {
    const bounds = projectIsoBounds(design, width / Math.max(height, 1));
    // A shorter canvas widens the lens fit and shrinks the room on screen, so only trim while width stays filled.
    if (bounds.widthFrac < 0.9) {
      height = Math.round(height * 1.035);
    } else if (bounds.heightFrac < 0.9) {
      height = Math.round(height * (bounds.heightFrac / 0.93));
    } else {
      break;
    }
    height = Math.max(Math.round(width * 0.5), Math.min(height, Math.round(width * 0.92)));
  }
  return height;
}

export function isometricWidthFill(design: CameraDesign, aspect: number): number {
  return projectIsoBounds(design, aspect).widthFrac;
}

/** Rotate the initial cutaway around the room, so it never hides the selected wall. */
export function cameraFacingWall(preset:CameraPresetId,design:CameraDesign,wall?:WallId|null,aspect=1.45):CameraPose{
  const pose=cameraForPreset(preset,design,aspect);
  if(preset!=='isometric'||!wall)return pose;
  const [x,y,z]=pose.position;
  return {...pose,position:[wall==='east'?design.lengthM-x:x,y,wall==='south'?design.widthM-z:z]};
}

/** True when the lens is inside the floor rectangle, not merely looking at the room. */
export function cameraInsideRoom(
  camera: readonly [number, number, number],
  design: Pick<RoomDesign, 'lengthM' | 'widthM'>
): boolean {
  return camera[0] > 0.04 && camera[0] < design.lengthM - 0.04 && camera[2] > 0.04 && camera[2] < design.widthM - 0.04;
}

/**
 * Hide walls whose outward normal faces the camera so the interior stays visible.
 * Interior preset keeps every wall once the camera is inside. During a preset
 * flight the lens can still be outside, and showing every wall then fills the
 * frame with the outside of a wall.
 */
export function wallsHiddenForCamera(
  camera: readonly [number, number, number],
  design: Pick<RoomDesign, 'lengthM' | 'widthM'>,
  preset: CameraPresetId
): WallId[] {
  if (preset === 'ceiling' || preset === 'top') return [];
  if (preset === 'interior' && cameraInsideRoom(camera, design)) return [];

  const cx = design.lengthM / 2;
  const cz = design.widthM / 2;
  const dx = camera[0] - cx;
  const dz = camera[2] - cz;
  const hidden: WallId[] = [];

  if (dz > 0.15) hidden.push('south');
  if (dz < -0.15) hidden.push('north');
  if (dx > 0.15) hidden.push('east');
  if (dx < -0.15) hidden.push('west');

  if (hidden.length === 0) hidden.push('south');
  return hidden;
}

export function sphericalToCartesian(
  target: readonly [number, number, number],
  radius: number,
  theta: number,
  phi: number,
  allowUp = false,
  maxPhi = (allowUp ? Math.PI : Math.PI / 2) - 0.08
): [number, number, number] {
  const clampedPhi = Math.min(maxPhi, Math.max(0.08, phi));
  return [
    target[0] + radius * Math.sin(clampedPhi) * Math.sin(theta),
    target[1] + radius * Math.cos(clampedPhi),
    target[2] + radius * Math.sin(clampedPhi) * Math.cos(theta),
  ];
}

/** Architectural cut height for the top plan. Furniture and walls above this stay out of the drawing. */
export const TOP_PLAN_CUT_M = 1.2;
/** South wall centre-line to the bottom of the length label. */
export const TOP_PLAN_LABEL_SOUTH_M = 0.52;
/** East wall centre-line to the right edge of the width label. */
export const TOP_PLAN_LABEL_EAST_M = 0.92;
/** Outer wall face beyond the room outline. */
const TOP_PLAN_WALL_OUT_M = 0.05;
/** Room plus dimension labels fill this fraction of the canvas on the tight axis. */
export const TOP_PLAN_FILL = 0.92;

/** Size of the room, wall thickness and dimension labels. The drawing is wider on the labelled sides. */
export function topPlanContentHalf(design: Pick<RoomDesign, 'lengthM' | 'widthM'>): { halfW: number; halfH: number } {
  return {
    halfW: (design.lengthM + TOP_PLAN_WALL_OUT_M + TOP_PLAN_LABEL_EAST_M) / 2,
    halfH: (design.widthM + TOP_PLAN_WALL_OUT_M + TOP_PLAN_LABEL_SOUTH_M) / 2,
  };
}

/** Shift from the room centre to the centre of the room plus its dimension labels. */
export function topPlanContentShift(design: Pick<RoomDesign, 'lengthM' | 'widthM'>): { x: number; z: number } {
  return {
    x: (TOP_PLAN_LABEL_EAST_M - TOP_PLAN_WALL_OUT_M) / 2,
    z: (TOP_PLAN_LABEL_SOUTH_M - TOP_PLAN_WALL_OUT_M) / 2,
  };
}

/** Orthographic half-extents that fit the room and its dimension labels to about 92% of the canvas. */
export function topOrthoHalfExtents(
  design: Pick<RoomDesign, 'lengthM' | 'widthM'>,
  aspect: number,
  zoom = 1,
  padM = 0
): { halfW: number; halfH: number } {
  const safeAspect = Math.max(0.2, aspect);
  const safeZoom = Math.max(0.35, zoom);
  const content = topPlanContentHalf(design);
  const pad = Math.max(0, padM);
  let halfW = (content.halfW + pad) / TOP_PLAN_FILL / safeZoom;
  let halfH = (content.halfH + pad) / TOP_PLAN_FILL / safeZoom;
  if (halfW / halfH > safeAspect) halfH = halfW / safeAspect;
  else halfW = halfH * safeAspect;
  return { halfW, halfH };
}

export function cartesianToSpherical(
  position: readonly [number, number, number],
  target: readonly [number, number, number],
  minimumRadius=0.8
): { radius: number; theta: number; phi: number } {
  const dx = position[0] - target[0];
  const dy = position[1] - target[1];
  const dz = position[2] - target[2];
  const radius = Math.max(minimumRadius, Math.sqrt(dx * dx + dy * dy + dz * dz));
  const theta = Math.atan2(dx, dz);
  const phi = Math.acos(Math.min(1, Math.max(-1, dy / radius)));
  return { radius, theta, phi };
}
