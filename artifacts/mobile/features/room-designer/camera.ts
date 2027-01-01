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
    const { position, target } = cameraForPreset(preset, design);
    const horizontal = (position[0] - target[0]) * Math.SQRT2;
    const rise = position[1] - target[1];
    const radius = Math.hypot(horizontal, rise);
    const cos = horizontal / radius,
      sin = rise / radius;
    let tangent = 0;
    for (const x of [-target[0], target[0]])
      for (const z of [-target[2], target[2]]) {
        const offset = (x + z) * Math.SQRT1_2;
        for (const y of [-target[1], design.heightM - target[1]]) {
          const depth = radius - offset * cos - y * sin;
          const vertical = Math.abs(y * cos - offset * sin);
          const horizontal = Math.abs(x - z) * Math.SQRT1_2;
          tangent = Math.max(tangent, vertical / depth, horizontal / (aspect * depth));
        }
      }
    return Math.min(140, (Math.atan(tangent * 1.12) * 360) / Math.PI);
  }
  const min = preset === 'top' ? 42 : 57;
  return Math.min(
    114,
    (Math.atan(Math.tan((Math.max(min, fov) * Math.PI) / 360) / Math.max(0.22, Math.min(1, aspect))) * 360) / Math.PI
  );
}

export function cameraForPreset(
  preset: CameraPresetId,
  design: Pick<RoomDesign, 'lengthM' | 'widthM' | 'heightM' | 'shape' | 'cutout'>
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
      return {
        position: [cx + span * 1.05, span * 1.18, cz + span * 1.05],
        target: [cx, design.heightM * 0.46, cz],
        fov: 42,
      };
  }
}

/** Rotate the initial cutaway around the room, so it never hides the selected wall. */
export function cameraFacingWall(preset:CameraPresetId,design:Pick<RoomDesign,'lengthM'|'widthM'|'heightM'>,wall?:WallId|null):CameraPose{
  const pose=cameraForPreset(preset,design);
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
