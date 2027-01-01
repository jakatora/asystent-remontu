import { createOpening, createPlacedItem, createRoomDesign } from './factory';
import { clampOpening, snapItemPosition } from './geometry';
import { snapItemToWall, snapsToWall } from './placement';
import type {
  DesignerRoomType,
  FloorFinish,
  FurnitureKind,
  KitchenCounterVariant,
  RoomDesign,
  StylePresetId,
  WallFinish,
} from '@/types/room-designer';

export type ArrangementId = 'modern-living' | 'functional-bath' | 'l-kitchen' | 'scandi-bedroom';

export interface ArrangementTemplate {
  readonly id: ArrangementId;
  readonly namePl: string;
  readonly subtitlePl: string;
  readonly roomType: DesignerRoomType;
  readonly lengthM: number;
  readonly widthM: number;
  readonly heightM: number;
  readonly stylePreset: StylePresetId;
  readonly wallColor: string;
  readonly wallFinish: WallFinish;
  readonly floorFinish: FloorFinish;
  readonly floorColor: string;
}

export const ARRANGEMENT_TEMPLATES: readonly ArrangementTemplate[] = [
  {
    id: 'modern-living',
    namePl: 'Nowoczesny salon',
    subtitlePl: 'Sofa, dywan, RTV i ciepłe światło',
    roomType: 'salon',
    lengthM: 5.4,
    widthM: 4.2,
    heightM: 2.7,
    stylePreset: 'modern',
    wallColor: '#F1F5F9',
    wallFinish: 'paint',
    floorFinish: 'oak-panels',
    floorColor: '#C4A574',
  },
  {
    id: 'functional-bath',
    namePl: 'Funkcjonalna łazienka',
    subtitlePl: 'Wanna, prysznic, umywalka i WC',
    roomType: 'lazienka',
    lengthM: 2.8,
    widthM: 2.4,
    heightM: 2.6,
    stylePreset: 'modern',
    wallColor: '#F8FAFC',
    wallFinish: 'tiles',
    floorFinish: 'tiles',
    floorColor: '#D6D3D1',
  },
  {
    id: 'l-kitchen',
    namePl: 'Kuchnia w kształcie L',
    subtitlePl: 'Zabudowa, sprzęty i stół jadalniany',
    roomType: 'kuchnia',
    lengthM: 4.0,
    widthM: 3.2,
    heightM: 2.7,
    stylePreset: 'scandinavian',
    wallColor: '#F8FAFC',
    wallFinish: 'paint',
    floorFinish: 'tiles',
    floorColor: '#D6D3D1',
  },
  {
    id: 'scandi-bedroom',
    namePl: 'Sypialnia skandynawska',
    subtitlePl: 'Łóżko, szafki, szafa i miękkie światło',
    roomType: 'sypialnia',
    lengthM: 4.4,
    widthM: 3.8,
    heightM: 2.7,
    stylePreset: 'scandinavian',
    wallColor: '#F8FAFC',
    wallFinish: 'paint',
    floorFinish: 'oak-panels',
    floorColor: '#D4B896',
  },
];

function place(
  design: RoomDesign,
  kind: FurnitureKind,
  x: number,
  y: number,
  rotationDeg = 0,
  variant?: KitchenCounterVariant
) {
  const item = createPlacedItem(kind, x, y, { rotationDeg, variant });
  const snapped = snapItemPosition(design, item, x, y);
  const placed = { ...item, x: snapped.x, y: snapped.y };
  return snapsToWall(kind) ? snapItemToWall(design, placed) : placed;
}

