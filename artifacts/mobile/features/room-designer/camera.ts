import type { CameraPose, CameraPresetId, RoomDesign, WallId } from '@/types/room-designer';

export const CAMERA_PRESETS: readonly { id: CameraPresetId; labelPl: string }[] = [
  { id: 'isometric', labelPl: 'Izometryczny 3D' },
  { id: 'top', labelPl: 'Z góry 2D' },
  { id: 'corner', labelPl: 'Z narożnika' },
  { id: 'interior', labelPl: 'Z wnętrza' },
];

export function cameraForPreset(
  preset: CameraPresetId,
  design: Pick<RoomDesign, 'lengthM' | 'widthM' | 'heightM'>,
  aspect = 1.45
): CameraPose {
  const cx = design.lengthM / 2;
  const cz = design.widthM / 2;
  const span = Math.max(design.lengthM, design.widthM, design.heightM);
  const fit = aspect < 1.05 ? 1.7 / Math.max(0.48, aspect) : 1;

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
    case 'interior':
      return {
        position: [cx, 1.6, Math.min(design.widthM - 0.55, cz + 0.35)],
        target: [cx, 1.46, Math.max(0.35, cz - 0.85)],
        fov: 48,
      };
    default:
      return {
        position: [cx + span * 0.95 * fit, span * 0.95 * fit, cz + span * 0.95 * fit],
        target: [cx, design.heightM * 0.25, cz],
        fov: aspect < 1 ? 48 : 42,
      };
  }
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
  if (preset === 'interior' || preset === 'top') return [];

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
  phi: number
): [number, number, number] {
  const clampedPhi = Math.min(Math.PI / 2 - 0.08, Math.max(0.08, phi));
  return [
    target[0] + radius * Math.sin(clampedPhi) * Math.sin(theta),
    target[1] + radius * Math.cos(clampedPhi),
    target[2] + radius * Math.sin(clampedPhi) * Math.cos(theta),
  ];
}

export function cartesianToSpherical(
  position: readonly [number, number, number],
  target: readonly [number, number, number]
): { radius: number; theta: number; phi: number } {
  const dx = position[0] - target[0];
  const dy = position[1] - target[1];
  const dz = position[2] - target[2];
  const radius = Math.max(0.8, Math.sqrt(dx * dx + dy * dy + dz * dz));
  const theta = Math.atan2(dx, dz);
  const phi = Math.acos(Math.min(1, Math.max(-1, dy / radius)));
  return { radius, theta, phi };
}
