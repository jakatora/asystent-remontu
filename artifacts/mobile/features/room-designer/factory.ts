import { generateId } from '@/shared/lib/id';
import { nowISO } from '@/shared/lib/date';
import { getCatalogItem, ROOM_TYPE_META } from './catalog';
import { clampOpening, clampRoomDimensions, constrainItemsToRoom, DEFAULT_GRID_M, itemFootprint, snapItemPosition } from './geometry';
import { snapItemToWall, snapsToWall } from './placement';
import { getStylePreset } from './presets';
import type {
  DesignerRoomType,
  FurnitureKind,
  PlacedItem,
  RoomDesign,
  RoomOpening,
  StylePresetId,
} from '@/types/room-designer';

export interface CreateDesignInput {
  readonly name?: string;
  readonly roomType: DesignerRoomType;
  readonly lengthM?: number;
  readonly widthM?: number;
  readonly heightM?: number;
  readonly projectId?: string;
  readonly withStarterLayout?: boolean;
  readonly stylePreset?: StylePresetId;
  readonly shape?: 'rect' | 'l' | 'niche';
}

export function createPlacedItem(
  kind: FurnitureKind,
  x: number,
  y: number,
  overrides?: Partial<Pick<PlacedItem, 'widthM' | 'depthM' | 'heightM' | 'rotationDeg' | 'color' | 'name' | 'variant'>>
): PlacedItem {
  const catalog = getCatalogItem(kind);
  return {
    id: generateId('itm'),
    kind,
    name: overrides?.name ?? catalog.namePl,
    x,
    y,
    widthM: overrides?.widthM ?? catalog.widthM,
    depthM: overrides?.depthM ?? catalog.depthM,
    heightM: overrides?.heightM ?? catalog.heightM,
    rotationDeg: overrides?.rotationDeg ?? 0,
    color: overrides?.color ?? catalog.color,
    variant: overrides?.variant,
  };
}

export function createOpening(
  kind: RoomOpening['kind'],
  wall: RoomOpening['wall'],
  offsetM: number
): RoomOpening {
  return {
    id: generateId('opn'),
    kind,
    wall,
    offsetM,
    widthM: kind === 'door' ? 0.9 : 1.2,
    heightM: kind === 'door' ? 2.05 : 1.4,
    sillM: kind === 'door' ? 0 : 0.9,
  };
}

const STARTER_SPOTS: Record<DesignerRoomType, ReadonlyArray<{ kind: FurnitureKind; x: number; y: number; rotationDeg?: PlacedItem['rotationDeg'] }>> = {
  salon: [
    { kind: 'sofa', x: 0.5, y: 0.55 },
    { kind: 'coffee-table', x: 0.5, y: 0.28 },
    { kind: 'tv-stand', x: 0.5, y: 0.08 },
    { kind: 'floor-lamp', x: 0.12, y: 0.55 },
    { kind: 'plant', x: 0.88, y: 0.55 },
  ],
  sypialnia: [
    { kind: 'bed', x: 0.26, y: 0.5, rotationDeg: 90 },
    { kind: 'nightstand', x: 0.08, y: 0.17, rotationDeg: 90 },
    { kind: 'nightstand', x: 0.08, y: 0.83, rotationDeg: 90 },
    { kind: 'wardrobe', x: 0.78, y: 0.5, rotationDeg: 270 },
  ],
  lazienka: [
    { kind: 'bathtub', x: 0.38, y: 0.22 },
    { kind: 'toilet', x: 0.82, y: 0.22 },
    { kind: 'washbasin', x: 0.84, y: 0.84, rotationDeg:180 },
    { kind: 'washer', x: 0.16, y: 0.84, rotationDeg:180 },
  ],
  kuchnia: [
    { kind: 'kitchen-counter', x: 0.58, y: 0.14 },
    { kind: 'fridge', x: 0.12, y: 0.16 },
    { kind: 'dining-table', x: 0.5, y: 0.68 },
    { kind: 'chair', x: 0.22, y: 0.68 },
    { kind: 'chair', x: 0.78, y: 0.68 },
  ],
  przedpokoj: [
    { kind: 'wardrobe', x: 0.28, y: 0.15 },
    { kind: 'shelf', x: 0.95, y: 0.7, rotationDeg: 270 },
    { kind: 'plant', x: 0.62, y: 0.24 },
  ],
  biuro: [
    { kind: 'desk', x: 0.5, y: 0.22 },
    { kind: 'office-chair', x: 0.5, y: 0.52 },
    { kind: 'shelf', x: 0.14, y: 0.7 },
    { kind: 'plant', x: 0.86, y: 0.7 },
  ],
  pokoj: [
    { kind: 'bed', x: 0.77, y: 0.33 },
    { kind: 'desk', x: 0.36, y: 0.1 },
    { kind: 'wardrobe', x: 0.06, y: 0.72, rotationDeg: 90 },
    { kind: 'chair', x: 0.42, y: 0.57, rotationDeg: 180 },
  ],
  inne: [],
};