export function createArrangement(id: ArrangementId): RoomDesign {
  const template = ARRANGEMENT_TEMPLATES.find((entry) => entry.id === id);
  if (!template) throw new Error(`Unknown arrangement: ${id}`);

  const base = createRoomDesign({
    name: template.namePl,
    roomType: template.roomType,
    lengthM: template.lengthM,
    widthM: template.widthM,
    heightM: template.heightM,
    withStarterLayout: false,
    stylePreset: template.stylePreset,
  });

  const design: RoomDesign = {
    ...base,
    wallColor: template.wallFinish === 'tiles' ? '#F8FAFC' : template.wallFinish === 'paint' ? '#E7D3BE' : template.wallColor,
    wallFinish: template.wallFinish,
    floorFinish: template.floorFinish,
    floorColor: template.floorFinish === 'tiles' ? '#F8FAFC' : template.floorColor,
    floorMaterialId: template.floorFinish === 'tiles' ? 'borsa-white-60' : template.floorFinish === 'oak-panels' ? 'andante-laminate' : undefined,
    wallMaterialId: template.wallFinish === 'tiles' ? 'viesta-white-30x60' : template.wallFinish === 'paint' ? 'dekoral-bez-2-5l' : undefined,
    showInstallations: true,
    wallOverrides:
      id === 'modern-living'
        ? { north: { finish: 'slats', color: '#C4A574' } }
        : undefined,
    openings: openingsFor(id, base),
    items: [],
  };
  let items = design.items;

  if (id === 'modern-living') {
    items = [
      place(design, 'rug', 2.7, 2.05),
      place(design, 'sofa', 2.7, 3.58, 180),
      place(design, 'coffee-table', 2.7, 2.05),
      place(design, 'tv-stand', 2.7, 0.28),
      place(design, 'wall-tv', 2.7, 0.08),
      place(design, 'armchair', 0.72, 2.05, 90),
      place(design, 'floor-lamp', 4.85, 3.45),
      place(design, 'plant', 0.5, 0.55),
      place(design, 'ceiling-lamp', 2.7, 2.05),
      place(design, 'outlet', 1.15, 0.08),
      place(design, 'outlet', 4.25, 0.08),
      place(design, 'outlet', 5.32, 3.15),
      place(design, 'light-switch', 1.55, 4.12),
      place(design, 'ceiling-light-point', 2.7, 2.1),
      place(design, 'wall-light-point', 5.32, 2.15),
    ];
  } else if (id === 'functional-bath') {
    items = [
      place(design, 'bathtub', 0.95, 0.46),
      place(design, 'shower', 2.22, 0.52),
      place(design, 'toilet', 2.15, 2.05, 180),
      place(design, 'washbasin', 0.32, 2.02, 90),
      place(design, 'washer', 1.48, 2.08, 180),
      place(design, 'mirror', 0.08, 2.02),
      place(design, 'towel-radiator', 2.72, 1.42),
      place(design, 'outlet', 0.08, 1.35),
      place(design, 'light-switch', 1.45, 2.32),
      place(design, 'ceiling-light-point', 1.4, 1.2),
      place(design, 'ceiling-lamp', 1.4, 1.2),
    ];
  } else if (id === 'l-kitchen') {
    items = [
      place(design, 'fridge', 0.38, 0.4),
      place(design, 'kitchen-counter', 2.15, 0.36, 0, 'cook'),
      place(design, 'kitchen-counter', 3.64, 1.85, 270, 'prep'),
      place(design, 'dining-table', 1.7, 2.15),
      place(design, 'chair', 1.7, 1.32),
      place(design, 'chair', 1.7, 2.92, 180),
      place(design, 'chair', 0.62, 2.15, 90),
      place(design, 'chair', 2.78, 2.15, 270),
      place(design, 'range-hood', 2.15, 0.12),
      place(design, 'wall-cabinet', 1.2, 0.12),
      place(design, 'outlet', 2.7, 0.08),
      place(design, 'outlet', 3.92, 2.55),
      place(design, 'light-switch', 0.28, 3.12),
      place(design, 'ceiling-light-point', 2.0, 1.6),
      place(design, 'ceiling-lamp', 1.7, 2.15),
    ];
  } else {
    items = [
      place(design, 'bed', 2.2, 1.2),
      place(design, 'nightstand', 1.1, 0.42),
      place(design, 'nightstand', 3.3, 0.42),
      place(design, 'wardrobe', 0.38, 2.7, 90),
      place(design, 'rug', 2.2, 2.45),
      place(design, 'floor-lamp', 3.95, 2.55),
      place(design, 'plant', 3.9, 3.25),
      place(design, 'mirror', 4.32, 2.55),
      place(design, 'outlet', 1.1, 0.08),
      place(design, 'outlet', 3.3, 0.08),
      place(design, 'light-switch', 1.35, 3.72),
      place(design, 'ceiling-light-point', 2.2, 1.9),
      place(design, 'ceiling-lamp', 2.2, 2.35),
    ];
  }

  return { ...design, items };
}

function openingsFor(
  id: ArrangementId,
  base: Pick<RoomDesign, 'lengthM' | 'widthM' | 'heightM'>
): RoomDesign['openings'] {
  if (id === 'modern-living') {
    return [
      clampOpening(base, createOpening('door', 'south', 0.32)),
      clampOpening(base, createOpening('window', 'west', 2.55)),
    ];
  }
  if (id === 'functional-bath') {
    return [
      clampOpening(base, createOpening('door', 'south', 1.7)),
      clampOpening(base, { ...createOpening('window', 'east', 0.18), widthM: 0.9, heightM: 1.1 }),
    ];
  }
  if (id === 'l-kitchen') {
    return [
      clampOpening(base, createOpening('door', 'south', 0.28)),
      clampOpening(base, createOpening('window', 'west', 1.7)),
    ];
  }
  return [
      clampOpening(base, createOpening('door', 'south', 1.7)),
      clampOpening(base, createOpening('window', 'east', 0.35)),
  ];
}
