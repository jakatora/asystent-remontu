import {readBedding} from './bed-products';
import { ceilingPaint } from './finish-catalog';
import {readTilePhotos} from './tile-photo';
import { readMurals } from './mural-layout';
import { readTubProfile } from './tub-profile';
import { restoreSink } from './sink-layout';
import { sinkBaseKind } from './sink-products';
import { openingProduct, hingesFor } from './opening-products';
import { clampOpening, clampRoomDimensions, DEFAULT_GRID_M } from './geometry';
import { restoreModel } from './fixture-products';
import { validSurface } from './surface-input';
import { getCatalogItem } from './catalog';
import { minAxisCm } from './dimension-limits';
import { canAdjustMount, isInstallationKind, isWallMountedKind } from './placement';
import { isLightingMood, isWallFinish } from './walls';
import { readWallZones } from './wall-zones';
import {readSupplyPlans} from './supply-range';
import { readSamples } from './samples';
import { readTileGrid } from './tile-layout';
import type {
  DesignerRoomType,
  FloorFinish,
  FurnitureKind,
  KitchenCounterVariant,
  LightingMood,
  PlacedItem,
  RoomDesign,
  RoomOpening,
  StylePresetId,
  WallFinish,
  WallId,
  WallSurface,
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

function readKitchenRow(raw: unknown): PlacedItem['kitchenRow'] {
  if (!raw || typeof raw !== 'object') return;
  const { group, segment, leftM, spanM, count } = raw as Record<string, unknown>;
  if (typeof group !== 'string' || !group || group.length > 100 ||
      typeof segment !== 'string' || !/^seg-\d{1,3}$/.test(segment) ||
      typeof leftM !== 'number' || !(leftM >= 0 && leftM <= 20) ||
      typeof spanM !== 'number' || !(spanM >= 0.05 && spanM <= 20) ||
      typeof count !== 'number' || !Number.isInteger(count) || count < 1 || count > 24) return;
  return { group, segment, leftM, spanM, count };
}

import {readBathTap} from './bath-tap-fit';
import { readBase } from './shower-trays';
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
  const furnitureKind = kind as FurnitureKind;
  const model = restoreModel(item.model);
  const heightM = Math.max(minAxisCm(furnitureKind,2)/100, asNumber(item.heightM, 0.8));
  const minSize = model ? 0.05 : isInstallationKind(furnitureKind) ? 0.06 : 0.2;
  const placed: PlacedItem = {
    id: asString(item.id, `itm_${Math.random().toString(36).slice(2, 10)}`),
    kind: furnitureKind,
    model,
    fittedSink: model && furnitureKind==='kitchen-counter' && sinkBaseKind(model.name) ? restoreSink(item.fittedSink, true) : undefined,
    kitchenRow: model ? readKitchenRow(item.kitchenRow) : undefined,
    name: asString(item.name, getCatalogItem(furnitureKind).namePl),
    x: asNumber(item.x, 1),
    y: asNumber(item.y, 1),
    widthM: Math.max(minSize, asNumber(item.widthM, 0.6)),
    depthM: Math.max(isWallMountedKind(furnitureKind)?minAxisCm(furnitureKind,1)/100:minSize, asNumber(item.depthM, 0.6)),
    mountM: canAdjustMount({kind:furnitureKind, model, heightM}) && typeof item.mountM==='number' &&
      item.mountM >= 0 && (furnitureKind!=='washbasin'||item.mountM>0) && item.mountM<=100 ? item.mountM : undefined,
    heightM,
    lightOff:(kind==='ceiling-lamp'||kind==='floor-lamp')&&item.lightOff===true?true:undefined,
    rotationDeg: snapped as PlacedItem['rotationDeg'],
    color: asString(item.color, '#64748B'),
    variant: parseCounterVariant(item.variant),
    materials: parseItemMaterials(item.materials),
  };
  return {...placed, bedding:readBedding(placed,item.bedding), tubProfile:readTubProfile(placed,item.tubProfile), bathTap: readBathTap(item.bathTap,placed), showerBase: readBase(item.showerBase, placed)};
}

function parseItemMaterials(raw: unknown): PlacedItem['materials'] {
  if (!raw || typeof raw !== 'object') return undefined;
  const source = raw as Record<string, unknown>;
  const next: { body?: string; accent?: string; top?: string } = {};
  if (typeof source.body === 'string') next.body = source.body;
  if (typeof source.accent === 'string') next.accent = source.accent;
  if (typeof source.top === 'string') next.top = source.top;
  return Object.keys(next).length > 0 ? next : undefined;
}

function parseCounterVariant(value: unknown): KitchenCounterVariant | undefined {
  return value === 'cook' || value === 'prep' ? value : undefined;
}