// The south-east corner is missing in an L. Preserve the same shopping
// list and leave working space in front of the large pieces and the door.
const L_SPOTS: Partial<typeof STARTER_SPOTS> = {
  kuchnia: [
    { kind: 'kitchen-counter', x: 0.58, y: 0.1 },
    { kind: 'fridge', x: 0.1, y: 0.12 },
    { kind: 'dining-table', x: 1 / 3, y: 0.63 },
    { kind: 'chair', x: 0.07, y: 0.63 },
    { kind: 'chair', x: 0.60, y: 0.63 },
  ],
  salon: [
    { kind: 'sofa', x: 0.3, y: 0.74, rotationDeg: 180 },
    { kind: 'coffee-table', x: 0.3, y: 0.38 },
    { kind: 'tv-stand', x: 0.3, y: 0.1 },
    { kind: 'floor-lamp', x: 0.1, y: 0.62 },
    { kind: 'plant', x: 0.78, y: 0.28 },
  ],
  pokoj: [
    { kind: 'bed', x: 0.73, y: 0.26, rotationDeg: 270 },
    { kind: 'desk', x: 0.1, y: 0.78, rotationDeg: 90 },
    { kind: 'wardrobe', x: 0.07, y: 0.27, rotationDeg: 90 },
    { kind: 'chair', x: 0.48, y: 0.65, rotationDeg: 270 },
  ],
  przedpokoj: [
    { kind: 'wardrobe', x: 0.28, y: 0.15 },
    { kind: 'shelf', x: 0.95, y: 0.28, rotationDeg: 270 },
    { kind: 'plant', x: 0.62, y: 0.24 },
  ],
  lazienka: [
    { kind: 'bathtub', x: 0.15, y: 0.38, rotationDeg: 90 },
    { kind: 'toilet', x: 0.12, y: 0.87, rotationDeg: 90 },
    { kind: 'washbasin', x: 0.93, y: 0.14, rotationDeg: 270 },
    { kind: 'washer', x: 0.83, y: 0.48, rotationDeg: 180 },
  ],
};

const OFFICE_NICHE: (typeof STARTER_SPOTS)['biuro'] = [
  { kind: 'desk', x: 0.50, y: 0.13 },
  { kind: 'office-chair', x: 0.50, y: 0.62, rotationDeg: 180 },
  { kind: 'shelf', x: 0.05, y: 0.7, rotationDeg: 90 },
  { kind: 'plant', x: 0.86, y: 0.7 },
];

function placeStarterItems(design: RoomDesign): PlacedItem[] {
  const items: PlacedItem[] = [];
  const spots = (design.shape === 'l' ? L_SPOTS[design.roomType] :
    design.shape === 'niche' && design.roomType === 'biuro' ? OFFICE_NICHE : undefined)
    ?? STARTER_SPOTS[design.roomType];
  for (const spot of spots) {
    const item = createPlacedItem(spot.kind, 0, 0, { rotationDeg: spot.rotationDeg });
    const { width, depth } = itemFootprint(item);
    const draft = {
      ...item,
      x: Math.min(design.lengthM - width / 2 - 0.05, Math.max(width / 2 + 0.05, spot.x * design.lengthM)),
      y: Math.min(design.widthM - depth / 2 - 0.05, Math.max(depth / 2 + 0.05, spot.y * design.widthM)),
    };
    const snapped = snapItemPosition({ ...design, items }, draft, draft.x, draft.y);
    const placed = { ...draft, x: snapped.x, y: snapped.y };
    items.push(snapsToWall(placed.kind) ? snapItemToWall(design, placed) : placed);
  }
  return items;
}

