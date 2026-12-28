import { clampOpening, clampRoomDimensions, DEFAULT_GRID_M } from './geometry';
import { getCatalogItem } from './catalog';
import type {
  DesignerRoomType,
  FloorFinish,
  FurnitureKind,
  PlacedItem,
  RoomDesign,
  RoomOpening,
  StylePresetId,
  WallFinish,
} from '@/types/room-designer';

const ROOM_TYPES: readonly DesignerRoomType[] = [
  'salon',
  'sypialnia',
  'lazienka',
  'kuchnia',
  'przedpokoj',
  'biuro',
  'pokoj',
  'inne',
];

function isRoomType(value: unknown): value is DesignerRoomType {
  return typeof value === 'string' && (ROOM_TYPES as readonly string[]).includes(value);
}

function asNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function asString(value: unknown, fallback: string): string {
  return typeof value === 'string' && value.length > 0 ? value : fallback;
}

function parseItem(raw: unknown): PlacedItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const item = raw as Record<string, unknown>;
  const kind = item.kind;
  if (typeof kind !== 'string') return null;
  try {
    getCatalogItem(kind as FurnitureKind);
  } catch {
    return null;
  }
  const rotation = asNumber(item.rotationDeg, 0);
  const snapped = (((Math.round(rotation / 15) * 15) % 360) + 360) % 360;
  return {
    id: asString(item.id, `itm_${Math.random().toString(36).slice(2, 10)}`),
    kind: kind as FurnitureKind,
    name: asString(item.name, getCatalogItem(kind as FurnitureKind).namePl),
    x: asNumber(item.x, 1),
    y: asNumber(item.y, 1),
    widthM: Math.max(0.2, asNumber(item.widthM, 0.6)),
    depthM: Math.max(0.2, asNumber(item.depthM, 0.6)),
    heightM: Math.max(0.05, asNumber(item.heightM, 0.8)),
    rotationDeg: snapped as PlacedItem['rotationDeg'],
    color: asString(item.color, '#64748B'),
  };
}

function parseOpening(raw: unknown): RoomOpening | null {
  if (!raw || typeof raw !== 'object') return null;
  const opening = raw as Record<string, unknown>;
  const kind = opening.kind === 'window' ? 'window' : opening.kind === 'door' ? 'door' : null;
  const wall =
    opening.wall === 'north' || opening.wall === 'south' || opening.wall === 'east' || opening.wall === 'west'
      ? opening.wall
      : null;
  if (!kind || !wall) return null;
  return {
    id: asString(opening.id, `opn_${Math.random().toString(36).slice(2, 10)}`),
    kind,
    wall,
    offsetM: asNumber(opening.offsetM, 0.3),
    widthM: asNumber(opening.widthM, kind === 'door' ? 0.9 : 1.2),
    heightM: asNumber(opening.heightM, kind === 'door' ? 2.05 : 1.4),
    sillM: asNumber(opening.sillM, kind === 'door' ? 0 : 0.9),
  };
}

export function serializeDesign(design: RoomDesign): string {
  return JSON.stringify(design);
}

export function parseDesign(raw: string): RoomDesign | null {
  try {
    const data = JSON.parse(raw) as Record<string, unknown>;
    if (!data || typeof data !== 'object') return null;
    if (!isRoomType(data.roomType)) return null;
    const dims = clampRoomDimensions(
      asNumber(data.lengthM, 4),
      asNumber(data.widthM, 3.5),
      asNumber(data.heightM, 2.7)
    );
    const items = Array.isArray(data.items)
      ? data.items.map(parseItem).filter((item): item is PlacedItem => item !== null)
      : [];
    const openings = Array.isArray(data.openings)
      ? data.openings
          .map(parseOpening)
          .filter((opening): opening is RoomOpening => opening !== null)
          .map((opening) => clampOpening(dims, opening))
      : [];

    const floorFinish = (['oak-panels', 'tiles', 'concrete', 'carpet', 'parquet'] as FloorFinish[]).includes(
      data.floorFinish as FloorFinish
    )
      ? (data.floorFinish as FloorFinish)
      : 'oak-panels';
    const wallFinish = (['paint', 'wallpaper', 'panels', 'tiles'] as WallFinish[]).includes(data.wallFinish as WallFinish)
      ? (data.wallFinish as WallFinish)
      : 'paint';
    const stylePreset = (['scandinavian', 'modern', 'classic', 'industrial', 'cozy'] as StylePresetId[]).includes(
      data.stylePreset as StylePresetId
    )
      ? (data.stylePreset as StylePresetId)
      : 'scandinavian';

    return {
      id: asString(data.id, `dsn_${Math.random().toString(36).slice(2, 10)}`),
      name: asString(data.name, 'Pomieszczenie'),
      roomType: data.roomType,
      projectId: typeof data.projectId === 'string' ? data.projectId : undefined,
      lengthM: dims.lengthM,
      widthM: dims.widthM,
      heightM: dims.heightM,
      openings,
      items,
      wallColor: asString(data.wallColor, '#F8FAFC'),
      wallFinish,
      floorFinish,
      floorColor: asString(data.floorColor, '#C4A574'),
      stylePreset,
      gridM: asNumber(data.gridM, DEFAULT_GRID_M),
      snapEnabled: data.snapEnabled !== false,
      createdAt: asString(data.createdAt, new Date().toISOString()),
      updatedAt: asString(data.updatedAt, new Date().toISOString()),
    };
  } catch {
    return null;
  }
}