function parseCutout(raw: unknown): RoomDesign['cutout'] {
  if (!raw || typeof raw !== 'object') return undefined;
  const value = raw as Record<string, unknown>;
  const corner =
    value.corner === 'ne' || value.corner === 'nw' || value.corner === 'se' || value.corner === 'sw'
      ? value.corner
      : null;
  if (!corner) return undefined;
  return { corner, lengthM: asNumber(value.lengthM, 1.2), widthM: asNumber(value.widthM, 1.2) };
}

function parseNiche(raw: unknown): RoomDesign['niche'] {
  if (!raw || typeof raw !== 'object') return undefined;
  const value = raw as Record<string, unknown>;
  const wall =
    value.wall === 'north' || value.wall === 'south' || value.wall === 'east' || value.wall === 'west'
      ? value.wall
      : null;
  if (!wall) return undefined;
  return {
    wall,
    offsetM: asNumber(value.offsetM, 0.6),
    widthM: asNumber(value.widthM, 0.9),
    depthM: asNumber(value.depthM, 0.45),
  };
}

function parseMaterialOverrides(raw: unknown): RoomDesign['wallMaterialOverrides'] {
  if (!raw || typeof raw !== 'object') return undefined;
  const next: Partial<Record<WallId, string>> = {};
  for (const wall of ['north', 'south', 'east', 'west'] as WallId[]) {
    const value = (raw as Record<string, unknown>)[wall];
    if (typeof value === 'string' && value.length > 0) next[wall] = value;
  }
  return Object.keys(next).length > 0 ? next : undefined;
}

function parseFixtureTiers(raw: unknown): RoomDesign['fixtureTiers'] {
  if (!raw || typeof raw !== 'object') return undefined;
  const next: Partial<Record<FurnitureKind, 'budget' | 'standard' | 'premium'>> = {};
  for (const [kind, value] of Object.entries(raw as Record<string, unknown>)) {
    if (value === 'budget' || value === 'standard' || value === 'premium') {
      next[kind as FurnitureKind] = value;
    }
  }
  return Object.keys(next).length > 0 ? next : undefined;
}

function parsePriceOverrides(raw: unknown): RoomDesign['priceOverrides'] {
  if (!raw || typeof raw !== 'object') return undefined;
  const next: Record<string, number> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof value === 'number' && Number.isFinite(value) && value >= 0) next[key] = value;
  }
  return Object.keys(next).length > 0 ? next : undefined;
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
  const product=openingProduct(typeof opening.shopKey==='string'?opening.shopKey:undefined,kind);
  return {
    shopKey:product?String(opening.shopKey):undefined,
    swing:kind==='door'&&(opening.swing==='in'||opening.swing==='out')?opening.swing:undefined,
    hinges:kind==='door'?(hingesFor(product)??(opening.hinges==='left'||opening.hinges==='right'?opening.hinges:undefined)):undefined,
    id: asString(opening.id, `opn_${Math.random().toString(36).slice(2, 10)}`),
    kind,
    wall,
    offsetM: asNumber(opening.offsetM, 0.3),
    widthM: asNumber(opening.widthM, kind === 'door' ? 0.9 : 1.2),
    heightM: asNumber(opening.heightM, kind === 'door' ? 2.05 : 1.4),
    sillM: asNumber(opening.sillM, kind === 'door' ? 0 : 0.9),
  };
}

function parseWallOverrides(raw: unknown): RoomDesign['wallOverrides'] {
  if (!raw || typeof raw !== 'object') return undefined;
  const source = raw as Record<string, unknown>;
  const next: Partial<Record<WallId, WallSurface>> = {};
  (['north', 'south', 'east', 'west'] as WallId[]).forEach((wall) => {
    const entry = source[wall];
    if (!entry || typeof entry !== 'object') return;
    const surface = entry as Record<string, unknown>;
    if (!isWallFinish(surface.finish)) return;
    next[wall] = {
      finish: surface.finish,
      color: asString(surface.color, '#F8FAFC'),
    };
  });
  return Object.keys(next).length > 0 ? next : undefined;
}