export function createRoomDesign(input: CreateDesignInput): RoomDesign {
  const meta = ROOM_TYPE_META[input.roomType];
  const dims = clampRoomDimensions(
    input.lengthM ?? meta.defaultLengthM,
    input.widthM ?? meta.defaultWidthM,
    input.heightM ?? meta.defaultHeightM
  );
  const style = getStylePreset(input.stylePreset ?? 'scandinavian');
  const bathroomFloor = input.roomType === 'lazienka' && input.stylePreset == null;
  // In the furnished hallway keep the north window between the tall
  // wardrobe and the shelf. The niche already moves it to the right.
  const windowStart = input.withStarterLayout && input.roomType === 'przedpokoj' && input.shape !== 'niche'
    ? dims.lengthM - 1.58
    : dims.lengthM / 2 - 0.6;
  const now = nowISO();
  const base: RoomDesign = {
    id: generateId('dsn'),
    name: input.name?.trim() || meta.labelPl,
    roomType: input.roomType,
    projectId: input.projectId,
    lengthM: dims.lengthM,
    widthM: dims.widthM,
    heightM: dims.heightM,
    shape: input.shape === 'l' || input.shape === 'niche' ? input.shape : undefined,
    cutout: input.shape === 'l' ? { corner: 'se', lengthM: Math.max(0.8, input.roomType === 'kuchnia' ? dims.lengthM / 3 : dims.lengthM * 0.38), widthM: Math.max(0.8, dims.widthM * 0.38) } : undefined,
    niche: input.shape === 'niche' ? { wall: 'north', offsetM: Math.max(0.4, dims.lengthM * 0.35), widthM: 0.9, depthM: 0.45 } : undefined,
    openings: [
      clampOpening(dims, createOpening('door', 'south', Math.max(0.2, dims.lengthM / 2 - 0.45))),
      clampOpening(dims, createOpening('window', 'north', Math.max(0.3, windowStart))),
    ],
    items: [],
    wallColor: style.wallColor,
    wallFinish: style.wallFinish,
    lightingMood: 'studio',
    floorFinish: bathroomFloor ? 'tiles' : style.floorFinish,
    floorColor: bathroomFloor ? '#D1D5DB' : style.floorColor,
    stylePreset: style.id,
    gridM: DEFAULT_GRID_M,
    snapEnabled: true,
    showInstallations: false,
    createdAt: now,
    updatedAt: now,
  };

  const initial = {...base,openings:base.openings.map(o=>clampOpening(base,o))};
  if (input.withStarterLayout) {
    const placed = placeStarterItems(initial);
    return { ...initial, items: constrainItemsToRoom({ ...initial, items: placed }) };
  }
  return initial;
}

function copyContents(design: RoomDesign) {
  const ids = new Map(design.items.map(item => [item.id, generateId('itm')]));
  const copyKey=(key:string)=>{
    const part=/^bed-(.+)-(mattress|support)-(\d+)$/.exec(key);
    if(part && ids.has(part[1]))return 'bed-'+ids.get(part[1])+'-'+part[2]+'-'+part[3];
    return ids.get(key)??key;
  };
  const priceOverrides = design.priceOverrides && Object.fromEntries(
    Object.entries(design.priceOverrides).map(([key,value]) => [copyKey(key), value])
  );
  return {
    items: design.items.map(item => ({...item,id:ids.get(item.id)!})),
    openings: design.openings.map(opening => ({...opening,id:generateId('opn')})),
    ownedItemIds: design.ownedItemIds?.map(copyKey),
    priceOverrides,
  };
}

export function duplicateDesign(design: RoomDesign, name?: string): RoomDesign {
  const now = nowISO();
  return {
    ...design,
    id: generateId('dsn'),
    name: name ?? `${design.name} (kopia)`,
    projectId: undefined,
    variantGroupId: undefined,
    variantLabel: undefined,
    ...copyContents(design),
    createdAt: now,
    updatedAt: now,
  };
}

const VARIANT_SUFFIX = /\s+[—-]\s+Wariant\s+[A-Z]$/i;

export function baseDesignName(name: string): string {
  return name.replace(VARIANT_SUFFIX, '').trim() || name;
}

export function nextVariantLabel(existing: readonly RoomDesign[], groupId: string): string {
  const used = new Set(
    existing.filter((entry) => entry.variantGroupId === groupId).map((entry) => entry.variantLabel ?? '')
  );
  for (let i = 0; i < 26; i++) {
    const label = String.fromCharCode(65 + i);
    if (!used.has(label)) return label;
  }
  return `V${existing.length + 1}`;
}

export function duplicateAsVariant(
  design: RoomDesign,
  siblings: readonly RoomDesign[]
): { source: RoomDesign; variant: RoomDesign } {
  const now = nowISO();
  const groupId = design.variantGroupId ?? design.id;
  const sourceLabel = design.variantLabel ?? 'A';
  const source: RoomDesign = {
    ...design,
    variantGroupId: groupId,
    variantLabel: sourceLabel,
    name: design.variantLabel ? design.name : `${baseDesignName(design.name)} — Wariant ${sourceLabel}`,
    updatedAt: now,
  };
  const withSource = siblings.some((entry) => entry.id === source.id)
    ? siblings.map((entry) => (entry.id === source.id ? source : entry))
    : [...siblings, source];
  const label = nextVariantLabel(withSource, groupId);
  const variant: RoomDesign = {
    ...design,
    id: generateId('dsn'),
    name: `${baseDesignName(design.name)} — Wariant ${label}`,
    variantGroupId: groupId,
    variantLabel: label,
    ...copyContents(design),
    createdAt: now,
    updatedAt: now,
  };
  return { source, variant };
}
