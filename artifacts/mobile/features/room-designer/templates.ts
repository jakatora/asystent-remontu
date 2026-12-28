import { createOpening, createPlacedItem, createRoomDesign } from './factory';
import { clampOpening, snapItemPosition } from './geometry';
import type { DesignerRoomType, FloorFinish, FurnitureKind, RoomDesign, StylePresetId, WallFinish } from '@/types/room-designer';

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
  rotationDeg = 0
) {
  const item = createPlacedItem(kind, x, y, { rotationDeg });
  const snapped = snapItemPosition(design, item, x, y);
  return { ...item, x: snapped.x, y: snapped.y };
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
    wallColor: template.wallColor,
    wallFinish: template.wallFinish,
    floorFinish: template.floorFinish,
    floorColor: template.floorColor,
    wallOverrides:
      id === 'modern-living'
        ? { north: { finish: 'slats', color: '#C4A574' } }
        : undefined,
    openings: [
      clampOpening(base, createOpening('door', 'south', template.lengthM * 0.18)),
      clampOpening(base, createOpening('window', 'north', template.lengthM * 0.42)),
    ],
    items: [],
  };
  let items = design.items;

  if (id === 'modern-living') {
    items = [
      place(design, 'rug', 2.7, 2.15),
      place(design, 'sofa', 2.7, 3.45),
      place(design, 'coffee-table', 2.7, 2.35),
      place(design, 'tv-stand', 2.7, 0.32),
      place(design, 'armchair', 0.7, 2.3, 90),
      place(design, 'floor-lamp', 4.7, 3.4),
      place(design, 'plant', 4.85, 0.55),
      place(design, 'ceiling-lamp', 2.7, 2.1),
    ];
  } else if (id === 'functional-bath') {
    items = [
      place(design, 'bathtub', 0.95, 0.48),
      place(design, 'shower', 2.25, 0.55),
      place(design, 'toilet', 2.35, 1.75, 270),
      place(design, 'washbasin', 0.42, 1.85, 90),
      place(design, 'washer', 1.35, 1.9),
    ];
  } else if (id === 'l-kitchen') {
    items = [
      place(design, 'fridge', 0.38, 0.4),
      place(design, 'kitchen-counter', 2.05, 0.38),
      place(design, 'kitchen-counter', 3.62, 1.7, 90),
      place(design, 'dining-table', 1.55, 2.2),
      place(design, 'chair', 1.55, 1.48),
      place(design, 'chair', 1.55, 2.92, 180),
      place(design, 'chair', 0.62, 2.2, 90),
      place(design, 'chair', 2.62, 2.2, 270),
    ];
  } else {
    items = [
      place(design, 'bed', 2.2, 1.55),
      place(design, 'nightstand', 1.15, 0.55),
      place(design, 'nightstand', 3.25, 0.55),
      place(design, 'wardrobe', 2.2, 3.4),
      place(design, 'rug', 2.2, 2.55),
      place(design, 'floor-lamp', 0.45, 2.8),
      place(design, 'plant', 3.95, 3.3),
    ];
  }

  return { ...design, items };
}
