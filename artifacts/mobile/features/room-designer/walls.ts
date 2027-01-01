import type { LightingMood, RoomDesign, WallFinish, WallId, WallSurface } from '@/types/room-designer';

export const WALL_IDS: readonly WallId[] = ['north', 'east', 'south', 'west'];

export const WALL_LABELS_PL: Record<WallId, string> = {
  north: 'Północ',
  east: 'Wschód',
  south: 'Południe',
  west: 'Zachód',
};

export function resolveWallSurface(design: Pick<RoomDesign, 'wallColor' | 'wallFinish' | 'wallOverrides'>, wall: WallId): WallSurface {
  return design.wallOverrides?.[wall] ?? { color: design.wallColor, finish: design.wallFinish };
}

export function applyWallSurfaceToAll(
  design: RoomDesign,
  surface: WallSurface
): Pick<RoomDesign, 'wallColor' | 'wallFinish' | 'wallOverrides' | 'wallMaterialId' | 'wallMaterialOverrides'> {
  return {
    wallColor: surface.color,
    wallFinish: surface.finish,
    wallOverrides: undefined,
    wallMaterialId: undefined,
    wallMaterialOverrides: undefined,
  };
}

export function setAccentWall(
  design: RoomDesign,
  wall: WallId,
  surface: WallSurface
): Partial<Record<WallId, WallSurface>> {
  return {
    ...(design.wallOverrides ?? {}),
    [wall]: surface,
  };
}

export const LIGHTING_MOODS: readonly { id: LightingMood; labelPl: string }[] = [
  { id: 'day', labelPl: 'Dzień' },
  { id: 'evening', labelPl: 'Wieczór' },
  { id: 'studio', labelPl: 'Studio' },
];

export function isWallFinish(value: unknown): value is WallFinish {
  return (
    value === 'paint' ||
    value === 'wallpaper' ||
    value === 'panels' ||
    value === 'tiles' ||
    value === 'slats' ||
    value === 'brick' ||
    value === 'architectural-concrete'
  );
}

export function isLightingMood(value: unknown): value is LightingMood {
  return value === 'day' || value === 'evening' || value === 'studio';
}
