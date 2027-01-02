import type { CameraPose, CameraPresetId, RoomDesign, WallId } from '@/types/room-designer';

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
    // Small margin so the cutaway stays inside the viewport on desktop and phone.
    return Math.min(140, (Math.atan(tangent * (aspect < 1 ? 1.05 : 1.08)) * 360) / Math.PI);
  }
  const min = preset === 'top' ? 42 : 57;
  return Math.min(
    114,
    (Math.atan(Math.tan((Math.max(min, fov) * Math.PI) / 360) / Math.max(0.22, Math.min(1, aspect))) * 360) / Math.PI
  );
}

export function cameraForPreset(
  preset: CameraPresetId,
  design: Pick<RoomDesign, 'lengthM' | 'widthM' | 'heightM' | 'shape' | 'cutout'>,
  aspect = 1.45
): CameraPose {
  const cx = design.lengthM / 2;
  const cz = design.widthM / 2;
  const span = Math.max(design.lengthM, design.widthM, design.heightM);

  switch (preset) {
    case 'top':
      return {
        position: [cx, span * 1.8, cz + 0.01],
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
      return {
        position: [cx, 1.62, Math.max(0.55, design.widthM * 0.2)],
        target: [cx, 1.05, design.widthM * 0.72],
        fov: 58,
      };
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

/** Rotate the initial cutaway around the room, so it never hides the selected wall. */
export function cameraFacingWall(preset:CameraPresetId,design:Pick<RoomDesign,'lengthM'|'widthM'|'heightM'>,wall?:WallId|null,aspect=1.45):CameraPose{
  const pose=cameraForPreset(preset,design,aspect);
  if(preset!=='isometric'||!wall)return pose;
  const [x,y,z]=pose.position;
  return {...pose,position:[wall==='east'?design.lengthM-x:x,y,wall==='south'?design.widthM-z:z]};
}

/**
 * Hide walls whose outward normal faces the camera so the interior stays visible.
 * Interior preset keeps every wall.
 */
export function wallsHiddenForCamera(
  camera: readonly [number, number, number],
  design: Pick<RoomDesign, 'lengthM' | 'widthM'>,
  preset: CameraPresetId
): WallId[] {
  if (preset === 'ceiling' || preset === 'interior' || preset === 'top') return [];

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
  allowUp = false
): [number, number, number] {
  const clampedPhi = Math.min((allowUp ? Math.PI : Math.PI / 2) - 0.08, Math.max(0.08, phi));
  return [
    target[0] + radius * Math.sin(clampedPhi) * Math.sin(theta),
    target[1] + radius * Math.cos(clampedPhi),
    target[2] + radius * Math.sin(clampedPhi) * Math.cos(theta),
  ];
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