const positive = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && v > 0 && v <= 10000;
function validEntry(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === 'string' &&
    item.id.length > 0 &&
    typeof item.name === 'string' &&
    [item.url, item.image].every((v) => v == null || (typeof v === 'string' && /^https:\/\//.test(v)))
  );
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
    const plan = {
      ...dims,
      shape: data.shape === 'l' || data.shape === 'niche' ? (data.shape as RoomDesign['shape']) : undefined,
      cutout: parseCutout(data.cutout),
      niche: parseNiche(data.niche),
    };
    const openings = Array.isArray(data.openings)
      ? data.openings
          .map(parseOpening)
          .filter((opening): opening is RoomOpening => opening !== null)
          .map((opening) => clampOpening(plan, opening))
      : [];

    const floorFinish = (['oak-panels', 'tiles', 'concrete', 'carpet', 'parquet'] as FloorFinish[]).includes(
      data.floorFinish as FloorFinish
    )
      ? (data.floorFinish as FloorFinish)
      : 'oak-panels';
    const wallFinish = isWallFinish(data.wallFinish) ? data.wallFinish : 'paint';
    const lightingMood: LightingMood = isLightingMood(data.lightingMood) ? data.lightingMood : 'studio';
    const wallOverrides = parseWallOverrides(data.wallOverrides);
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
      shape: data.shape === 'l' || data.shape === 'niche' ? data.shape : undefined,
      cutout: parseCutout(data.cutout),
      niche: parseNiche(data.niche),
      openings,
      items,
      wallColor: asString(data.wallColor, '#F8FAFC'),
      wallFinish,
      wallOverrides,
      lightingMood,
      floorFinish,
      floorColor: asString(data.floorColor, '#C4A574'),
      ceilingPaintId: ceilingPaint({roomType:data.roomType,ceilingPaintId:typeof data.ceilingPaintId==='string'?data.ceilingPaintId:undefined})?.id,
      floorMaterialId: typeof data.floorMaterialId === 'string' ? data.floorMaterialId : undefined,
      wallMaterialId: typeof data.wallMaterialId === 'string' ? data.wallMaterialId : undefined,
      wallMaterialOverrides: parseMaterialOverrides(data.wallMaterialOverrides),
      wallTileZones: readWallZones(data.wallTileZones),
      murals: readMurals(data.murals),
      finishSamples: readSamples(data.finishSamples),
      goods: Array.isArray(data.goods)
        ? data.goods.filter(
            (g) =>
              validEntry(g) &&
              (g.kind === 'tool' || g.kind === 'material') &&
              typeof g.unit === 'string' &&
              positive(g.quantity) &&
              Number.isInteger(g.quantity) &&
              (g.store == null || typeof g.store === 'string') &&
              (g.packM2 == null || positive(g.packM2)) &&
              (g.price == null || (typeof g.price === 'number' && Number.isFinite(g.price) && g.price >= 0))
          )
        : undefined,
      tiles: Array.isArray(data.tiles)
        ? data.tiles.filter(
            (t) =>
              validEntry(t) &&
              validSurface(t) &&
              typeof t.url === 'string' &&
              positive(t.packageM2) &&
              (t.packagePricePLN == null || positive(t.packagePricePLN)) &&
              (t.checkedOn == null || (typeof t.checkedOn === 'string' && /^\d{4}-\d\d-\d\d$/.test(t.checkedOn))) &&
              positive(t.widthCm) &&
              positive(t.heightCm) &&
              typeof t.color === 'string' &&
              /^#[0-9a-f]{6}$/i.test(t.color)
          )
        : undefined,
      supplyPlans:readSupplyPlans(data.supplyPlans),
      priceOverrides: parsePriceOverrides(data.priceOverrides),
      includeLabor: data.includeLabor === true,
      tilePhotos: readTilePhotos(data.tilePhotos),
      floorTileGrid: readTileGrid(data.floorTileGrid),
      wallTileGrid: readTileGrid(data.wallTileGrid),
      floorTileDirection:
        data.floorTileDirection === 'wpoprzek'
          ? 'wpoprzek'
          : data.floorTileDirection === 'wzdluz'
            ? 'wzdluz'
            : undefined,
      wallTileDirection:
        data.wallTileDirection === 'wpoprzek' ? 'wpoprzek' : data.wallTileDirection === 'wzdluz' ? 'wzdluz' : undefined,
      floorTileOffset:
        data.floorTileOffset === '1/2' || data.floorTileOffset === '1/3' ? data.floorTileOffset : undefined,
      wallTileOffset: data.wallTileOffset === '1/2' || data.wallTileOffset === '1/3' ? data.wallTileOffset : undefined,
      wallTileHeightM:
        typeof data.wallTileHeightM === 'number' && data.wallTileHeightM > 0 ? data.wallTileHeightM : undefined,
      waterproofingScope:
        data.waterproofingScope === 'room' ? 'room' : data.waterproofingScope === 'wet' ? 'wet' : undefined,
      ownedItemIds: Array.isArray(data.ownedItemIds)
        ? data.ownedItemIds.filter((id): id is string => typeof id === 'string')
        : undefined,
      fixtureTiers: parseFixtureTiers(data.fixtureTiers),
      stylePreset,
      gridM: asNumber(data.gridM, DEFAULT_GRID_M),
      snapEnabled: data.snapEnabled !== false,
      showInstallations: data.showInstallations === true,
      variantGroupId: typeof data.variantGroupId === 'string' ? data.variantGroupId : undefined,
      variantLabel: typeof data.variantLabel === 'string' ? data.variantLabel : undefined,
      createdAt: asString(data.createdAt, new Date().toISOString()),
      updatedAt: asString(data.updatedAt, new Date().toISOString()),
    };
  } catch {
    return null;
  }
}
